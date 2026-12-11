import pool from "../config/database.js";

export async function createUser({ fullname, username, number, gender, dateOfBirth, passwordHash }) {
  const result = await pool.query(
    `INSERT INTO users (fullname, username, number, gender, date_of_birth, password_hash)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, fullname, username, number, gender, date_of_birth, profile_url, created_at`,
    [fullname, username, number, gender, dateOfBirth, passwordHash]
  );
  return result.rows[0];
}

export async function getUserByUsername(username) {
  const result = await pool.query("SELECT * FROM users WHERE username = $1", [username]);
  return result.rows[0];
}

export async function getUserById(id) {
  const result = await pool.query("SELECT * FROM users WHERE id = $1", [id]);
  return result.rows[0];
}

export async function updateUserProfileUrl(userId, profileUrl) {
  const result = await pool.query(
    "UPDATE users SET profile_url = $1 WHERE id = $2 RETURNING id, fullname, username, number, gender, date_of_birth, profile_url, created_at",
    [profileUrl, userId]
  );
  return result.rows[0];
}

export async function setRefreshTokenHash(userId, tokenHash) {
  await pool.query("UPDATE users SET refresh_token_hash = $1 WHERE id = $2", [tokenHash, userId]);
}

export async function rotateRefreshTokenHash(userId, previousHash, nextHash) {
  const result = await pool.query(
    "UPDATE users SET refresh_token_hash = $1 WHERE id = $2 AND refresh_token_hash = $3",
    [nextHash, userId, previousHash]
  );
  return result.rowCount === 1;
}

export async function clearRefreshTokenHash(userId) {
  await pool.query("UPDATE users SET refresh_token_hash = NULL WHERE id = $1", [userId]);
}

export async function clearRefreshTokenHashIfMatches(userId, tokenHash) {
  const result = await pool.query(
    "UPDATE users SET refresh_token_hash = NULL WHERE id = $1 AND refresh_token_hash = $2",
    [userId, tokenHash]
  );
  return result.rowCount === 1;
}
