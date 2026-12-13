DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'products'
      AND column_name = 'name'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'products'
      AND column_name = 'product_name'
  ) THEN
    ALTER TABLE products RENAME COLUMN name TO product_name;
  END IF;
END $$;

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS product_description TEXT;
