import express from "express";

import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  uploadProductImageController
} from "../controller/product.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", getProducts);
router.get("/:id", getProductById);
router.post("/", requireAuth, createProduct);
router.put("/:id", requireAuth, updateProduct);
router.post(
  "/:id/images/:slot",
  requireAuth,
  express.raw({ type: ["image/png", "image/jpeg", "image/webp"], limit: "10mb" }),
  uploadProductImageController
);
router.delete("/:id", requireAuth, deleteProduct);

export default router;
