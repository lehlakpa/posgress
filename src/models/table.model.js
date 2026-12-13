import pool from "../config/database.js";

export async function createTable({ table_name, qr_token, created_by }) {
  const result = await pool.query(
    `INSERT INTO dining_tables (table_name, qr_token, created_by)
     VALUES ($1, $2, $3)
     RETURNING id, table_name, qr_token, created_at`,
    [table_name, qr_token, created_by]
  );
  return result.rows[0];
}

export async function getTables() {
  const result = await pool.query(
    "SELECT id, table_name, qr_token, created_at FROM dining_tables WHERE active = TRUE ORDER BY id"
  );
  return result.rows;
}

export async function getTableByToken(qrToken) {
  const result = await pool.query(
    "SELECT id, table_name FROM dining_tables WHERE qr_token = $1 AND active = TRUE",
    [qrToken]
  );
  return result.rows[0];
}
