// ─────────────────────────────────────────────
// controllers/authController.js
// Handles login and "get current user" logic.
// ─────────────────────────────────────────────
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { query } from "../config/db.js";

// ── Helper: create a signed JWT for a user ──
function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );
}

// ── POST /api/auth/login ──
export async function login(req, res, next) {
  try {
    const { username, password } = req.body || {};

    // 1. Validate input
    if (!username || !password) {
      return res
        .status(400)
        .json({ error: "Username and password are required" });
    }

    // 2. Find the user
    const result = await query(
      `SELECT id, username, password_hash, full_name, role, is_active
       FROM users
       WHERE username = $1`,
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    const user = result.rows[0];

    // 3. Check if account is active
    if (!user.is_active) {
      return res.status(403).json({ error: "Account is disabled" });
    }

    // 4. Compare password with stored hash
    const passwordMatches = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatches) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    // 5. Create the token
    const token = signToken(user);

    // 6. Return token + user info
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.full_name,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
}

// ── GET /api/auth/me ──
// Runs after `requireAuth` middleware, which sets req.user
export async function me(req, res) {
  res.json({
    id: req.user.id,
    username: req.user.username,
    fullName: req.user.full_name,
    role: req.user.role,
  });
}

// ── POST /api/auth/logout ──
// JWT is stateless — the frontend just deletes the token.
export async function logout(req, res) {
  res.json({ message: "Logged out" });
}