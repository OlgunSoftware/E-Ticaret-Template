-- Add order_number to orders and make it unique
ALTER TABLE "order" ADD COLUMN IF NOT EXISTS order_number VARCHAR(16);

-- Backfill for existing rows with a 6-7 digit number (best-effort uniqueness)
UPDATE "order"
SET order_number = (
  CASE WHEN random() < 0.5
    THEN lpad((floor(random()*900000 + 100000))::int::text, 6, '0')
    ELSE lpad((floor(random()*9000000 + 1000000))::int::text, 7, '0')
  END
)
WHERE order_number IS NULL;

-- Create unique index
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes WHERE schemaname = ANY(current_schemas(false)) AND indexname = 'order_order_number_key'
  ) THEN
    CREATE UNIQUE INDEX order_order_number_key ON "order" (order_number);
  END IF;
END $$;
