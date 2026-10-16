// ─────────────────────────────────────────────
// middleware/auth.js
// Verifies the JWT in the Authorization header.
// On success: attaches `req.user` for the route to use.
// On failure: returns 401 or 403.
// ─────────────────────────────────────────────
import jwt from "jsonwebtoken";
import { query } from "../config/db.js";

// ── requireAuth ──
// Rejects the request if no valid token is provided.
export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const [scheme, token] = header.split(" ");

    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({ error: "Authentication required" });
    }

    // Verify signature + expiry
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (e) {
      return res.status(401).json({ error: "Invalid or expired token" });
    }

    // Fetch the user to ensure they still exist and are active
    const result = await query(
      `SELECT id, username, full_name, role, is_active
       FROM users
       WHERE id = $1`,
      [decoded.id]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "User no longer exists" });
    }

    const user = result.rows[0];
    if (!user.is_active) {
      return res.status(403).json({ error: "Account is disabled" });
    }

    // Attach for downstream handlers
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

// ── requireRole ──
// Use after requireAuth. Example: requireRole("admin")
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: "Insufficient permissions" });
    }
    next();
  };
}