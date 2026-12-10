import pool from "../config/database.js";

export async function ensureProductsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
      stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

export async function createProduct({ name, price, stock }) {
  const result = await pool.query(
    `INSERT INTO products (name, price, stock)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [name, price, stock]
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

export async function updateProduct(id, { name, price, stock }) {
  const result = await pool.query(
    `UPDATE products
     SET name = $1, price = $2, stock = $3
     WHERE id = $4
     RETURNING *`,
    [name, price, stock, id]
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
