CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  fullname VARCHAR(200) NOT NULL,
  username VARCHAR(80) NOT NULL UNIQUE,
  number VARCHAR(30) NOT NULL UNIQUE,
  gender VARCHAR(30) NOT NULL,
  date_of_birth DATE NOT NULL,
  password_hash TEXT NOT NULL,
  refresh_token_hash CHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
