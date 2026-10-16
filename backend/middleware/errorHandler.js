// ─────────────────────────────────────────────
// middleware/errorHandler.js
// Central place to handle errors from any route.
// ─────────────────────────────────────────────

// 404 handler — runs when no route matched
export function notFound(req, res, next) {
  res.status(404).json({ error: "Route not found" });
}

// General error handler — runs when next(err) is called
// or when an error is thrown inside a route.
export function errorHandler(err, req, res, next) {
  console.error("❌ Server error:", err.message);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
  });
}