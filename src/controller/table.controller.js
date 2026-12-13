import { randomUUID } from "node:crypto";
import { createTable as insertTable, getTables as findTables } from "../models/table.model.js";

function publicBaseUrl(req) {
  const configuredBase = process.env.APP_BASE_URL;
  if (configuredBase) return configuredBase.replace(/\/$/, "");
  const protocol = req.get("x-forwarded-proto")?.split(",")[0] || req.protocol;
  return `${protocol}://${req.get("host")}`;
}

function attachQrData(req, table) {
  const orderUrl = `${publicBaseUrl(req)}/products?table=${encodeURIComponent(table.qr_token)}`;
  return {
    ...table,
    order_url: orderUrl,
    qr_image_url: `https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=${encodeURIComponent(orderUrl)}`,
    qr_generator_page: process.env.QR_PYTHON || null
  };
}

export async function createDiningTable(req, res) {
  const { table_name } = req.body ?? {};
  if (typeof table_name !== "string" || !table_name.trim()) {
    return res.status(400).json({ success: false, message: "table_name is required" });
  }
  try {
    const table = await insertTable({
      table_name: table_name.trim(),
      qr_token: randomUUID(),
      created_by: req.auth.userId
    });
    res.status(201).json({ success: true, data: attachQrData(req, table) });
  } catch (error) {
    console.error("Failed to create table:", error.message);
    res.status(500).json({ success: false, message: "Failed to create table" });
  }
}

export async function listDiningTables(req, res) {
  try {
    const tables = await findTables();
    res.json({ success: true, data: tables.map((table) => attachQrData(req, table)) });
  } catch (error) {
    console.error("Failed to fetch tables:", error.message);
    res.status(500).json({ success: false, message: "Failed to fetch tables" });
  }
}
