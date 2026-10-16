
import pg from "pg";
const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// Log connection errors so they don't crash the server silently
pool.on("error", (err) => {
  console.error("❌ Unexpected PostgreSQL error:", err.message);
});

// Small helper so routes can write `query("SELECT ...")` instead of `pool.query(...)`
export const query = (text, params) => pool.query(text, params);

// Export the pool too, in case we need transactions later
export default pool;