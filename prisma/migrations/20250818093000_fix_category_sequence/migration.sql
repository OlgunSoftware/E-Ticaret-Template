-- Ensure category.id autoincrement sequence exists, is attached, and advanced
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE c.relkind = 'S' AND n.nspname = 'public' AND c.relname = 'category_id_seq'
  ) THEN
    CREATE SEQUENCE public.category_id_seq;
  END IF;
END$$;

-- Attach sequence to category.id and set default nextval
ALTER TABLE public.category
  ALTER COLUMN id SET DEFAULT nextval('public.category_id_seq');

-- Re-own sequence to the table column
ALTER SEQUENCE public.category_id_seq OWNED BY public.category.id;

-- Advance sequence to be greater than max(id)
SELECT setval('public.category_id_seq', COALESCE((SELECT MAX(id) FROM public.category), 0) + 1, false);
