-- Add ad_id column to reviews table for direct ad reviews
-- This allows reviews both on completed trades and direct ad interactions

-- Add ad_id column to reviews table
ALTER TABLE reviews 
ADD COLUMN IF NOT EXISTS ad_id UUID REFERENCES ads(id) ON DELETE SET NULL;

-- Create index for ad_id
CREATE INDEX IF NOT EXISTS idx_reviews_ad_id ON reviews(ad_id);

-- Update the constraint to allow either trade_id or ad_id (but not both null)
ALTER TABLE reviews 
DROP CONSTRAINT IF EXISTS reviews_trade_or_ad_check;

ALTER TABLE reviews 
ADD CONSTRAINT reviews_trade_or_ad_check 
CHECK (trade_id IS NOT NULL OR ad_id IS NOT NULL);

-- Update the unique constraint to be more flexible
ALTER TABLE reviews 
DROP CONSTRAINT IF EXISTS reviews_reviewer_id_seller_id_key;

-- Allow one review per reviewer-seller-ad combination OR reviewer-seller-trade combination
CREATE UNIQUE INDEX IF NOT EXISTS reviews_reviewer_seller_ad_unique 
ON reviews(reviewer_id, seller_id, ad_id) 
WHERE ad_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS reviews_reviewer_seller_trade_unique 
ON reviews(reviewer_id, seller_id, trade_id) 
WHERE trade_id IS NOT NULL;
