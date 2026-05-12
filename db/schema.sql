CREATE TABLE IF NOT EXISTS products (
  id text PRIMARY KEY,
  name text NOT NULL,
  cat text NOT NULL DEFAULT 'urbana',
  price numeric(12, 2) NOT NULL DEFAULT 0,
  old_price numeric(12, 2),
  regular_price numeric(12, 2),
  promotional_price numeric(12, 2),
  icon text,
  image text,
  media jsonb NOT NULL DEFAULT '[]'::jsonb,
  tag text,
  stars integer NOT NULL DEFAULT 5,
  brand text NOT NULL DEFAULT 'Ciclodandi',
  stock integer NOT NULL DEFAULT 0,
  sku text NOT NULL UNIQUE,
  description text,
  description_html text,
  specs jsonb NOT NULL DEFAULT '{}'::jsonb,
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  active boolean NOT NULL DEFAULT true,
  source text NOT NULL DEFAULT 'database',
  position integer NOT NULL DEFAULT 999,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS products_active_position_idx
  ON products (active, position, created_at);

CREATE INDEX IF NOT EXISTS products_cat_idx
  ON products (cat);

CREATE OR REPLACE FUNCTION set_products_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS products_set_updated_at ON products;

CREATE TRIGGER products_set_updated_at
BEFORE UPDATE ON products
FOR EACH ROW
EXECUTE FUNCTION set_products_updated_at();

CREATE TABLE IF NOT EXISTS customers (
  id text PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  phone text,
  password_hash text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS customers_email_idx
  ON customers (email);

DROP TRIGGER IF EXISTS customers_set_updated_at ON customers;

CREATE TRIGGER customers_set_updated_at
BEFORE UPDATE ON customers
FOR EACH ROW
EXECUTE FUNCTION set_products_updated_at();
