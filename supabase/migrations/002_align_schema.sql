-- Align schema: create users, ads, trades, payment_methods, kyc_submissions

-- Users
CREATE TABLE IF NOT EXISTS public.users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  full_name text,
  created_at timestamptz DEFAULT now()
);

-- Ads
-- Payment methods
CREATE TABLE IF NOT EXISTS public.payment_methods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  method_name text NOT NULL,
  details jsonb DEFAULT '{}'::jsonb,
  verified boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Ads
CREATE TABLE IF NOT EXISTS public.ads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('buy','sell')),
  price numeric NOT NULL,
  amount numeric NOT NULL,
  payment_method_id uuid REFERENCES public.payment_methods(id),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive')),
  created_at timestamptz DEFAULT now()
);

-- Trades
CREATE TABLE IF NOT EXISTS public.trades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  seller_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  ad_id uuid NOT NULL REFERENCES public.ads(id) ON DELETE CASCADE,
  amount numeric NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','released','cancelled')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Payment methods

-- KYC submissions
CREATE TABLE IF NOT EXISTS public.kyc_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  document_url text,
  created_at timestamptz DEFAULT now()
);

-- Indexes (basic for now)
CREATE INDEX IF NOT EXISTS idx_ads_status_type_created_at ON public.ads (status, type, created_at);
CREATE INDEX IF NOT EXISTS idx_ads_price ON public.ads (price);
CREATE INDEX IF NOT EXISTS idx_trades_status_buyer_seller_created_at ON public.trades (status, buyer_id, seller_id, created_at);

-- Enable RLS placeholders (enable later with policies)
-- ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.ads ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.trades ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.kyc_submissions ENABLE ROW LEVEL SECURITY;
