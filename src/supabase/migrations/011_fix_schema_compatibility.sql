-- =================================================================
-- SCHEMA COMPATIBILITY FIX FOR QUICKUSDT P2P MARKETPLACE
-- =================================================================
-- This migration ensures compatibility with existing schema and fixes any column issues

-- First, check if user_profiles table exists and has the correct structure
DO $$
BEGIN
    -- Add missing columns to user_profiles if they don't exist
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'user_profiles' AND column_name = 'user_id'
    ) THEN
        -- If user_profiles doesn't have user_id, add it
        ALTER TABLE user_profiles ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
        
        -- Create unique constraint if it doesn't exist
        ALTER TABLE user_profiles ADD CONSTRAINT user_profiles_user_id_unique UNIQUE (user_id);
    END IF;

    -- Ensure email column exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'user_profiles' AND column_name = 'email'
    ) THEN
        ALTER TABLE user_profiles ADD COLUMN email TEXT;
    END IF;

    -- Ensure full_name column exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'user_profiles' AND column_name = 'full_name'
    ) THEN
        ALTER TABLE user_profiles ADD COLUMN full_name TEXT;
    END IF;

    -- Ensure phone column exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'user_profiles' AND column_name = 'phone'
    ) THEN
        ALTER TABLE user_profiles ADD COLUMN phone TEXT;
    END IF;

    -- Ensure bio column exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'user_profiles' AND column_name = 'bio'
    ) THEN
        ALTER TABLE user_profiles ADD COLUMN bio TEXT;
    END IF;

    -- Ensure role column exists with proper check constraint
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'user_profiles' AND column_name = 'role'
    ) THEN
        ALTER TABLE user_profiles ADD COLUMN role TEXT DEFAULT 'buyer' CHECK (role IN ('buyer', 'seller', 'admin'));
    END IF;

    -- Ensure kyc_status column exists with proper check constraint
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'user_profiles' AND column_name = 'kyc_status'
    ) THEN
        ALTER TABLE user_profiles ADD COLUMN kyc_status TEXT DEFAULT 'not_submitted' CHECK (kyc_status IN ('not_submitted', 'pending', 'verified', 'rejected'));
    END IF;

    -- Ensure rating column exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'user_profiles' AND column_name = 'rating'
    ) THEN
        ALTER TABLE user_profiles ADD COLUMN rating DECIMAL(3,2) DEFAULT 0.0 CHECK (rating >= 0.0 AND rating <= 5.0);
    END IF;

    -- Ensure total_trades column exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'user_profiles' AND column_name = 'total_trades'
    ) THEN
        ALTER TABLE user_profiles ADD COLUMN total_trades INTEGER DEFAULT 0 CHECK (total_trades >= 0);
    END IF;

    -- Ensure preferred_currency column exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'user_profiles' AND column_name = 'preferred_currency'
    ) THEN
        ALTER TABLE user_profiles ADD COLUMN preferred_currency TEXT DEFAULT 'USD';
    END IF;

    -- Ensure trading_preferences column exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'user_profiles' AND column_name = 'trading_preferences'
    ) THEN
        ALTER TABLE user_profiles ADD COLUMN trading_preferences JSONB DEFAULT '{}';
    END IF;

    -- Ensure notification_settings column exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'user_profiles' AND column_name = 'notification_settings'
    ) THEN
        ALTER TABLE user_profiles ADD COLUMN notification_settings JSONB DEFAULT '{"email": true, "push": true, "sms": false}';
    END IF;

    -- Ensure kyc_documents column exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'user_profiles' AND column_name = 'kyc_documents'
    ) THEN
        ALTER TABLE user_profiles ADD COLUMN kyc_documents JSONB DEFAULT '{}';
    END IF;

    -- Ensure created_at column exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'user_profiles' AND column_name = 'created_at'
    ) THEN
        ALTER TABLE user_profiles ADD COLUMN created_at TIMESTAMPTZ DEFAULT NOW();
    END IF;

    -- Ensure updated_at column exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'user_profiles' AND column_name = 'updated_at'
    ) THEN
        ALTER TABLE user_profiles ADD COLUMN updated_at TIMESTAMPTZ DEFAULT NOW();
    END IF;
END $$;

-- Drop the problematic policies if they exist and recreate them correctly
DO $$
BEGIN
    -- Drop existing policies that might be causing issues
    DROP POLICY IF EXISTS "Admins can view all KYC submissions" ON kyc_submissions;
    DROP POLICY IF EXISTS "Admins can update KYC submissions" ON kyc_submissions;
    DROP POLICY IF EXISTS "Admins can view all notifications" ON admin_notifications;
    DROP POLICY IF EXISTS "Admins can update notifications" ON admin_notifications;
END $$;

-- Recreate the admin policies with proper table references
CREATE POLICY "Admins can view all KYC submissions" ON kyc_submissions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_profiles.user_id = auth.uid() AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update KYC submissions" ON kyc_submissions
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_profiles.user_id = auth.uid() AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can view all notifications" ON admin_notifications
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_profiles.user_id = auth.uid() AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update notifications" ON admin_notifications
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_profiles.user_id = auth.uid() AND user_profiles.role = 'admin'
    )
  );

-- Create missing indexes if they don't exist
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_role ON user_profiles(role);
CREATE INDEX IF NOT EXISTS idx_user_profiles_kyc_status ON user_profiles(kyc_status);

-- Ensure RLS is enabled on user_profiles
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Create or replace user_profiles policies
DROP POLICY IF EXISTS "Users can view their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON user_profiles;

CREATE POLICY "Users can view their own profile" ON user_profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" ON user_profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" ON user_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Ensure the updated_at trigger exists for user_profiles
DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON user_profiles;
CREATE TRIGGER update_user_profiles_updated_at 
  BEFORE UPDATE ON user_profiles 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Update the admin view to use fully qualified table names
DROP VIEW IF EXISTS admin_kyc_overview;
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
  u.created_at as user_registered_at,
  p.role as current_role,
  p.kyc_status as profile_kyc_status,
  reviewer.full_name as reviewer_name
FROM kyc_submissions k
LEFT JOIN auth.users u ON k.user_id = u.id
LEFT JOIN user_profiles p ON k.user_id = p.user_id
LEFT JOIN user_profiles reviewer ON k.reviewed_by = reviewer.user_id
ORDER BY k.submitted_at DESC;

-- Update the trading stats view with proper table aliases
DROP VIEW IF EXISTS trading_stats;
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

-- Add success notification
INSERT INTO admin_notifications (type, title, message, data) VALUES 
('system', 'Schema Compatibility Fixed', 'Database schema has been updated to ensure compatibility with all existing tables and APIs', '{"version": "3.1", "fix": "compatibility_update"}')
ON CONFLICT DO NOTHING;

-- Final verification
DO $$
BEGIN
  RAISE NOTICE 'Schema compatibility fix completed successfully!';
  RAISE NOTICE 'All column references and policies have been corrected.';
END $$;
