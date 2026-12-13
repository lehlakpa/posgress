import express from "express";
import { getProfile, login, logout, refresh, register, uploadProfileImageController } from "../controller/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { loginRateLimit } from "../middleware/login-rate-limit.middleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", loginRateLimit, login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.get("/me", requireAuth, getProfile);
router.put(
  "/me/profile-image",
  requireAuth,
  express.raw({ type: ["image/png", "image/jpeg", "image/webp"], limit: "5mb" }),
  uploadProfileImageController
);

export default router;
