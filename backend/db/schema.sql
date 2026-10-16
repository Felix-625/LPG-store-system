-- ─────────────────────────────────────────────
-- schema.sql — LPG Store System database schema
-- Run once to create the initial tables.
-- Uses IF NOT EXISTS so it's safe to re-run.
-- ─────────────────────────────────────────────

-- USERS ─────────────────────────────────────
-- Stores login accounts. `role` controls what they can do.
-- password_hash stores the bcrypt hash, never the plain password.
CREATE TABLE IF NOT EXISTS users (
    id            SERIAL PRIMARY KEY,
    username      VARCHAR(50) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name     VARCHAR(100),
    role          VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'cashier')),
    is_active     BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- PRODUCTS ───────────────────────────────────
-- One row per LPG product size.
-- full_stock and empty_stock are tracked separately (per your rules).
-- low_stock_threshold triggers alerts on the dashboard.
CREATE TABLE IF NOT EXISTS products (
    id                  SERIAL PRIMARY KEY,
    name                VARCHAR(100) NOT NULL,
    size                VARCHAR(20) NOT NULL,     -- e.g. '2.7kg', '11kg'
    category            VARCHAR(30) NOT NULL,     -- matches frontend filter
    cost_price          NUMERIC(10,2) NOT NULL DEFAULT 0,
    selling_price       NUMERIC(10,2) NOT NULL,
    full_stock          INTEGER NOT NULL DEFAULT 0,
    empty_stock         INTEGER NOT NULL DEFAULT 0,
    low_stock_threshold INTEGER NOT NULL DEFAULT 5,
    image_url           TEXT,
    is_archived         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Prevent negative stock at the database level too
    CONSTRAINT full_stock_non_negative  CHECK (full_stock  >= 0),
    CONSTRAINT empty_stock_non_negative CHECK (empty_stock >= 0)
);

-- INDEXES ────────────────────────────────────
-- Speeds up common queries (search by category, sort by name).
CREATE INDEX IF NOT EXISTS idx_products_category ON products (category);
CREATE INDEX IF NOT EXISTS idx_products_archived ON products (is_archived);