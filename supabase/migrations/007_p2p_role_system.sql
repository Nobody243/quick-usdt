-- P2P Platform Role System Migration
-- Adds support for Buyer (default) → Seller (after KYC) role progression

-- Add role and KYC fields to user_profiles
ALTER TABLE public.user_profiles 
ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'buyer' CHECK (role IN ('buyer', 'seller')),
ADD COLUMN IF NOT EXISTS kyc_verified BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS kyc_submitted_at TIMESTAMPTZ NULL,
ADD COLUMN IF NOT EXISTS kyc_verified_at TIMESTAMPTZ NULL,
ADD COLUMN IF NOT EXISTS kyc_documents JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS total_reviews INTEGER DEFAULT 0;

-- Update existing users to be buyers by default
UPDATE public.user_profiles 
SET role = 'buyer', kyc_verified = FALSE 
WHERE role IS NULL;

-- Add index for performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_role_kyc ON public.user_profiles(role, kyc_verified);

-- Simplify reviews table for P2P platform
ALTER TABLE public.reviews 
ADD COLUMN IF NOT EXISTS review_type TEXT DEFAULT 'seller' CHECK (review_type IN ('seller')),
DROP COLUMN IF EXISTS ad_id;

-- Only buyers can review sellers in this P2P model
-- When a buyer reviews a seller, it's always review_type = 'seller'

-- Update RLS policies for role-based access

-- Only verified sellers can create ads
DROP POLICY IF EXISTS "ads_insert_seller" ON public.ads;
CREATE POLICY "ads_insert_seller" ON public.ads FOR INSERT WITH CHECK (
    auth.uid() = seller_id AND 
    EXISTS (
        SELECT 1 FROM public.user_profiles 
        WHERE id = auth.uid() AND role = 'seller' AND kyc_verified = TRUE
    )
);

-- Update ads policy to only show ads from verified sellers
DROP POLICY IF EXISTS "ads_select_active" ON public.ads;
CREATE POLICY "ads_select_active" ON public.ads FOR SELECT USING (
    status = 'active' AND 
    EXISTS (
        SELECT 1 FROM public.user_profiles 
        WHERE id = seller_id AND role = 'seller' AND kyc_verified = TRUE
    )
);

-- Simplify reviews policy - buyers can review sellers without trade requirement
DROP POLICY IF EXISTS "reviews_insert_valid" ON public.reviews;
CREATE POLICY "reviews_insert_valid" ON public.reviews FOR INSERT WITH CHECK (
    auth.uid() = reviewer_id AND
    auth.uid() != reviewee_id AND
    EXISTS (
        SELECT 1 FROM public.user_profiles 
        WHERE id = reviewee_id AND role = 'seller' AND kyc_verified = TRUE
    ) AND
    EXISTS (
        SELECT 1 FROM public.user_profiles 
        WHERE id = auth.uid() AND role = 'buyer'
    )
);

-- Function to upgrade user from buyer to seller after KYC
CREATE OR REPLACE FUNCTION upgrade_to_seller(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    -- Check if user exists and is currently a buyer with verified KYC
    IF EXISTS (
        SELECT 1 FROM public.user_profiles 
        WHERE id = user_id AND role = 'buyer' AND kyc_verified = TRUE
    ) THEN
        UPDATE public.user_profiles 
        SET role = 'seller', kyc_verified_at = NOW()
        WHERE id = user_id;
        RETURN TRUE;
    END IF;
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to verify KYC and set verified status
CREATE OR REPLACE FUNCTION verify_kyc(user_id UUID, admin_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    -- In a real app, you'd check if admin_id has admin privileges
    UPDATE public.user_profiles 
    SET kyc_verified = TRUE, kyc_verified_at = NOW()
    WHERE id = user_id AND kyc_submitted_at IS NOT NULL;
    
    IF FOUND THEN
        RETURN TRUE;
    END IF;
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a view for marketplace ads (only from verified sellers)
CREATE OR REPLACE VIEW marketplace_ads AS
SELECT 
    a.*,
    up.full_name as seller_name,
    up.avatar_url as seller_avatar,
    up.rating as seller_rating,
    up.total_trades as seller_total_trades,
    up.total_reviews as seller_total_reviews,
    up.trading_since as seller_trading_since
FROM public.ads a
JOIN public.user_profiles up ON a.seller_id = up.id
WHERE a.status = 'active' 
  AND up.role = 'seller' 
  AND up.kyc_verified = TRUE
  AND up.deleted_at IS NULL
ORDER BY a.created_at DESC;

-- Grant permissions
GRANT SELECT ON marketplace_ads TO anon, authenticated;
GRANT EXECUTE ON FUNCTION upgrade_to_seller(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION verify_kyc(UUID, UUID) TO authenticated;

COMMENT ON COLUMN public.user_profiles.role IS 'User role: buyer (default) or seller (after KYC verification)';
COMMENT ON COLUMN public.user_profiles.kyc_verified IS 'Whether user has completed KYC verification to become a seller';
COMMENT ON FUNCTION upgrade_to_seller(UUID) IS 'Upgrades a KYC-verified buyer to seller status';
COMMENT ON VIEW marketplace_ads IS 'Public marketplace view showing only ads from verified sellers';
