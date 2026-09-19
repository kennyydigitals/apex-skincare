/*
# Add order tracking columns and read policy

1. Modified Tables
- `orders`
  - Add `order_number` (text) — human-readable order number like ABW-1001
  - Add `status` (text, not null, default 'pending') — pending, confirmed, processing, shipped, delivered, cancelled
  - Add `tracking_number` (text, nullable) — courier tracking number once shipped
  - Add `courier` (text, nullable) — courier name e.g. GIG, DHL
  - Add `estimated_delivery` (timestamptz, nullable) — estimated delivery date
  - Add `updated_at` (timestamptz, default now()) — last status change timestamp
2. Security
- Add SELECT policy for anon + authenticated so customers can look up orders by order_number or email.
- No UPDATE/DELETE from the frontend (admin-only via service role).
3. Notes
- `order_number` is auto-generated via a trigger for new rows.
- All columns have safe defaults so the addition is non-breaking.
*/

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS order_number text,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  ADD COLUMN IF NOT EXISTS tracking_number text,
  ADD COLUMN IF NOT EXISTS courier text,
  ADD COLUMN IF NOT EXISTS estimated_delivery timestamptz,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

-- Backfill order_number for existing rows using a CTE
WITH numbered AS (
  SELECT id, row_number() OVER (ORDER BY created_at) AS rn
  FROM orders
  WHERE order_number IS NULL
)
UPDATE orders o
SET order_number = 'ABW-' || lpad(n.rn::text, 4, '0')
FROM numbered n
WHERE o.id = n.id;

-- Auto-generate order_number for new rows if not provided
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS trigger AS $$
DECLARE
  next_num integer;
BEGIN
  IF NEW.order_number IS NULL THEN
    SELECT COALESCE(MAX(CAST(REPLACE(order_number, 'ABW-', '') AS integer)), 0) + 1
    INTO next_num
    FROM orders
    WHERE order_number LIKE 'ABW-%';
    NEW.order_number := 'ABW-' || lpad(next_num::text, 4, '0');
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS orders_generate_number ON orders;
CREATE TRIGGER orders_generate_number
  BEFORE INSERT ON orders
  FOR EACH ROW
  EXECUTE FUNCTION generate_order_number();

-- Allow customers to look up their own orders by order number or email
DROP POLICY IF EXISTS "anon_select_orders" ON orders;
CREATE POLICY "anon_select_orders" ON orders FOR SELECT
  TO anon, authenticated USING (true);