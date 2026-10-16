// ─────────────────────────────────────────────
// routes/products.js — products placeholder
// (will be fully implemented in Phase 6)
// ─────────────────────────────────────────────
import { Router } from "express";

const router = Router();

// GET /api/products
// Temporary: returns the same mock data as the frontend,
// so we can wire up the React fetch early.
router.get("/", (req, res) => {
  const mockProducts = [
    { id: 1, name: "LPG Tank 2.7 kg", size: "2.7 kg", category: "2.7kg", price: 250,  stock: 42 },
    { id: 2, name: "LPG Tank 5 kg",   size: "5 kg",   category: "5kg",   price: 420,  stock: 30 },
    { id: 3, name: "LPG Tank 11 kg",  size: "11 kg",  category: "11kg",  price: 850,  stock: 18 },
    { id: 4, name: "LPG Tank 50 kg",  size: "50 kg",  category: "50kg",  price: 3800, stock: 6  },
  ];
  res.json(mockProducts);
});

export default router;