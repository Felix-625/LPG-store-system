
import "dotenv/config";
import bcrypt from "bcryptjs";
import { query } from "../config/db.js";

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";   // ⚠️ change in real deployment
const ADMIN_FULLNAME = "System Administrator";

async function seedAdmin() {
  try {
    // Check if admin already exists
    const existing = await query(
      "SELECT id FROM users WHERE username = $1",
      [ADMIN_USERNAME]
    );
    if (existing.rows.length > 0) {
      console.log(`ℹ️  User "${ADMIN_USERNAME}" already exists. Skipping.`);
      process.exit(0);
    }

    // Hash the password (10 salt rounds = good default)
    const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);

    // Insert the user
    await query(
      `INSERT INTO users (username, password_hash, full_name, role)
       VALUES ($1, $2, $3, $4)`,
      [ADMIN_USERNAME, hash, ADMIN_FULLNAME, "admin"]
    );

    console.log(`✅ Admin user created.`);
    console.log(`   Username: ${ADMIN_USERNAME}`);
    console.log(`   Password: ${ADMIN_PASSWORD}`);
    process.exit(0);
  } catch (err) {
    console.error("❌ Seed failed:", err.message);
    process.exit(1);
  }
}

seedAdmin();