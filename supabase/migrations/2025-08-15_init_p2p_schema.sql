-- Supabase Migration: Initialize P2P USDT schema
-- Saved: 2025-08-15
-- This file creates users (linked to auth.users), payment_methods, ads, trades, kyc_submissions,
-- enables RLS and creates policies and useful indexes.

-- 0) NOTE: If you have a legacy `public.profiles` table and want to remove it,
-- run the DROP TABLE command manually after verifying you have migrated any needed data.
-- DROP TABLE IF EXISTS public.profiles CASCADE;

-- 1) Users table (linked to auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  full_name text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Policy: users can only read their own row
CREATE POLICY IF NOT EXISTS users_select_own
  ON public.users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY IF NOT EXISTS users_update_own
  ON public.users FOR UPDATE
  USING (auth.uid() = id);

-- 2) Payment methods (create before ads since ads references it)
CREATE TABLE IF NOT EXISTS public.payment_methods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  method_name text NOT NULL,
  details jsonb DEFAULT '{}'::jsonb,
  verified boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;

CREATE POLICY IF NOT EXISTS pm_select_owner
  ON public.payment_methods FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS pm_insert_owner
  ON public.payment_methods FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS pm_update_owner
  ON public.payment_methods FOR UPDATE
  USING (auth.uid() = user_id);

-- 3) Ads table
CREATE TABLE IF NOT EXISTS public.ads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('buy', 'sell')),
  price numeric(18,8) NOT NULL,
  amount numeric(18,8) NOT NULL,
  payment_method_id uuid REFERENCES public.payment_methods(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  title text,
  description text,
  is_sponsored boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.ads ENABLE ROW LEVEL SECURITY;

CREATE POLICY IF NOT EXISTS ads_select_active
  ON public.ads FOR SELECT
  USING (status = 'active');

CREATE POLICY IF NOT EXISTS ads_insert_seller
  ON public.ads FOR INSERT
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY IF NOT EXISTS ads_update_seller
  ON public.ads FOR UPDATE
  USING (auth.uid() = seller_id);

CREATE POLICY IF NOT EXISTS ads_delete_seller
  ON public.ads FOR DELETE
  USING (auth.uid() = seller_id);

-- 4) Trades table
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

ALTER TABLE public.trades ENABLE ROW LEVEL SECURITY;

CREATE POLICY IF NOT EXISTS trades_select_participant
  ON public.trades FOR SELECT
  USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY IF NOT EXISTS trades_update_participant
  ON public.trades FOR UPDATE
  USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY IF NOT EXISTS trades_insert_participant
  ON public.trades FOR INSERT
  WITH CHECK (auth.uid() = buyer_id OR auth.uid() = seller_id);

-- 5) KYC submissions
CREATE TABLE IF NOT EXISTS public.kyc_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  document_url text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.kyc_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY IF NOT EXISTS kyc_select_owner
  ON public.kyc_submissions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS kyc_insert_owner
  ON public.kyc_submissions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Admin update policy for KYC approval/reject (replace role check with your setup)
-- If you use a custom claim `role` with value 'admin', auth.role() = 'admin' works in Supabase.
CREATE POLICY IF NOT EXISTS kyc_update_admin
  ON public.kyc_submissions FOR UPDATE
  USING (auth.role() = 'admin');

-- 6) Indexes
CREATE INDEX IF NOT EXISTS idx_ads_status_type_created_at ON public.ads (status, type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ads_price ON public.ads (price);
CREATE INDEX IF NOT EXISTS idx_trades_status_user_created_at ON public.trades (status, buyer_id, seller_id, created_at DESC);

-- End of migration
