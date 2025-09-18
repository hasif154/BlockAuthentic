-- Add blockchain-related columns to products table
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS batch_id VARCHAR(255),
ADD COLUMN IF NOT EXISTS merkle_root VARCHAR(66),
ADD COLUMN IF NOT EXISTS transaction_hash VARCHAR(66),
ADD COLUMN IF NOT EXISTS block_number BIGINT,
ADD COLUMN IF NOT EXISTS blockchain_anchored BOOLEAN DEFAULT FALSE;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_products_merkle_root ON products(merkle_root);
CREATE INDEX IF NOT EXISTS idx_products_batch_id ON products(batch_id);
CREATE INDEX IF NOT EXISTS idx_products_tx_hash ON products(transaction_hash);