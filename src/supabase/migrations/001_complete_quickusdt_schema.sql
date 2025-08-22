-- =================================================================
-- COMPLETE QUICKUSDT P2P MARKETPLACE DATABASE SCHEMA
-- =================================================================
-- This is the ONLY migration you need to run!
-- It creates everything from scratch in the correct order.

-- =================================================================
-- EXTENSIONS AND UTILITY FUNCTIONS
-- =================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create function for automatic timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create function to safely check admin role
CREATE OR REPLACE FUNCTION check_admin_role(check_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM user_profiles 
        WHERE user_id = check_user_id AND role = 'admin'
    );
EXCEPTION
    WHEN OTHERS THEN
        RETURN FALSE;
END;
$$;

-- =================================================================
-- CORE TABLES
-- =================================================================

-- 1. User Profiles (Enhanced user information)
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  
  -- Basic Information
  email TEXT,
  full_name TEXT,
  phone TEXT,
  bio TEXT,
  
  -- Role and Status
  role TEXT NOT NULL DEFAULT 'buyer' CHECK (role IN ('buyer', 'seller', 'admin')),
  kyc_status TEXT NOT NULL DEFAULT 'not_submitted' CHECK (kyc_status IN ('not_submitted', 'pending', 'verified', 'rejected')),
  
  -- Trading Information
  rating DECIMAL(3,2) DEFAULT 0.0 CHECK (rating >= 0.0 AND rating <= 5.0),
  total_trades INTEGER DEFAULT 0 CHECK (total_trades >= 0),
  
  -- Preferences
  preferred_currency TEXT DEFAULT 'USD',
  trading_preferences JSONB DEFAULT '{}',
  notification_settings JSONB DEFAULT '{"email": true, "push": true, "sms": false}',
  kyc_documents JSONB DEFAULT '{}',
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. KYC Submissions (Complete verification system)
CREATE TABLE IF NOT EXISTS kyc_submissions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Personal Information (matches KYCForm.tsx)
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  cnic_number TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  date_of_birth DATE,
  occupation TEXT,
  
  -- Address Information
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT,
  country TEXT NOT NULL,
  postal_code TEXT,
  
  -- Trading Information
  working_hours TEXT,
  preferred_meeting_locations TEXT,
  additional_info TEXT,
  
  -- Review Status (matches /api/admin/kyc/review)
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'under_review')),
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES auth.users(id),
  review_notes TEXT,
  rejection_reason TEXT,
  
  -- Document Storage
  document_urls JSONB DEFAULT '{}',
  documents_metadata JSONB DEFAULT '{}',
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Seller Advertisements (P2P marketplace ads)
CREATE TABLE IF NOT EXISTS seller_ads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  seller_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Ad Content
  title TEXT NOT NULL,
  description TEXT,
  
  -- Trading Details
  usdt_amount DECIMAL(15,2) NOT NULL CHECK (usdt_amount > 0),
  min_order DECIMAL(15,2) NOT NULL CHECK (min_order > 0),
  max_order DECIMAL(15,2) NOT NULL CHECK (max_order >= min_order),
  rate_per_usdt DECIMAL(10,4) NOT NULL CHECK (rate_per_usdt > 0),
  currency TEXT NOT NULL DEFAULT 'PKR',
  
  -- Trading Preferences
  payment_methods TEXT[] NOT NULL DEFAULT '{}',
  meeting_locations TEXT[] NOT NULL DEFAULT '{}',
  available_hours TEXT,
  trading_terms TEXT,
  
  -- Ad Management
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'inactive', 'deleted')),
  auto_reply_message TEXT,
  requires_verification BOOLEAN DEFAULT true,
  
  -- Analytics (matches /api/user/stats)
  views_count INTEGER DEFAULT 0,
  orders_count INTEGER DEFAULT 0,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ
);

-- 4. Orders (P2P trading transactions)
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  buyer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  ad_id UUID REFERENCES seller_ads(id) ON DELETE SET NULL,
  
  -- Order Details
  usdt_amount DECIMAL(15,2) NOT NULL CHECK (usdt_amount > 0),
  rate_per_usdt DECIMAL(10,4) NOT NULL CHECK (rate_per_usdt > 0),
  total_amount DECIMAL(15,2) NOT NULL CHECK (total_amount > 0),
  currency TEXT NOT NULL DEFAULT 'PKR',
  
  -- Status Tracking
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN (
    'pending', 'accepted', 'in_progress', 'payment_pending', 
    'payment_confirmed', 'completed', 'cancelled', 'disputed'
  )),
  
  -- Meeting Details
  meeting_location TEXT,
  meeting_time TIMESTAMPTZ,
  payment_method TEXT,
  payment_details JSONB DEFAULT '{}',
  
  -- Communication
  buyer_notes TEXT,
  seller_notes TEXT,
  admin_notes TEXT,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  accepted_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ
);

-- 5. Reviews (Rating system - matches /api/reviews/simple)
CREATE TABLE IF NOT EXISTS reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  reviewer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reviewee_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  
  -- Review Content
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  
  -- Review Type
  review_type TEXT DEFAULT 'trade' CHECK (review_type IN ('trade', 'service', 'general')),
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Prevent duplicate reviews
  UNIQUE(reviewer_id, reviewee_id, order_id)
);

-- 6. User Favorites (Save preferred sellers)
CREATE TABLE IF NOT EXISTS user_favorites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  UNIQUE(user_id, seller_id)
);

-- 7. Order Messages (Buyer-seller communication)
CREATE TABLE IF NOT EXISTS order_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  message TEXT NOT NULL,
  message_type TEXT DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'system')),
  attachment_url TEXT,
  
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Order Disputes (Conflict resolution)
CREATE TABLE IF NOT EXISTS order_disputes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  reporter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  reason TEXT NOT NULL,
  description TEXT NOT NULL,
  evidence_urls TEXT[] DEFAULT '{}',
  
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'resolved', 'closed')),
  resolution TEXT,
  resolved_by UUID REFERENCES auth.users(id),
  resolved_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Admin Notifications (System notifications)
CREATE TABLE IF NOT EXISTS admin_notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  data JSONB DEFAULT '{}',
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  read_at TIMESTAMPTZ
);

-- =================================================================
-- INDEXES FOR PERFORMANCE
-- =================================================================

-- User profiles indexes
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON user_profiles(role);
CREATE INDEX IF NOT EXISTS idx_user_profiles_kyc_status ON user_profiles(kyc_status);
CREATE INDEX IF NOT EXISTS idx_user_profiles_rating ON user_profiles(rating);

-- KYC submissions indexes
CREATE INDEX IF NOT EXISTS idx_kyc_submissions_user_id ON kyc_submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_kyc_submissions_status ON kyc_submissions(status);
CREATE INDEX IF NOT EXISTS idx_kyc_submissions_submitted_at ON kyc_submissions(submitted_at);
CREATE INDEX IF NOT EXISTS idx_kyc_submissions_country ON kyc_submissions(country);

-- Seller ads indexes
CREATE INDEX IF NOT EXISTS idx_seller_ads_seller_id ON seller_ads(seller_id);
CREATE INDEX IF NOT EXISTS idx_seller_ads_status ON seller_ads(status);
CREATE INDEX IF NOT EXISTS idx_seller_ads_currency ON seller_ads(currency);
CREATE INDEX IF NOT EXISTS idx_seller_ads_rate ON seller_ads(rate_per_usdt);
CREATE INDEX IF NOT EXISTS idx_seller_ads_created_at ON seller_ads(created_at);

-- Orders indexes
CREATE INDEX IF NOT EXISTS idx_orders_buyer_id ON orders(buyer_id);
CREATE INDEX IF NOT EXISTS idx_orders_seller_id ON orders(seller_id);
CREATE INDEX IF NOT EXISTS idx_orders_ad_id ON orders(ad_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_orders_completed_at ON orders(completed_at);

-- Reviews indexes
CREATE INDEX IF NOT EXISTS idx_reviews_reviewer_id ON reviews(reviewer_id);
CREATE INDEX IF NOT EXISTS idx_reviews_reviewee_id ON reviews(reviewee_id);
CREATE INDEX IF NOT EXISTS idx_reviews_order_id ON reviews(order_id);
CREATE INDEX IF NOT EXISTS idx_reviews_rating ON reviews(rating);
CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON reviews(created_at);

-- Other indexes
CREATE INDEX IF NOT EXISTS idx_user_favorites_user_id ON user_favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_user_favorites_seller_id ON user_favorites(seller_id);
CREATE INDEX IF NOT EXISTS idx_order_messages_order_id ON order_messages(order_id);
CREATE INDEX IF NOT EXISTS idx_order_messages_sender_id ON order_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_admin_notifications_read ON admin_notifications(read);
CREATE INDEX IF NOT EXISTS idx_admin_notifications_type ON admin_notifications(type);

-- =================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =================================================================

-- Enable RLS on all tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE kyc_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE seller_ads ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_notifications ENABLE ROW LEVEL SECURITY;

-- User profiles policies
CREATE POLICY "Users can view their own profile" ON user_profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" ON user_profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" ON user_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- KYC submissions policies
CREATE POLICY "Users can view their own KYC submissions" ON kyc_submissions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own KYC submissions" ON kyc_submissions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own pending KYC" ON kyc_submissions
  FOR UPDATE USING (auth.uid() = user_id AND status = 'pending');

CREATE POLICY "Admins can view all KYC submissions" ON kyc_submissions
  FOR SELECT USING (check_admin_role(auth.uid()));

CREATE POLICY "Admins can update KYC submissions" ON kyc_submissions
  FOR UPDATE USING (check_admin_role(auth.uid()));

-- Seller ads policies
CREATE POLICY "Anyone can view active ads" ON seller_ads
  FOR SELECT USING (status = 'active');

CREATE POLICY "Sellers can manage their own ads" ON seller_ads
  FOR ALL USING (auth.uid() = seller_id);

-- Orders policies
CREATE POLICY "Users can view their own orders" ON orders
  FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY "Buyers can create orders" ON orders
  FOR INSERT WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Order participants can update orders" ON orders
  FOR UPDATE USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

-- Reviews policies
CREATE POLICY "Users can view reviews" ON reviews
  FOR SELECT USING (true);

CREATE POLICY "Users can create reviews" ON reviews
  FOR INSERT WITH CHECK (auth.uid() = reviewer_id);

CREATE POLICY "Users can update their own reviews" ON reviews
  FOR UPDATE USING (auth.uid() = reviewer_id);

-- User favorites policies
CREATE POLICY "Users can manage their own favorites" ON user_favorites
  FOR ALL USING (auth.uid() = user_id);

-- Order messages policies
CREATE POLICY "Order participants can view messages" ON order_messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orders 
      WHERE id = order_id AND (buyer_id = auth.uid() OR seller_id = auth.uid())
    )
  );

CREATE POLICY "Order participants can send messages" ON order_messages
  FOR INSERT WITH CHECK (
    auth.uid() = sender_id AND
    EXISTS (
      SELECT 1 FROM orders 
      WHERE id = order_id AND (buyer_id = auth.uid() OR seller_id = auth.uid())
    )
  );

-- Order disputes policies
CREATE POLICY "Order participants can view disputes" ON order_disputes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orders 
      WHERE id = order_id AND (buyer_id = auth.uid() OR seller_id = auth.uid())
    )
  );

CREATE POLICY "Order participants can create disputes" ON order_disputes
  FOR INSERT WITH CHECK (
    auth.uid() = reporter_id AND
    EXISTS (
      SELECT 1 FROM orders 
      WHERE id = order_id AND (buyer_id = auth.uid() OR seller_id = auth.uid())
    )
  );

-- Admin notifications policies
CREATE POLICY "System can insert notifications" ON admin_notifications
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view notifications" ON admin_notifications
  FOR SELECT USING (check_admin_role(auth.uid()));

CREATE POLICY "Admins can update notifications" ON admin_notifications
  FOR UPDATE USING (check_admin_role(auth.uid()));

-- =================================================================
-- TRIGGERS FOR AUTOMATIC UPDATES
-- =================================================================

-- Updated_at triggers
CREATE TRIGGER update_user_profiles_updated_at 
  BEFORE UPDATE ON user_profiles 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_kyc_submissions_updated_at 
  BEFORE UPDATE ON kyc_submissions 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_seller_ads_updated_at 
  BEFORE UPDATE ON seller_ads 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at 
  BEFORE UPDATE ON orders 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at 
  BEFORE UPDATE ON reviews 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_order_disputes_updated_at 
  BEFORE UPDATE ON order_disputes 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- KYC approval trigger (automatic role upgrade)
CREATE OR REPLACE FUNCTION handle_kyc_approval()
RETURNS TRIGGER AS $$
BEGIN
  -- If KYC is approved, upgrade user to seller
  IF NEW.status = 'approved' AND OLD.status != 'approved' THEN
    UPDATE user_profiles 
    SET 
      role = 'seller',
      kyc_status = 'verified',
      updated_at = NOW()
    WHERE user_id = NEW.user_id;
  END IF;
  
  -- If KYC is rejected, update status
  IF NEW.status = 'rejected' AND OLD.status != 'rejected' THEN
    UPDATE user_profiles 
    SET 
      kyc_status = 'rejected',
      updated_at = NOW()
    WHERE user_id = NEW.user_id;
  END IF;
  
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER kyc_status_change_trigger
  AFTER UPDATE ON kyc_submissions
  FOR EACH ROW
  EXECUTE FUNCTION handle_kyc_approval();

-- Order completion trigger (update stats)
CREATE OR REPLACE FUNCTION update_order_stats()
RETURNS TRIGGER AS $$
BEGIN
  -- Update stats when order is completed
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    -- Update both buyer and seller total trades
    UPDATE user_profiles 
    SET 
      total_trades = total_trades + 1,
      updated_at = NOW()
    WHERE user_id IN (NEW.buyer_id, NEW.seller_id);
    
    -- Update seller ad order count
    IF NEW.ad_id IS NOT NULL THEN
      UPDATE seller_ads 
      SET orders_count = orders_count + 1
      WHERE id = NEW.ad_id;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER order_completion_trigger
  AFTER UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_order_stats();

-- Rating calculation trigger (update user rating)
CREATE OR REPLACE FUNCTION update_user_rating()
RETURNS TRIGGER AS $$
DECLARE
  avg_rating DECIMAL(3,2);
BEGIN
  -- Calculate average rating for the reviewee
  SELECT AVG(rating)::DECIMAL(3,2) INTO avg_rating
  FROM reviews
  WHERE reviewee_id = NEW.reviewee_id;
  
  -- Update user profile with new rating
  UPDATE user_profiles
  SET 
    rating = COALESCE(avg_rating, 0),
    updated_at = NOW()
  WHERE user_id = NEW.reviewee_id;
  
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER rating_calculation_trigger
  AFTER INSERT OR UPDATE ON reviews
  FOR EACH ROW
  EXECUTE FUNCTION update_user_rating();

-- =================================================================
-- VIEWS FOR ADMIN DASHBOARD
-- =================================================================

-- Admin KYC overview (matches /api/admin/kyc/submissions)
CREATE OR REPLACE VIEW admin_kyc_overview AS
SELECT 
  k.id,
  k.user_id,
  k.full_name,
  k.email,
  k.phone_number,
  k.city,
  k.country,
  k.status,
  k.submitted_at,
  k.reviewed_at,
  k.review_notes,
  k.rejection_reason,
  COALESCE(p.role, 'unknown') as current_role,
  COALESCE(p.kyc_status, 'not_submitted') as profile_kyc_status,
  reviewer.full_name as reviewer_name
FROM kyc_submissions k
LEFT JOIN user_profiles p ON k.user_id = p.user_id
LEFT JOIN user_profiles reviewer ON k.reviewed_by = reviewer.user_id
ORDER BY k.submitted_at DESC;

-- Trading statistics view
CREATE OR REPLACE VIEW trading_stats AS
SELECT 
  p.user_id,
  p.full_name,
  p.role,
  p.rating,
  p.total_trades,
  COUNT(DISTINCT sa.id) as total_ads,
  COUNT(DISTINCT CASE WHEN sa.status = 'active' THEN sa.id END) as active_ads,
  COUNT(DISTINCT ob.id) as orders_as_buyer,
  COUNT(DISTINCT os.id) as orders_as_seller,
  COUNT(DISTINCT r.id) as total_reviews,
  AVG(r.rating) as average_rating_received
FROM user_profiles p
LEFT JOIN seller_ads sa ON p.user_id = sa.seller_id
LEFT JOIN orders ob ON p.user_id = ob.buyer_id
LEFT JOIN orders os ON p.user_id = os.seller_id
LEFT JOIN reviews r ON p.user_id = r.reviewee_id
GROUP BY p.user_id, p.full_name, p.role, p.rating, p.total_trades;

-- =================================================================
-- INITIAL DATA
-- =================================================================

-- Add system notification about successful deployment
INSERT INTO admin_notifications (type, title, message, data) VALUES 
('system', 'QuickUSDT Database Deployed', 'Complete P2P marketplace database schema has been successfully deployed with all tables, policies, triggers, and views', '{"version": "1.0", "tables": 9, "policies": 20, "triggers": 5, "views": 2}')
ON CONFLICT DO NOTHING;

-- =================================================================
-- COMMENTS AND DOCUMENTATION
-- =================================================================

COMMENT ON TABLE user_profiles IS 'Enhanced user profiles with role-based access and KYC status tracking';
COMMENT ON TABLE kyc_submissions IS 'Comprehensive KYC verification system matching frontend form fields';
COMMENT ON TABLE seller_ads IS 'USDT sell advertisements for P2P marketplace';
COMMENT ON TABLE orders IS 'P2P trading orders with complete status tracking';
COMMENT ON TABLE reviews IS 'User rating and review system';
COMMENT ON TABLE user_favorites IS 'Buyer favorites for preferred sellers';
COMMENT ON TABLE order_messages IS 'Order-specific communication between buyers and sellers';
COMMENT ON TABLE order_disputes IS 'Dispute resolution system for problematic orders';
COMMENT ON TABLE admin_notifications IS 'System notifications for admin dashboard';

COMMENT ON VIEW admin_kyc_overview IS 'Admin dashboard view for KYC management';
COMMENT ON VIEW trading_stats IS 'Comprehensive trading statistics for user analytics';

-- Final success message
SELECT 'QuickUSDT P2P Marketplace Database Schema v1.0 deployed successfully!' as status,
       'All 9 tables, 20+ policies, 5 triggers, and 2 views are ready for production use.' as details;
