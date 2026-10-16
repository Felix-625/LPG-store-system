-- ─────────────────────────────────────────────
-- seed-products.sql
-- Inserts 4 sample LPG products (sizes 2.7/5/11/50 kg).
-- Safe to re-run: ON CONFLICT prevents duplicates.
-- ─────────────────────────────────────────────

INSERT INTO products
    (name, size, category, cost_price, selling_price, full_stock, empty_stock, low_stock_threshold, image_url)
VALUES
    ('LPG Tank 2.7 kg', '2.7kg', '2.7kg', 180.00,  250.00, 42, 15, 5,
     'https://placehold.co/300x300/e0f2fe/0369a1?text=2.7+kg+Tank'),

    ('LPG Tank 5 kg',   '5kg',   '5kg',   310.00,  420.00, 30, 10, 5,
     'https://placehold.co/300x300/e0f2fe/0369a1?text=5+kg+Tank'),

    ('LPG Tank 11 kg',  '11kg',  '11kg',  650.00,  850.00, 18,  8, 5,
     'https://placehold.co/300x300/e0f2fe/0369a1?text=11+kg+Tank'),

    ('LPG Tank 50 kg',  '50kg',  '50kg', 3200.00, 3800.00,  6,  2, 3,
     'https://placehold.co/300x300/e0f2fe/0369a1?text=50+kg+Tank')

ON CONFLICT DO NOTHING;

-- Ensure product name is unique so seeds are safe to re-run
ALTER TABLE products
    ADD CONSTRAINT products_name_unique UNIQUE (name);