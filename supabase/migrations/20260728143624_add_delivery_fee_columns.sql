/*
# Add delivery fee columns to orders table

1. Modified Tables
- `orders`
  - Add `subtotal` (integer, not null, default 0) — order subtotal in kobo (before delivery fee)
  - Add `delivery_fee` (integer, not null, default 0) — delivery fee in kobo
  - The existing `total` column now represents the grand total (subtotal + delivery_fee)
2. Security
- No policy changes. Existing INSERT policy still applies.
3. Notes
- `subtotal` and `delivery_fee` default to 0 so the column addition is non-breaking.
- `total` continues to hold the grand total the customer pays.
*/

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS subtotal integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS delivery_fee integer NOT NULL DEFAULT 0;
