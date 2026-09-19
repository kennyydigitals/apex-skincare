/*
# Create orders table for checkout

1. New Tables
- `orders`
  - `id` (uuid, primary key)
  - `customer_name` (text, not null) — full name of the customer
  - `email` (text, not null) — customer email for payment receipts
  - `phone` (text, not null) — contact phone for delivery
  - `address` (text, not null) — delivery address
  - `city` (text, not null) — delivery city
  - `state` (text, not null) — delivery state
  - `notes` (text, nullable) — optional delivery notes
  - `items` (jsonb, not null) — array of cart items with product details
  - `total` (integer, not null) — total amount in kobo
  - `payment_method` (text, not null) — 'paystack' or 'whatsapp'
  - `payment_status` (text, not null, default 'pending') — 'pending', 'paid', or 'failed'
  - `payment_reference` (text, nullable) — Paystack transaction reference
  - `created_at` (timestamptz, default now())
2. Security
- Enable RLS on `orders`.
- Allow anon + authenticated INSERT only (customers create orders).
- No SELECT/UPDATE/DELETE from the frontend (admin-only via service role).
*/

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  notes text,
  items jsonb NOT NULL,
  total integer NOT NULL,
  payment_method text NOT NULL CHECK (payment_method IN ('paystack', 'whatsapp')),
  payment_status text NOT NULL DEFAULT 'pending',
  payment_reference text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_insert_orders" ON orders;
CREATE POLICY "anon_insert_orders" ON orders FOR INSERT
TO anon, authenticated WITH CHECK (true);
