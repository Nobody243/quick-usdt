-- =================================================================
-- SIMPLE SCHEMA FIX FOR QUICKUSDT P2P MARKETPLACE
-- =================================================================
-- This migration fixes the specific column reference issues

-- Ensure the user_profiles table has all required columns for the RLS policies
DO $$
BEGIN
    -- Check if user_profiles table exists at all
    IF NOT EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'user_profiles') THEN
        -- Create the user_profiles table if it doesn't exist
        CREATE TABLE user_profiles (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
            email TEXT,
            full_name TEXT,
            phone TEXT,
            bio TEXT,
            role TEXT NOT NULL DEFAULT 'buyer' CHECK (role IN ('buyer', 'seller', 'admin')),
            kyc_status TEXT NOT NULL DEFAULT 'not_submitted' CHECK (kyc_status IN ('not_submitted', 'pending', 'verified', 'rejected')),
            rating DECIMAL(3,2) DEFAULT 0.0 CHECK (rating >= 0.0 AND rating <= 5.0),
            total_trades INTEGER DEFAULT 0 CHECK (total_trades >= 0),
            preferred_currency TEXT DEFAULT 'USD',
            trading_preferences JSONB DEFAULT '{}',
            notification_settings JSONB DEFAULT '{"email": true, "push": true, "sms": false}',
            kyc_documents JSONB DEFAULT '{}',
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        
        -- Enable RLS
        ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
        
        -- Create basic policies
        CREATE POLICY "Users can view their own profile" ON user_profiles
            FOR SELECT USING (auth.uid() = user_id);
            
        CREATE POLICY "Users can update their own profile" ON user_profiles
            FOR UPDATE USING (auth.uid() = user_id);
            
        CREATE POLICY "Users can insert their own profile" ON user_profiles
            FOR INSERT WITH CHECK (auth.uid() = user_id);
            
        -- Create indexes
        CREATE INDEX idx_user_profiles_user_id ON user_profiles(user_id);
        CREATE INDEX idx_user_profiles_role ON user_profiles(role);
        CREATE INDEX idx_user_profiles_kyc_status ON user_profiles(kyc_status);
        
        RAISE NOTICE 'Created user_profiles table from scratch';
    ELSE
        RAISE NOTICE 'user_profiles table already exists';
    END IF;
END $$;

-- Drop and recreate problematic policies with explicit table references
DROP POLICY IF EXISTS "Admins can view all KYC submissions" ON kyc_submissions;
DROP POLICY IF EXISTS "Admins can update KYC submissions" ON kyc_submissions;

-- Recreate with explicit table qualifiers
CREATE POLICY "Admins can view all KYC submissions" ON kyc_submissions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles 
            WHERE public.user_profiles.user_id = auth.uid() 
            AND public.user_profiles.role = 'admin'
        )
    );

CREATE POLICY "Admins can update KYC submissions" ON kyc_submissions
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles 
            WHERE public.user_profiles.user_id = auth.uid() 
            AND public.user_profiles.role = 'admin'
        )
    );

-- Fix admin notifications policies too
DROP POLICY IF EXISTS "Admins can view all notifications" ON admin_notifications;
DROP POLICY IF EXISTS "Admins can update notifications" ON admin_notifications;

CREATE POLICY "Admins can view all notifications" ON admin_notifications
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles 
            WHERE public.user_profiles.user_id = auth.uid() 
            AND public.user_profiles.role = 'admin'
        )
    );

CREATE POLICY "Admins can update notifications" ON admin_notifications
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles 
            WHERE public.user_profiles.user_id = auth.uid() 
            AND public.user_profiles.role = 'admin'
        )
    );

-- Ensure all tables that were referenced in the schema exist
-- Create them only if they don't exist to avoid conflicts

CREATE TABLE IF NOT EXISTS kyc_submissions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    cnic_number TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    date_of_birth DATE,
    occupation TEXT,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT,
    country TEXT NOT NULL,
    postal_code TEXT,
    working_hours TEXT,
    preferred_meeting_locations TEXT,
    additional_info TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'under_review')),
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ,
    reviewed_by UUID REFERENCES auth.users(id),
    review_notes TEXT,
    rejection_reason TEXT,
    document_urls JSONB DEFAULT '{}',
    documents_metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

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

-- Enable RLS on tables if not already enabled
ALTER TABLE kyc_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_notifications ENABLE ROW LEVEL SECURITY;

-- Add indexes if they don't exist
CREATE INDEX IF NOT EXISTS idx_kyc_submissions_user_id ON kyc_submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_kyc_submissions_status ON kyc_submissions(status);
CREATE INDEX IF NOT EXISTS idx_admin_notifications_read ON admin_notifications(read);

RAISE NOTICE 'Schema compatibility fix completed successfully!';
