import { getTableByToken } from "../models/table.model.js";
import { getProducts } from "../models/product.model.js";
import { createOrder as insertOrder, getOrders as findOrders } from "../models/order.model.js";

export async function getOrders(req, res) {
  const requestedLimit = req.query.limit === undefined ? 50 : Number(req.query.limit);
  if (!Number.isInteger(requestedLimit) || requestedLimit < 1 || requestedLimit > 100) {
    return res.status(400).json({ success: false, message: "limit must be an integer from 1 to 100" });
  }
  try {
    const orders = await findOrders(requestedLimit);
    return res.json({ success: true, data: orders });
  } catch (error) {
    console.error("Failed to fetch orders:", error.message);
    return res.status(500).json({ success: false, message: "Failed to fetch orders" });
  }
}

export async function getCustomerMenu(req, res) {
  try {
    const table = await getTableByToken(req.params.tableToken);
    if (!table) return res.status(404).json({ success: false, message: "Table not found" });
    const products = (await getProducts()).map((product) => ({
      ...product,
      images: [product.image_1_url, product.image_2_url, product.image_3_url].filter(Boolean),
      currency: "NPR"
    }));
    res.json({ success: true, data: { table, products } });
  } catch (error) {
    console.error("Failed to load table menu:", error.message);
    res.status(500).json({ success: false, message: "Failed to load menu" });
  }
}

export async function placeOrder(req, res) {
  const { table_token, customer_name, customer_number, items, payment_method } = req.body ?? {};
  if (typeof table_token !== "string" ||
      typeof customer_name !== "string" || !customer_name.trim() || customer_name.trim().length > 200 ||
      typeof customer_number !== "string" || !/^\d{10}$/.test(customer_number.trim()) ||
      !Array.isArray(items) || items.length === 0 || items.length > 100 ||
      !items.every((item) => Number.isInteger(item.product_id) && item.product_id > 0 &&
        Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 100) ||
      !["cash", "bank"].includes(payment_method)) {
    return res.status(400).json({ success: false, message: "Invalid order information" });
  }
  const uniqueIds = new Set(items.map((item) => item.product_id));
  if (uniqueIds.size !== items.length) {
    return res.status(400).json({ success: false, message: "Send each product once with its quantity" });
  }

  try {
    const table = await getTableByToken(table_token);
    if (!table) return res.status(404).json({ success: false, message: "Table not found" });
    const result = await insertOrder({
      tableId: table.id,
      customerName: customer_name.trim(),
      customerNumber: customer_number.trim(),
      items,
      paymentMethod: payment_method
    });
    if (result.missingProduct) {
      return res.status(400).json({ success: false, message: "One or more products were not found" });
    }
    res.status(201).json({
      success: true,
      data: { ...result.order, table_name: table.table_name, currency: "NPR" }
    });
  } catch (error) {
    console.error("Failed to place order:", error.message);
    res.status(500).json({ success: false, message: "Failed to place order" });
  }
}
