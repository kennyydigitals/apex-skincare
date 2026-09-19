CREATE TABLE IF NOT EXISTS public.delivered_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  items jsonb NOT NULL,
  subtotal integer NOT NULL DEFAULT 0,
  delivery_fee integer NOT NULL DEFAULT 0,
  total integer NOT NULL DEFAULT 0,
  payment_method text NOT NULL,
  payment_status text NOT NULL DEFAULT 'paid',
  order_number text NOT NULL,
  tracking_number text,
  delivered_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.delivered_orders ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS delivered_orders_user_id_idx ON public.delivered_orders(user_id);
CREATE INDEX IF NOT EXISTS delivered_orders_created_at_idx ON public.delivered_orders(created_at DESC);

CREATE OR REPLACE FUNCTION public.record_delivered_order()
RETURNS trigger AS $$
BEGIN
  IF NEW.status = 'delivered' AND (OLD.status IS DISTINCT FROM NEW.status) THEN
    INSERT INTO public.delivered_orders (
      order_id,
      user_id,
      customer_name,
      email,
      phone,
      address,
      city,
      state,
      items,
      subtotal,
      delivery_fee,
      total,
      payment_method,
      payment_status,
      order_number,
      tracking_number,
      delivered_at
    )
    VALUES (
      NEW.id,
      NEW.user_id,
      NEW.customer_name,
      NEW.email,
      NEW.phone,
      NEW.address,
      NEW.city,
      NEW.state,
      NEW.items,
      NEW.subtotal,
      NEW.delivery_fee,
      NEW.total,
      NEW.payment_method,
      NEW.payment_status,
      NEW.order_number,
      NEW.tracking_number,
      now()
    )
    ON CONFLICT (order_id) DO UPDATE SET
      user_id = EXCLUDED.user_id,
      customer_name = EXCLUDED.customer_name,
      email = EXCLUDED.email,
      phone = EXCLUDED.phone,
      address = EXCLUDED.address,
      city = EXCLUDED.city,
      state = EXCLUDED.state,
      items = EXCLUDED.items,
      subtotal = EXCLUDED.subtotal,
      delivery_fee = EXCLUDED.delivery_fee,
      total = EXCLUDED.total,
      payment_method = EXCLUDED.payment_method,
      payment_status = EXCLUDED.payment_status,
      order_number = EXCLUDED.order_number,
      tracking_number = EXCLUDED.tracking_number,
      delivered_at = now();
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS orders_record_delivered_order ON public.orders;
CREATE TRIGGER orders_record_delivered_order
AFTER UPDATE OF status ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.record_delivered_order();

CREATE POLICY "delivered_orders_select_public"
ON public.delivered_orders
FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "delivered_orders_insert_public"
ON public.delivered_orders
FOR INSERT
TO anon, authenticated
WITH CHECK (true);
