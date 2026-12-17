import express from "express";
import { getCustomerMenu, getOrders, placeOrder } from "../controller/order.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();
router.get("/menu/:tableToken", getCustomerMenu);
router.get("/", requireAuth, getOrders);
router.post("/", requireAuth, placeOrder);

export default router;
