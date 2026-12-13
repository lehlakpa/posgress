import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import productRoutes from "./routes/product.routes.js";
import authRoutes from "./routes/auth.routes.js";
import tableRoutes from "./routes/table.routes.js";
import orderRoutes from "./routes/order.routes.js";
import pool from "./config/database.js";
import { ensureProductsTable } from "./models/product.model.js";

dotenv.config();

const app = express();

// One trusted proxy hop (Cloudflare or the hosting proxy) is used for client IPs.
app.set("trust proxy", 1);

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "PostgreSQL API is running"
  });
});

app.use("/api/products", productRoutes);
app.get("/products", (req, res, next) => {
  if (!req.get("accept")?.includes("text/html")) return next();
  res.sendFile("order.html", { root: "public" });
});
app.use("/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/tables", tableRoutes);
app.use("/api/orders", orderRoutes);
app.use(express.static("public"));

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await pool.query("SELECT NOW()");
    await ensureProductsTable();

    console.log("PostgreSQL connected successfully");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
}

startServer();
