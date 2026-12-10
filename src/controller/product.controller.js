import {
  createProduct as insertProduct,
  getProducts as findProducts,
  getProductById as findProductById,
  updateProduct as saveProduct,
  deleteProduct as removeProduct,
} from "../models/product.model.js";

// CREATE PRODUCT
export const createProduct = async (req, res) => {
  try {
    const { name, price, stock } = req.body;
    const numericPrice = Number(price);

    if (typeof name !== "string" || !name.trim() || price == null ||
        !Number.isFinite(numericPrice) || numericPrice < 0 ||
        !Number.isInteger(stock) || stock < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product information"
      });
    }

    const product = await insertProduct({
      name: name.trim(),
      price: numericPrice,
      stock
    });
    res.status(201).json({ success: true, data: product });
  } catch (error) {
    console.error("Failed to create product:", error.message);
    res.status(500).json({ success: false, message: "Failed to create product" });
  }
};

// GET ALL PRODUCTS
export const getProducts = async (_req, res) => {
  try {
    const products = await findProducts();
    res.json({ success: true, data: products });
  } catch (error) {
    console.error("Failed to fetch products:", error.message);
    res.status(500).json({ success: false, message: "Failed to fetch products" });
  }
};

// GET SINGLE PRODUCT
export const getProductById = async (req, res) => {
  try {
    const product = await findProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    res.json({ success: true, data: product });
  } catch (error) {
    console.error("Failed to fetch product:", error.message);
    res.status(500).json({ success: false, message: "Failed to fetch product" });
  }
};

// UPDATE PRODUCT
export const updateProduct = async (req, res) => {
  try {
    const { name, price, stock } = req.body;
    const numericPrice = Number(price);
    if (typeof name !== "string" || !name.trim() || price == null ||
        !Number.isFinite(numericPrice) || numericPrice < 0 ||
        !Number.isInteger(stock) || stock < 0) {
      return res.status(400).json({ success: false, message: "Invalid product information" });
    }

    const product = await saveProduct(req.params.id, {
      name: name.trim(),
      price: numericPrice,
      stock
    });
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    res.json({ success: true, data: product });
  } catch (error) {
    console.error("Failed to update product:", error.message);
    res.status(500).json({ success: false, message: "Failed to update product" });
  }
};

// DELETE PRODUCT
export const deleteProduct = async (req, res) => {
  try {
    const product = await removeProduct(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    res.json({ success: true, message: "Product deleted successfully" });
  } catch (error) {
    console.error("Failed to delete product:", error.message);
    res.status(500).json({ success: false, message: "Failed to delete product" });
  }
};
