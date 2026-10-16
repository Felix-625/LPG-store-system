
import { Router } from "express";
import { query } from "../config/db.js";

const router = Router();

// GET /api/health
router.get("/", async (req, res, next) => {
  try {
    // Test the DB connection with a trivial query
    const result = await query("SELECT NOW() AS now");
    res.json({
      status: "ok",
      service: "lpg-store-backend",
      database: "connected",
      dbTime: result.rows[0].now,
      serverTime: new Date().toISOString(),
    });
  } catch (err) {
    // If DB is down, let the error handler catch it,
    // but include a helpful message.
    err.status = 500;
    err.message = `Database connection failed: ${err.message}`;
    next(err);
  }
});

export default router;