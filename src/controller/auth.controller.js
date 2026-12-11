import {
  createUser,
  clearRefreshTokenHashIfMatches,
  getUserById,
  getUserByUsername,
  rotateRefreshTokenHash,
  setRefreshTokenHash,
  updateUserProfileUrl
} from "../models/user.model.js";
import {
  createToken,
  assertJwtConfig,
  hashPassword,
  hashToken,
  tokenHashMatches,
  verifyPassword,
  verifyToken
} from "../utils/auth.js";
import { detectImageType, uploadProfileImage } from "../utils/cloudflare-r2.js";

const ACCESS_TTL = 15 * 60;
const REFRESH_TTL = 7 * 24 * 60 * 60;
const isValidDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
};
const currentNepalDate = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kathmandu",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
};
const publicUser = ({ id, fullname, username, number, gender, date_of_birth, profile_url, created_at }) =>
  ({ id, fullname, username, number, gender, date_of_birth, profile_url: profile_url ?? null, created_at });
const issueTokens = (id) => ({
  accessToken: createToken(id, "access", ACCESS_TTL),
  refreshToken: createToken(id, "refresh", REFRESH_TTL)
});

export async function register(req, res) {
  const { fullname, username, number, gender, date_of_birth, password } = req.body ?? {};
  if ([fullname, username, number, gender, date_of_birth, password].some(value => typeof value !== "string" || !value.trim()) ||
      !isValidDate(date_of_birth)) {
    return res.status(400).json({ success: false, message: "Provide fullname, username, number, gender, valid date_of_birth (YYYY-MM-DD), and password" });
  }
  if (!/^\d{10}$/.test(number.trim())) {
    return res.status(400).json({ success: false, message: "Number must contain exactly 10 digits" });
  }
  if (date_of_birth > currentNepalDate()) {
    return res.status(400).json({ success: false, message: "Date of birth cannot be in the future" });
  }
  if (password.length < 8) return res.status(400).json({ success: false, message: "Password must be at least 8 characters" });
  try {
    assertJwtConfig();
  } catch (error) {
    console.error("Registration configuration error:", error.message);
    return res.status(500).json({ success: false, message: "JWT secrets are not configured" });
  }

  try {
    const user = await createUser({
      fullname: fullname.trim(), username: username.trim().toLowerCase(), number: number.trim(),
      gender: gender.trim(), dateOfBirth: date_of_birth, passwordHash: await hashPassword(password)
    });
    const tokens = issueTokens(user.id);
    await setRefreshTokenHash(user.id, hashToken(tokens.refreshToken));
    return res.status(201).json({ success: true, data: { user, ...tokens } });
  } catch (error) {
    if (error.code === "23505") return res.status(409).json({ success: false, message: "Username or number already registered" });
    console.error("Registration failed:", error.message);
    return res.status(500).json({ success: false, message: "Registration failed" });
  }
}

export async function login(req, res) {
  const { username, password } = req.body ?? {};
  if (typeof username !== "string" || typeof password !== "string" || !username.trim() || !password) {
    return res.status(400).json({ success: false, message: "Username and password are required" });
  }
  try {
    const user = await getUserByUsername(username.trim().toLowerCase());
    if (!user || !(await verifyPassword(password, user.password_hash))) {
      return res.status(401).json({ success: false, message: "Invalid username or password" });
    }
    const tokens = issueTokens(user.id);
    const rotated = await rotateRefreshTokenHash(user.id, user.refresh_token_hash, hashToken(tokens.refreshToken));
    if (!rotated) return res.status(401).json({ success: false, message: "Refresh token already used" });
    return res.json({ success: true, data: { user: publicUser(user), ...tokens } });
  } catch (error) {
    console.error("Login failed:", error.message);
    return res.status(500).json({ success: false, message: "Login failed" });
  }
}

export async function refresh(req, res) {
  const { refreshToken } = req.body ?? {};
  const claims = verifyToken(refreshToken, "refresh");
  if (!claims) return res.status(401).json({ success: false, message: "Invalid or expired refresh token" });
  try {
    const user = await getUserById(claims.sub);
    if (!user || !tokenHashMatches(refreshToken, user.refresh_token_hash)) {
      return res.status(401).json({ success: false, message: "Refresh token revoked or already used" });
    }
    const tokens = issueTokens(user.id);
    await setRefreshTokenHash(user.id, hashToken(tokens.refreshToken));
    return res.json({ success: true, data: tokens });
  } catch (error) {
    console.error("Token refresh failed:", error.message);
    return res.status(500).json({ success: false, message: "Token refresh failed" });
  }
}

export async function logout(req, res) {
  const { refreshToken } = req.body ?? {};
  const claims = verifyToken(refreshToken, "refresh");
  if (!claims) return res.status(401).json({ success: false, message: "Invalid or expired refresh token" });
  try {
    const user = await getUserById(claims.sub);
    if (!user || !tokenHashMatches(refreshToken, user.refresh_token_hash)) {
      return res.status(401).json({ success: false, message: "Invalid or revoked refresh token" });
    }
    const cleared = await clearRefreshTokenHashIfMatches(user.id, user.refresh_token_hash);
    if (!cleared) return res.status(401).json({ success: false, message: "Refresh token already used" });
    return res.json({ success: true, message: "Logged out successfully" });
  } catch (error) {
    console.error("Logout failed:", error.message);
    return res.status(500).json({ success: false, message: "Logout failed" });
  }
}

export async function getProfile(req, res) {
  try {
    const user = await getUserById(req.auth.userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    return res.json({ success: true, data: publicUser(user) });
  } catch (error) {
    console.error("Profile lookup failed:", error.message);
    return res.status(500).json({ success: false, message: "Failed to fetch profile" });
  }
}

export async function uploadProfileImageController(req, res) {
  if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
    return res.status(400).json({ success: false, message: "Send a PNG, JPEG, or WebP image as the raw request body" });
  }
  const image = detectImageType(req.body);
  const declaredType = (req.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (!image || image.contentType !== declaredType) {
    return res.status(415).json({ success: false, message: "Image content must match PNG, JPEG, or WebP format" });
  }
  try {
    const profileUrl = await uploadProfileImage({
      userId: req.auth.userId,
      body: req.body,
      contentType: image.contentType,
      extension: image.extension
    });
    const user = await updateUserProfileUrl(req.auth.userId, profileUrl);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    return res.json({ success: true, data: publicUser(user) });
  } catch (error) {
    console.error("Profile image upload failed:", error.message);
    return res.status(500).json({ success: false, message: "Profile image upload failed" });
  }
}
