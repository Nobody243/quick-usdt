-- Single merged Supabase migration: create core tables and RLS policies
-- Created: 2025-08-15

-- Ensure pgcrypto is available for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1) Users table: linked to auth.users
CREATE TABLE IF NOT EXISTS public.users (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email text,
    username text,
    full_name text,
    avatar_url text,
    location text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 2) Payment methods
CREATE TABLE IF NOT EXISTS public.payment_methods (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    method_name text NOT NULL,
    details jsonb DEFAULT '{}'::jsonb,
    verified boolean DEFAULT false,
    created_at timestamptz DEFAULT now()
);

-- 3) Ads
CREATE TABLE IF NOT EXISTS public.ads (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    title text,
    description text,
    type text NOT NULL CHECK (type IN ('buy','sell')),
    price numeric(18,8) NOT NULL,
    amount numeric(18,8) NOT NULL,
    payment_method_id uuid REFERENCES public.payment_methods(id) ON DELETE SET NULL,
    status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive')),
    is_sponsored boolean DEFAULT false,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 4) Trades
CREATE TABLE IF NOT EXISTS public.trades (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    buyer_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    seller_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    ad_id uuid NOT NULL REFERENCES public.ads(id) ON DELETE CASCADE,
    amount numeric(18,8) NOT NULL,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','released','cancelled')),
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 5) KYC submissions
CREATE TABLE IF NOT EXISTS public.kyc_submissions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
    document_url text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 6) Reviews
CREATE TABLE IF NOT EXISTS public.reviews (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    reviewer_id uuid REFERENCES public.users(id),
    reviewee_id uuid REFERENCES public.users(id),
    trade_id uuid REFERENCES public.trades(id),
    rating int CHECK (rating >= 1 AND rating <= 5),
    comment text,
    created_at timestamptz DEFAULT now()
);

-- 7) Messages
CREATE TABLE IF NOT EXISTS public.messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id uuid REFERENCES public.users(id),
    receiver_id uuid REFERENCES public.users(id),
    trade_id uuid REFERENCES public.trades(id),
    content text NOT NULL,
    created_at timestamptz DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_ads_status_type_created_at ON public.ads (status, type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ads_price ON public.ads (price);
CREATE INDEX IF NOT EXISTS idx_trades_status_buyer_seller_created_at ON public.trades (status, buyer_id, seller_id, created_at DESC);

-- Enable RLS where appropriate
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kyc_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Policies: Users
CREATE POLICY IF NOT EXISTS users_select_public ON public.users
    FOR SELECT USING (true);

CREATE POLICY IF NOT EXISTS users_update_self ON public.users
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY IF NOT EXISTS users_insert_self ON public.users
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Policies: Payment Methods (owners only)
CREATE POLICY IF NOT EXISTS pm_select_owner ON public.payment_methods
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS pm_insert_owner ON public.payment_methods
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS pm_update_owner ON public.payment_methods
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS pm_delete_owner ON public.payment_methods
    FOR DELETE USING (auth.uid() = user_id);

-- Policies: Ads
-- Public can view active ads
CREATE POLICY IF NOT EXISTS ads_select_active ON public.ads
    FOR SELECT USING (status = 'active');

-- Seller can create/update/delete their ads
CREATE POLICY IF NOT EXISTS ads_insert_seller ON public.ads
    FOR INSERT WITH CHECK (auth.uid() = seller_id);

CREATE POLICY IF NOT EXISTS ads_update_seller ON public.ads
    FOR UPDATE USING (auth.uid() = seller_id);

CREATE POLICY IF NOT EXISTS ads_delete_seller ON public.ads
    FOR DELETE USING (auth.uid() = seller_id);

-- Policies: Trades
CREATE POLICY IF NOT EXISTS trades_select_participant ON public.trades
    FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY IF NOT EXISTS trades_insert_participant ON public.trades
    FOR INSERT WITH CHECK (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY IF NOT EXISTS trades_update_participant ON public.trades
    FOR UPDATE USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

-- Policies: KYC submissions
CREATE POLICY IF NOT EXISTS kyc_select_owner ON public.kyc_submissions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS kyc_insert_owner ON public.kyc_submissions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Admin update policy for KYC approval/reject. Replace with your role/claim if different.
CREATE POLICY IF NOT EXISTS kyc_update_admin ON public.kyc_submissions
    FOR UPDATE USING (auth.role() = 'admin');

-- Policies: Reviews
CREATE POLICY IF NOT EXISTS reviews_select_public ON public.reviews
    FOR SELECT USING (true);

CREATE POLICY IF NOT EXISTS reviews_insert_valid ON public.reviews
    FOR INSERT WITH CHECK (
        auth.uid() = reviewer_id
        AND EXISTS (
            SELECT 1 FROM public.trades t WHERE t.id = trade_id AND (t.buyer_id = auth.uid() OR t.seller_id = auth.uid()) AND t.status = 'released'
        )
    );

-- Policies: Messages (participants only)
CREATE POLICY IF NOT EXISTS messages_select_participant ON public.messages
    FOR SELECT USING (
        auth.uid() = sender_id OR auth.uid() = receiver_id OR
        EXISTS (SELECT 1 FROM public.trades t WHERE t.id = trade_id AND (t.buyer_id = auth.uid() OR t.seller_id = auth.uid()))
    );

CREATE POLICY IF NOT EXISTS messages_insert_participant ON public.messages
    FOR INSERT WITH CHECK (
        auth.uid() = sender_id AND
        EXISTS (SELECT 1 FROM public.trades t WHERE t.id = trade_id AND (t.buyer_id = auth.uid() OR t.seller_id = auth.uid()))
    );

-- Trigger helper to update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trigger_update_users_updated_at') THEN
        CREATE TRIGGER trigger_update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trigger_update_ads_updated_at') THEN
        CREATE TRIGGER trigger_update_ads_updated_at BEFORE UPDATE ON public.ads FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trigger_update_trades_updated_at') THEN
        CREATE TRIGGER trigger_update_trades_updated_at BEFORE UPDATE ON public.trades FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trigger_update_kyc_updated_at') THEN
        CREATE TRIGGER trigger_update_kyc_updated_at BEFORE UPDATE ON public.kyc_submissions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
    END IF;
END$$;

-- End of migration
