import express from "express";
import { getCustomerMenu, placeOrder } from "../controller/order.controller.js";

const router = express.Router();
router.get("/menu/:tableToken", getCustomerMenu);
router.post("/", placeOrder);

export default router;
