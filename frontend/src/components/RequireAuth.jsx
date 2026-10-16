// ─────────────────────────────────────────────
// components/RequireAuth.jsx
// Wraps protected routes. If the user isn't logged in,
// redirects them to /login. Otherwise renders the child.
// ─────────────────────────────────────────────
import { Navigate, Outlet } from "react-router-dom";
import { isLoggedIn } from "../lib/auth";

export default function RequireAuth() {
  if (!isLoggedIn()) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}