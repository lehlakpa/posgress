import { verifyToken } from "../utils/auth.js";

export function requireAuth(req, res, next) {
  const authorization = req.get("authorization") || "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  const claims = match ? verifyToken(match[1], "access") : null;
  if (!claims) return res.status(401).json({ success: false, message: "Missing or invalid access token" });
  req.auth = { userId: claims.sub };
  next();
}

