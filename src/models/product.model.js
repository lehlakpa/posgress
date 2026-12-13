import pool from "../config/database.js";

export async function ensureProductsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      product_name VARCHAR(255) NOT NULL,
      product_description TEXT,
      image_1_url TEXT,
      image_2_url TEXT,
      image_3_url TEXT,
      price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
      stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

export async function createProduct({ product_name, product_description, price, images }) {
  const result = await pool.query(
    `INSERT INTO products (product_name, product_description, price, image_1_url, image_2_url, image_3_url)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [product_name, product_description, price, ...images]
  );
  return result.rows[0];
}

export async function getProducts() {
  const result = await pool.query("SELECT * FROM products ORDER BY id DESC");
  return result.rows;
}

export async function getProductById(id) {
  const result = await pool.query("SELECT * FROM products WHERE id = $1", [id]);
  return result.rows[0];
}

export async function updateProduct(id, { product_name, product_description, price, images, imagesProvided }) {
  const result = await pool.query(
    `UPDATE products
     SET product_name = $1, product_description = $2, price = $3,
         image_1_url = CASE WHEN $7 THEN $4 ELSE image_1_url END,
         image_2_url = CASE WHEN $7 THEN $5 ELSE image_2_url END,
         image_3_url = CASE WHEN $7 THEN $6 ELSE image_3_url END
     WHERE id = $8
     RETURNING *`,
    [product_name, product_description, price, ...images, imagesProvided, id]
  );
  return result.rows[0];
}

export async function setProductImage(id, slot, imageUrl) {
  const columns = ["image_1_url", "image_2_url", "image_3_url"];
  if (!Number.isInteger(slot) || slot < 1 || slot > columns.length) return undefined;
  const result = await pool.query(
    `UPDATE products SET ${columns[slot - 1]} = $1 WHERE id = $2 RETURNING *`,
    [imageUrl, id]
  );
  return result.rows[0];
}

export async function deleteProduct(id) {
  const result = await pool.query(
    "DELETE FROM products WHERE id = $1 RETURNING *",
    [id]
  );
  return result.rows[0];
}
