import { createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);

function secretFor(type) {
  const secret = process.env[type === "access" ? "JWT_ACCESS_SECRET" : "JWT_REFRESH_SECRET"];
  if (!secret) throw new Error(`Missing JWT_${type.toUpperCase()}_SECRET configuration`);
  return secret;
}

export function assertJwtConfig() {
  secretFor("access");
  secretFor("refresh");
}

export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const key = await scrypt(password, salt, 64);
  return `${salt}:${key.toString("hex")}`;
}

export async function verifyPassword(password, storedHash) {
  const [salt, hash] = storedHash.split(":");
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = await scrypt(password, salt, expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function base64url(value) {
  return Buffer.from(value).toString("base64url");
}

export function createToken(userId, type, expiresInSeconds) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64url(JSON.stringify({
    sub: String(userId),
    type,
    iat: now,
    exp: now + expiresInSeconds,
    jti: randomBytes(16).toString("hex")
  }));
  const unsigned = `${header}.${payload}`;
  const signature = createHmac("sha256", secretFor(type)).update(unsigned).digest("base64url");
  return `${unsigned}.${signature}`;
}

export function verifyToken(token, expectedType) {
  if (typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const [headerPart, payloadPart, signature] = parts;
    const header = JSON.parse(Buffer.from(headerPart, "base64url").toString("utf8"));
    const payload = JSON.parse(Buffer.from(payloadPart, "base64url").toString("utf8"));
    if (header.alg !== "HS256" || payload.type !== expectedType || !payload.sub ||
        !Number.isInteger(payload.exp) || payload.exp <= Math.floor(Date.now() / 1000)) return null;
    const unsigned = `${headerPart}.${payloadPart}`;
    const expected = createHmac("sha256", secretFor(expectedType)).update(unsigned).digest();
    const actual = Buffer.from(signature, "base64url");
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function hashToken(token) {
  return createHmac("sha256", secretFor("refresh")).update(token).digest("hex");
}

export function tokenHashMatches(token, storedHash) {
  const actual = Buffer.from(hashToken(token), "hex");
  const expected = Buffer.from(storedHash || "", "hex");
  return actual.length === expected.length && actual.length > 0 && timingSafeEqual(actual, expected);
}
