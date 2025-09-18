-- Add tx_hash column to products table
ALTER TABLE products ADD COLUMN IF NOT EXISTS tx_hash VARCHAR(255);

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_products_tx_hash ON products(tx_hash);