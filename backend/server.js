// ─────────────────────────────────────────────
// server.js — Express server for LPG Store System
// ─────────────────────────────────────────────

// 1. Load environment variables from .env
import "dotenv/config";

// 2. Core packages
import express from "express";
import cors from "cors";

// 3. Route modules
import healthRoutes from "./routes/health.js";
import productRoutes from "./routes/products.js";
import authRoutes from "./routes/auth.js";

// 4. Middleware
import { notFound, errorHandler } from "./middleware/errorHandler.js";

// 5. Create the Express app
const app = express();

// 6. Global middleware
app.use(cors());
app.use(express.json());

// 7. Mount routes
app.use("/api/health", healthRoutes);
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);

// 8. Root endpoint
app.get("/", (req, res) => {
  res.send("LPG Store API is running. Try GET /api/health");
});

// 9. 404 + error handlers (must be LAST)
app.use(notFound);
app.use(errorHandler);

// 10. Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Backend running at http://localhost:${PORT}`);
});