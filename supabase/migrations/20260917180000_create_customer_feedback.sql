CREATE TABLE IF NOT EXISTS public.customer_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL DEFAULT 'Guest',
  service_rating integer NOT NULL CHECK (service_rating BETWEEN 1 AND 5),
  app_rating integer NOT NULL CHECK (app_rating BETWEEN 1 AND 5),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.customer_feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "feedback_select_public"
ON public.customer_feedback
FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "feedback_insert_public"
ON public.customer_feedback
FOR INSERT
TO anon, authenticated
WITH CHECK (service_rating BETWEEN 1 AND 5 AND app_rating BETWEEN 1 AND 5);

CREATE INDEX IF NOT EXISTS customer_feedback_created_at_idx
ON public.customer_feedback (created_at DESC);
