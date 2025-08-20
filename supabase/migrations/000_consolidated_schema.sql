-- Consolidated Supabase Migration for Quick USDT
-- Generated: 2025-08-20
-- This script combines and reconciles all previous migration files into a single, authoritative schema.

-- Ensure required extensions are enabled
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- Table: user_profiles
-- This table stores public-facing user data and trading-specific information.
-- It is linked to the auth.users table.
CREATE TABLE IF NOT EXISTS public.user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    first_name TEXT,
    last_name TEXT,
    full_name TEXT,
    avatar_url TEXT,
    phone TEXT,
    country TEXT,
    bio TEXT,
    verified BOOLEAN DEFAULT FALSE,
    total_trades INTEGER DEFAULT 0,
    successful_trades INTEGER DEFAULT 0,
    rating DECIMAL(3, 2) DEFAULT 5.00 CHECK (rating >= 1.00 AND rating <= 5.00),
    preferred_payment_methods TEXT[] DEFAULT '{}',
    trading_since TIMESTAMPTZ DEFAULT NOW(),
    is_premium BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ NULL,

    CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT valid_trades CHECK (successful_trades <= total_trades)
);

COMMENT ON TABLE public.user_profiles IS 'Stores public user profiles and trading-related data.';

-- Table: payment_methods
-- Stores user-specific payment methods for trades.
CREATE TABLE IF NOT EXISTS public.payment_methods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    method_name TEXT NOT NULL,
    details JSONB DEFAULT '{}'::jsonb,
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.payment_methods IS 'Stores payment methods available to users for transactions.';

-- Table: ads
-- Contains buy and sell advertisements for USDT.
CREATE TABLE IF NOT EXISTS public.ads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    title TEXT,
    description TEXT,
    type TEXT NOT NULL CHECK (type IN ('buy', 'sell')),
    price NUMERIC(18, 8) NOT NULL,
    amount NUMERIC(18, 8) NOT NULL,
    payment_method_id UUID REFERENCES public.payment_methods(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    is_sponsored BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.ads IS 'Lists buy and sell advertisements for P2P trading.';

-- Table: trades
-- Records the transactions between buyers and sellers.
CREATE TABLE IF NOT EXISTS public.trades (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    buyer_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    seller_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    ad_id UUID NOT NULL REFERENCES public.ads(id) ON DELETE CASCADE,
    amount NUMERIC(18, 8) NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'released', 'cancelled')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.trades IS 'Represents a trade between a buyer and a seller.';

-- Table: reviews
-- Contains ratings and comments for completed trades.
CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reviewer_id UUID REFERENCES public.user_profiles(id),
    reviewee_id UUID REFERENCES public.user_profiles(id),
    trade_id UUID REFERENCES public.trades(id),
    rating INT CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.reviews IS 'User reviews and ratings for completed trades.';

-- Table: messages
-- Stores chat messages related to a specific trade.
CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id UUID REFERENCES public.user_profiles(id),
    receiver_id UUID REFERENCES public.user_profiles(id),
    trade_id UUID REFERENCES public.trades(id),
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.messages IS 'Stores chat messages between participants of a trade.';

-- Indexes for Performance Optimization
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON public.user_profiles(email);
CREATE INDEX IF NOT EXISTS idx_user_profiles_rating ON public.user_profiles(rating DESC);
CREATE INDEX IF NOT EXISTS idx_user_profiles_total_trades ON public.user_profiles(total_trades DESC);
CREATE INDEX IF NOT EXISTS idx_user_profiles_deleted_at ON public.user_profiles(deleted_at) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_user_profiles_search ON public.user_profiles USING gin(to_tsvector('english', coalesce(full_name, '') || ' ' || email));
CREATE INDEX IF NOT EXISTS idx_ads_status_type_created_at ON public.ads (status, type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ads_price ON public.ads (price);
CREATE INDEX IF NOT EXISTS idx_trades_status_buyer_seller_created_at ON public.trades (status, buyer_id, seller_id, created_at DESC);

-- Function and Trigger for updated_at Timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply the trigger to all relevant tables
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trigger_update_user_profiles_updated_at') THEN
        CREATE TRIGGER trigger_update_user_profiles_updated_at BEFORE UPDATE ON public.user_profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trigger_update_ads_updated_at') THEN
        CREATE TRIGGER trigger_update_ads_updated_at BEFORE UPDATE ON public.ads FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trigger_update_trades_updated_at') THEN
        CREATE TRIGGER trigger_update_trades_updated_at BEFORE UPDATE ON public.trades FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
    END IF;
END$$;

-- Function and Trigger for Automatic Profile Creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, full_name, first_name, last_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'first_name',
    NEW.raw_user_meta_data->>'last_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing trigger to avoid conflicts before creating a new one
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Row Level Security (RLS)
-- Enable RLS on all tables
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- user_profiles
DROP POLICY IF EXISTS "Anyone can view user profiles" ON public.user_profiles;
CREATE POLICY "Anyone can view user profiles" ON public.user_profiles FOR SELECT USING (deleted_at IS NULL);
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.user_profiles;
CREATE POLICY "Users can insert their own profile" ON public.user_profiles FOR INSERT WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "Users can update their own profile" ON public.user_profiles;
CREATE POLICY "Users can update their own profile" ON public.user_profiles FOR UPDATE USING (auth.uid() = id);
DROP POLICY IF EXISTS "Users can delete their own profile" ON public.user_profiles;
CREATE POLICY "Users can delete their own profile" ON public.user_profiles FOR DELETE USING (auth.uid() = id);

-- payment_methods
DROP POLICY IF EXISTS "pm_select_owner" ON public.payment_methods;
CREATE POLICY "pm_select_owner" ON public.payment_methods FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "pm_insert_owner" ON public.payment_methods;
CREATE POLICY "pm_insert_owner" ON public.payment_methods FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "pm_update_owner" ON public.payment_methods;
CREATE POLICY "pm_update_owner" ON public.payment_methods FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "pm_delete_owner" ON public.payment_methods;
CREATE POLICY "pm_delete_owner" ON public.payment_methods FOR DELETE USING (auth.uid() = user_id);

-- ads
DROP POLICY IF EXISTS "ads_select_active" ON public.ads;
CREATE POLICY "ads_select_active" ON public.ads FOR SELECT USING (status = 'active');
DROP POLICY IF EXISTS "ads_insert_seller" ON public.ads;
CREATE POLICY "ads_insert_seller" ON public.ads FOR INSERT WITH CHECK (auth.uid() = seller_id);
DROP POLICY IF EXISTS "ads_update_seller" ON public.ads;
CREATE POLICY "ads_update_seller" ON public.ads FOR UPDATE USING (auth.uid() = seller_id);
DROP POLICY IF EXISTS "ads_delete_seller" ON public.ads;
CREATE POLICY "ads_delete_seller" ON public.ads FOR DELETE USING (auth.uid() = seller_id);

-- trades
DROP POLICY IF EXISTS "trades_select_participant" ON public.trades;
CREATE POLICY "trades_select_participant" ON public.trades FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() = seller_id);
DROP POLICY IF EXISTS "trades_insert_participant" ON public.trades;
CREATE POLICY "trades_insert_participant" ON public.trades FOR INSERT WITH CHECK (auth.uid() = buyer_id OR auth.uid() = seller_id);
DROP POLICY IF EXISTS "trades_update_participant" ON public.trades;
CREATE POLICY "trades_update_participant" ON public.trades FOR UPDATE USING (auth.uid() = buyer_id OR auth.uid() = seller_id) WITH CHECK (auth.uid() = buyer_id OR auth.uid() = seller_id);

-- reviews
DROP POLICY IF EXISTS "reviews_select_public" ON public.reviews;
CREATE POLICY "reviews_select_public" ON public.reviews FOR SELECT USING (true);
DROP POLICY IF EXISTS "reviews_insert_valid" ON public.reviews;
CREATE POLICY "reviews_insert_valid" ON public.reviews FOR INSERT WITH CHECK (
    auth.uid() = reviewer_id AND
    EXISTS (
        SELECT 1 FROM public.trades t
        WHERE t.id = trade_id AND (t.buyer_id = auth.uid() OR t.seller_id = auth.uid()) AND t.status = 'released'
    )
);

-- messages
DROP POLICY IF EXISTS "messages_select_participant" ON public.messages;
CREATE POLICY "messages_select_participant" ON public.messages FOR SELECT USING (
    auth.uid() = sender_id OR auth.uid() = receiver_id OR
    EXISTS (SELECT 1 FROM public.trades t WHERE t.id = messages.trade_id AND (t.buyer_id = auth.uid() OR t.seller_id = auth.uid()))
);
DROP POLICY IF EXISTS "messages_insert_participant" ON public.messages;
CREATE POLICY "messages_insert_participant" ON public.messages FOR INSERT WITH CHECK (
    auth.uid() = sender_id AND
    EXISTS (
        SELECT 1 FROM public.trades t
        WHERE t.id = trade_id AND (t.buyer_id = auth.uid() OR t.seller_id = auth.uid())
    )
);

-- Additional Helper Functions
CREATE OR REPLACE FUNCTION get_user_success_rate(user_id UUID)
RETURNS DECIMAL AS $$
DECLARE
    total INTEGER;
    successful INTEGER;
BEGIN
    SELECT total_trades, successful_trades INTO total, successful
    FROM public.user_profiles WHERE id = user_id;
    IF total IS NULL OR total = 0 THEN RETURN 0; END IF;
    RETURN ROUND((successful::DECIMAL / total::DECIMAL) * 100, 2);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_user_experience_years(user_id UUID)
RETURNS INTEGER AS $$
DECLARE
    join_date TIMESTAMPTZ;
BEGIN
    SELECT trading_since INTO join_date
    FROM public.user_profiles WHERE id = user_id;
    IF join_date IS NULL THEN RETURN 0; END IF;
    RETURN EXTRACT(YEAR FROM AGE(NOW(), join_date))::INTEGER;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Public View for User Profiles
CREATE OR REPLACE VIEW public_user_profiles AS
SELECT
    id,
    full_name,
    avatar_url,
    country,
    bio,
    verified,
    total_trades,
    successful_trades,
    rating,
    trading_since,
    is_premium,
    created_at,
    get_user_success_rate(id) AS success_rate,
    get_user_experience_years(id) AS experience_years
FROM public.user_profiles
WHERE deleted_at IS NULL;

-- Grant Permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public_user_profiles TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_success_rate(UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_experience_years(UUID) TO anon, authenticated;

-- Grant table-level permissions for authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.payment_methods TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.ads TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.trades TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.reviews TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.messages TO authenticated;

-- Grant usage on sequences if any (Supabase handles this for UUIDs)
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- End of consolidated migration script
