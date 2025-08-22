-- Comprehensive KYC System Migration
-- This migration adds comprehensive KYC tables and updates existing structures

-- Create KYC submissions table for detailed tracking
CREATE TABLE IF NOT EXISTS kyc_submissions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Personal Information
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
  
  -- Submission Metadata
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'under_review')),
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES auth.users(id),
  review_notes TEXT,
  rejection_reason TEXT,
  
  -- Document URLs (for future use)
  document_urls JSONB DEFAULT '{}',
  
  -- Metadata
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create admin notifications table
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

-- Update user_profiles table to include comprehensive KYC fields
ALTER TABLE user_profiles 
ADD COLUMN IF NOT EXISTS email TEXT,
ADD COLUMN IF NOT EXISTS kyc_status TEXT DEFAULT 'not_submitted' CHECK (kyc_status IN ('not_submitted', 'pending', 'verified', 'rejected'));

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_kyc_submissions_user_id ON kyc_submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_kyc_submissions_status ON kyc_submissions(status);
CREATE INDEX IF NOT EXISTS idx_kyc_submissions_submitted_at ON kyc_submissions(submitted_at);
CREATE INDEX IF NOT EXISTS idx_admin_notifications_read ON admin_notifications(read);
CREATE INDEX IF NOT EXISTS idx_admin_notifications_created_at ON admin_notifications(created_at);
CREATE INDEX IF NOT EXISTS idx_user_profiles_kyc_status ON user_profiles(kyc_status);

-- Enable RLS on new tables
ALTER TABLE kyc_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for kyc_submissions
CREATE POLICY "Users can view their own KYC submissions" ON kyc_submissions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own KYC submissions" ON kyc_submissions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own pending KYC submissions" ON kyc_submissions
  FOR UPDATE USING (auth.uid() = user_id AND status = 'pending');

-- RLS Policies for admin_notifications (admin only)
CREATE POLICY "Admin can view all notifications" ON admin_notifications
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "System can insert notifications" ON admin_notifications
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admin can update notifications" ON admin_notifications
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers for updated_at
CREATE TRIGGER update_kyc_submissions_updated_at 
  BEFORE UPDATE ON kyc_submissions 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create function to automatically update user_profiles when KYC is approved
CREATE OR REPLACE FUNCTION handle_kyc_approval()
RETURNS TRIGGER AS $$
BEGIN
  -- If KYC is approved, update user profile
  IF NEW.status = 'approved' AND OLD.status != 'approved' THEN
    UPDATE user_profiles 
    SET 
      role = 'seller',
      kyc_status = 'verified',
      updated_at = NOW()
    WHERE user_id = NEW.user_id;
  END IF;
  
  -- If KYC is rejected, update user profile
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

-- Add trigger for automatic role upgrade
CREATE TRIGGER kyc_status_change_trigger
  AFTER UPDATE ON kyc_submissions
  FOR EACH ROW
  EXECUTE FUNCTION handle_kyc_approval();

-- Create view for admin KYC management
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
  u.created_at as user_registered_at,
  p.role as current_role
FROM kyc_submissions k
LEFT JOIN auth.users u ON k.user_id = u.id
LEFT JOIN user_profiles p ON k.user_id = p.user_id
ORDER BY k.submitted_at DESC;

-- Insert sample admin notification
INSERT INTO admin_notifications (type, title, message, data) VALUES 
('system', 'KYC System Initialized', 'Comprehensive KYC system has been successfully deployed', '{"version": "2.0", "features": ["comprehensive_forms", "admin_review", "automatic_upgrades"]}');

-- Update existing user profiles to have proper KYC status
UPDATE user_profiles 
SET kyc_status = CASE 
  WHEN role = 'seller' THEN 'verified'
  ELSE 'not_submitted'
END
WHERE kyc_status IS NULL;

COMMENT ON TABLE kyc_submissions IS 'Comprehensive KYC submissions with all required fields for P2P trading verification';
COMMENT ON TABLE admin_notifications IS 'System notifications for admin dashboard and monitoring';
COMMENT ON VIEW admin_kyc_overview IS 'Admin view for managing KYC submissions and user verification';
