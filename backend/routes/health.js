// ─────────────────────────────────────────────
// routes/health.js — health-check route
// ─────────────────────────────────────────────
import { Router } from "express";

const router = Router();

// GET /api/health
router.get("/", (req, res) => {
  res.json({
    status: "ok",
    service: "lpg-store-backend",
    time: new Date().toISOString(),
  });
});

export default router;