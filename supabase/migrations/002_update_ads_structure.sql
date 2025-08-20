-- Add reviews table for user review system
CREATE TABLE IF NOT EXISTS reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  reviewer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL CHECK (length(comment) >= 1 AND length(comment) <= 500),
  trade_id UUID REFERENCES trades(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Ensure reviewer cannot review themselves
  CHECK (reviewer_id != seller_id),
  
  -- One review per reviewer-seller pair
  UNIQUE(reviewer_id, seller_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_reviews_seller_id ON reviews(seller_id);
CREATE INDEX IF NOT EXISTS idx_reviews_reviewer_id ON reviews(reviewer_id);
CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON reviews(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reviews_rating ON reviews(rating);

-- Enable RLS
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- RLS Policies for reviews
CREATE POLICY "Reviews are viewable by everyone" 
  ON reviews FOR SELECT 
  USING (true);

CREATE POLICY "Users can create reviews" 
  ON reviews FOR INSERT 
  WITH CHECK (auth.uid() = reviewer_id);

CREATE POLICY "Users can update their own reviews" 
  ON reviews FOR UPDATE 
  USING (auth.uid() = reviewer_id)
  WITH CHECK (auth.uid() = reviewer_id);

CREATE POLICY "Users can delete their own reviews" 
  ON reviews FOR DELETE 
  USING (auth.uid() = reviewer_id);

-- Function to update user rating when reviews change
CREATE OR REPLACE FUNCTION update_user_rating()
RETURNS TRIGGER AS $$
BEGIN
  -- Update seller's rating based on all their reviews
  WITH rating_stats AS (
    SELECT 
      AVG(rating::DECIMAL)::DECIMAL(3,1) as avg_rating
    FROM reviews 
    WHERE seller_id = COALESCE(NEW.seller_id, OLD.seller_id)
  )
  UPDATE user_profiles 
  SET rating = COALESCE(rating_stats.avg_rating, 5.0)
  FROM rating_stats
  WHERE id = COALESCE(NEW.seller_id, OLD.seller_id);
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create triggers to automatically update user ratings
DROP TRIGGER IF EXISTS update_user_rating_on_review_insert ON reviews;
CREATE TRIGGER update_user_rating_on_review_insert
  AFTER INSERT ON reviews
  FOR EACH ROW
  EXECUTE FUNCTION update_user_rating();

DROP TRIGGER IF EXISTS update_user_rating_on_review_update ON reviews;
CREATE TRIGGER update_user_rating_on_review_update
  AFTER UPDATE ON reviews
  FOR EACH ROW
  EXECUTE FUNCTION update_user_rating();

DROP TRIGGER IF EXISTS update_user_rating_on_review_delete ON reviews;
CREATE TRIGGER update_user_rating_on_review_delete
  AFTER DELETE ON reviews
  FOR EACH ROW
  EXECUTE FUNCTION update_user_rating();
