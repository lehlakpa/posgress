import express from "express";
import { createDiningTable, listDiningTables } from "../controller/table.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();
router.use(requireAuth);
router.get("/", listDiningTables);
router.post("/", createDiningTable);

export default router;
