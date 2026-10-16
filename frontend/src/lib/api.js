// ─────────────────────────────────────────────
// lib/api.js
// Small fetch wrapper that:
//   - prefixes the API base URL
//   - sends JSON
//   - adds the Bearer token automatically
//   - throws a helpful error on non-2xx responses
// ─────────────────────────────────────────────
import { getToken } from "./auth";

const API_BASE = "http://localhost:5000/api";

export async function api(path, { method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json" };

  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  // Try to parse JSON even on errors (our API always returns JSON)
  let data = null;
  try {
    data = await res.json();
  } catch {
    // no JSON body
  }

  if (!res.ok) {
    const message = data?.error || `Request failed (${res.status})`;
    throw new Error(message);
  }

  return data;
}