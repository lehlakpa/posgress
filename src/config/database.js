import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const configuredHost = process.env.DB_HOST;
const connectionString = process.env.DATABASE_URL ||
  (/^postgres(?:ql)?:\/\//i.test(configuredHost || "") ? configuredHost : undefined);

const pool = new Pool({
  ...(connectionString
    ? { connectionString, ssl: { rejectUnauthorized: true } }
    : {
        host: configuredHost,
        port: Number(process.env.DB_PORT || 5432),
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
      }),

  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000
});

pool.on("error", (error) => {
  console.error("Unexpected database error:", error);
});

export default pool;
