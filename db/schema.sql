CREATE TABLE IF NOT EXISTS menu_items (
  id text PRIMARY KEY,
  name varchar(100) NOT NULL,
  description varchar(350) NOT NULL DEFAULT '',
  category text NOT NULL CHECK (category IN ('sandwiches', 'plates', 'sides', 'drinks')),
  price numeric(10,2) NOT NULL CHECK (price > 0 AND price <= 10000),
  sale_price numeric(10,2) CHECK (sale_price > 0 AND sale_price < price),
  image text NOT NULL,
  available boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS login_attempts (
  key text NOT NULL,
  bucket bigint NOT NULL,
  attempts integer NOT NULL DEFAULT 1,
  PRIMARY KEY (key, bucket)
);
CREATE TABLE IF NOT EXISTS menu_images (
  id uuid PRIMARY KEY,
  data bytea NOT NULL,
  content_type text NOT NULL DEFAULT 'image/webp' CHECK (content_type = 'image/webp'),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (octet_length(data) <= 2000000)
);
