-- Apply this SQL to your Supabase database to add premium ads functionality

-- Add is_premium column to ads table
ALTER TABLE ads 
ADD COLUMN IF NOT EXISTS is_premium BOOLEAN DEFAULT FALSE;

-- Update existing ads to have is_premium = false (explicit)
UPDATE ads SET is_premium = FALSE WHERE is_premium IS NULL;

-- Make is_premium NOT NULL with default value
ALTER TABLE ads ALTER COLUMN is_premium SET NOT NULL;
ALTER TABLE ads ALTER COLUMN is_premium SET DEFAULT FALSE;

-- Add index for better performance when ordering by premium status
CREATE INDEX IF NOT EXISTS idx_ads_premium_created 
ON ads (is_premium DESC, created_at DESC) 
WHERE status = 'active';

-- Verify the column was added
SELECT column_name, data_type, is_nullable, column_default 
FROM information_schema.columns 
WHERE table_name = 'ads' AND column_name = 'is_premium';
