import {
  createProduct as insertProduct,
  getProducts as findProducts,
  getProductById as findProductById,
  updateProduct as saveProduct,
  deleteProduct as removeProduct,
  setProductImage as saveProductImage,
} from "../models/product.model.js";
import { detectImageType, uploadProductImage } from "../utils/cloudflare-r2.js";

function parseImages(images) {
  if (images === undefined) return { values: [null, null, null], provided: false };
  if (!Array.isArray(images) || images.length > 3) return null;
  const values = [...images];
  while (values.length < 3) values.push(null);
  if (!values.every((value) => value == null || value === "" ||
      (typeof value === "string" && isHttpUrl(value)))) return null;
  return { values: values.map((value) => value || null), provided: true };
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function withImages(product) {
  if (!product) return product;
  return {
    ...product,
    images: [product.image_1_url, product.image_2_url, product.image_3_url].filter(Boolean),
    currency: "NPR"
  };
}

// CREATE PRODUCT
export const createProduct = async (req, res) => {
  try {
    const { product_name, product_description, price, images } = req.body ?? {};
    const numericPrice = Number(price);
    const parsedImages = parseImages(images);

    if (typeof product_name !== "string" || !product_name.trim() || price == null ||
        !Number.isFinite(numericPrice) || numericPrice < 0 ||
        (product_description != null && typeof product_description !== "string") || !parsedImages) {
      return res.status(400).json({
        success: false,
        message: "Invalid product information"
      });
    }

    const product = await insertProduct({
      product_name: product_name.trim(),
      product_description: product_description?.trim() || null,
      price: numericPrice,
      images: parsedImages.values
    });
    res.status(201).json({ success: true, data: withImages(product) });
  } catch (error) {
    console.error("Failed to create product:", error.message);
    res.status(500).json({ success: false, message: "Failed to create product" });
  }
};

// GET ALL PRODUCTS
export const getProducts = async (_req, res) => {
  try {
    const products = await findProducts();
    res.json({ success: true, data: products.map(withImages) });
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
    res.json({ success: true, data: withImages(product) });
  } catch (error) {
    console.error("Failed to fetch product:", error.message);
    res.status(500).json({ success: false, message: "Failed to fetch product" });
  }
};

// UPDATE PRODUCT
export const updateProduct = async (req, res) => {
  try {
    const { product_name, product_description, price, images } = req.body ?? {};
    const numericPrice = Number(price);
    const parsedImages = parseImages(images);
    if (typeof product_name !== "string" || !product_name.trim() || price == null ||
        !Number.isFinite(numericPrice) || numericPrice < 0 ||
        (product_description != null && typeof product_description !== "string") || !parsedImages) {
      return res.status(400).json({ success: false, message: "Invalid product information" });
    }

    const product = await saveProduct(req.params.id, {
      product_name: product_name.trim(),
      product_description: product_description?.trim() || null,
      price: numericPrice,
      images: parsedImages.values,
      imagesProvided: parsedImages.provided
    });
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    res.json({ success: true, data: withImages(product) });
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

// Upload one product image to Cloudflare R2 and save its public URL.
export const uploadProductImageController = async (req, res) => {
  const productId = req.params.id;
  const slot = Number(req.params.slot);
  if (!/^\d+$/.test(productId) || !Number.isInteger(slot) || slot < 1 || slot > 3) {
    return res.status(400).json({ success: false, message: "Product id or image slot is invalid" });
  }
  if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
    return res.status(400).json({ success: false, message: "Send an image file as the raw request body" });
  }
  const image = detectImageType(req.body);
  const declaredType = (req.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (!image || image.contentType !== declaredType) {
    return res.status(415).json({ success: false, message: "Image content must match PNG, JPEG, or WebP format" });
  }

  try {
    const existing = await findProductById(productId);
    if (!existing) return res.status(404).json({ success: false, message: "Product not found" });
    const imageUrl = await uploadProductImage({
      productId,
      slot,
      body: req.body,
      contentType: image.contentType,
      extension: image.extension
    });
    const product = await saveProductImage(productId, slot, imageUrl);
    res.json({ success: true, data: withImages(product), uploaded_image_url: imageUrl });
  } catch (error) {
    console.error("Failed to upload product image:", error.message);
    res.status(500).json({ success: false, message: "Failed to upload product image" });
  }
};
