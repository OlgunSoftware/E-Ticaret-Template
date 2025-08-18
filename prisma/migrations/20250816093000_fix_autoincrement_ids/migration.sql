-- Fix sequences for product.id and product_image.id to ensure autoincrement works
-- This script is idempotent and safe to run multiple times.

-- Ensure sequences exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE c.relkind = 'S' AND n.nspname = 'public' AND c.relname = 'product_id_seq'
  ) THEN
    CREATE SEQUENCE public.product_id_seq;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE c.relkind = 'S' AND n.nspname = 'public' AND c.relname = 'product_image_id_seq'
  ) THEN
    CREATE SEQUENCE public.product_image_id_seq;
  END IF;
END$$;

-- Attach sequences to columns and set default nextval
ALTER TABLE public.product
  ALTER COLUMN id SET DEFAULT nextval('public.product_id_seq');

ALTER TABLE public.product_image
  ALTER COLUMN id SET DEFAULT nextval('public.product_image_id_seq');

-- Re-own sequences to the table columns
ALTER SEQUENCE public.product_id_seq OWNED BY public.product.id;
ALTER SEQUENCE public.product_image_id_seq OWNED BY public.product_image.id;

-- Advance sequences to be greater than max(id)
SELECT setval('public.product_id_seq', COALESCE((SELECT MAX(id) FROM public.product), 0) + 1, false);
SELECT setval('public.product_image_id_seq', COALESCE((SELECT MAX(id) FROM public.product_image), 0) + 1, false);
