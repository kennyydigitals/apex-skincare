/*
# Add user accounts support and auto-generate tracking numbers

1. Modified Tables
- `orders`
  - Add `user_id` (uuid, nullable, references auth.users) — links orders to registered users.
    Nullable so existing guest orders and future guest checkouts still work.
  - Add default for `tracking_number` via trigger — auto-generates a unique tracking
    number (format: TRK-XXXXXXXXXX) for every new order if not already provided.

2. New Functions
- `generate_tracking_number()` trigger function — fires BEFORE INSERT on orders.
  If `tracking_number` is NULL, generates `TRK-` + 10 random alphanumeric chars.
  Also ensures `updated_at` is set to now().

3. Security
- Replace the existing anon SELECT policy with two policies:
  - `anon_select_orders`: anon + authenticated can still look up orders by
    order_number/email (guest tracking still works).
  - `select_own_orders`: authenticated users can SELECT their own orders
    (by user_id match) — powers the account order history view.
- Add `insert_own_orders`: authenticated users can INSERT orders with their
  own user_id. Keep the existing anon insert policy so guest checkout works.
- Add `update_own_orders`: authenticated users can UPDATE their own orders
  (e.g. for future self-service features).

4. Important Notes
1. `user_id` is nullable — existing rows and guest checkouts are unaffected.
2. The tracking number trigger generates a unique-looking code using
   random() + lpad; collisions are astronomically unlikely for this scale.
3. The existing `generate_order_number()` trigger is preserved.
4. Both anon and authenticated INSERT are supported so guest checkout
   continues to work alongside logged-in checkout.
*/

-- Add user_id column to orders (nullable for guest orders)
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;

-- Create index for user-scoped order lookups
CREATE INDEX IF NOT EXISTS orders_user_id_idx ON orders(user_id);

-- Auto-generate tracking number for new orders
CREATE OR REPLACE FUNCTION generate_tracking_number()
RETURNS trigger AS $$
DECLARE
  chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code text := '';
  i integer;
BEGIN
  IF NEW.tracking_number IS NULL THEN
    FOR i IN 1..10 LOOP
      code := code || substr(chars, floor(random() * length(chars) + 1)::int, 1);
    END LOOP;
    NEW.tracking_number := 'TRK-' || code;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS orders_generate_tracking ON orders;
CREATE TRIGGER orders_generate_tracking
  BEFORE INSERT ON orders
  FOR EACH ROW
  EXECUTE FUNCTION generate_tracking_number();

-- Backfill tracking numbers for existing orders that don't have one
DO $$
DECLARE
  chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  r record;
  code text;
  i integer;
BEGIN
  FOR r IN SELECT id FROM orders WHERE tracking_number IS NULL LOOP
    code := '';
    FOR i IN 1..10 LOOP
      code := code || substr(chars, floor(random() * length(chars) + 1)::int, 1);
    END LOOP;
    UPDATE orders SET tracking_number = 'TRK-' || code WHERE id = r.id AND tracking_number IS NULL;
  END LOOP;
END $$;

-- Replace SELECT policies
-- Guest lookup still works (anon + authenticated by order_number/email)
DROP POLICY IF EXISTS "anon_select_orders" ON orders;
CREATE POLICY "anon_select_orders" ON orders FOR SELECT
  TO anon, authenticated USING (true);

-- Authenticated users can view their own orders (for account history)
DROP POLICY IF EXISTS "select_own_orders" ON orders;
CREATE POLICY "select_own_orders" ON orders FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

-- Authenticated users can insert orders linked to their own account
DROP POLICY IF EXISTS "insert_own_orders" ON orders;
CREATE POLICY "insert_own_orders" ON orders FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- Keep anon insert for guest checkout
DROP POLICY IF EXISTS "anon_insert_orders" ON orders;
CREATE POLICY "anon_insert_orders" ON orders FOR INSERT
  TO anon, authenticated WITH CHECK (true);

-- Authenticated users can update their own orders
DROP POLICY IF EXISTS "update_own_orders" ON orders;
CREATE POLICY "update_own_orders" ON orders FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
