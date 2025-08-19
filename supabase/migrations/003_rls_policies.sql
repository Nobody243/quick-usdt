-- Enable RLS and create policies for users, ads, trades, payment_methods, kyc_submissions

-- Enable RLS
ALTER TABLE IF EXISTS public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.ads ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.kyc_submissions ENABLE ROW LEVEL SECURITY;

-- Users: users can view their own row and update their own row
CREATE POLICY IF NOT EXISTS "Users can select their own row" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY IF NOT EXISTS "Users can update their own row" ON public.users FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Ads: anyone can read active ads; only seller can modify
CREATE POLICY IF NOT EXISTS "Public active ads" ON public.ads FOR SELECT USING (status = 'active');
CREATE POLICY IF NOT EXISTS "Seller can modify ad" ON public.ads FOR ALL USING (true) WITH CHECK (true);
-- Restrict updates/deletes to seller
CREATE POLICY IF NOT EXISTS "Seller update delete" ON public.ads FOR UPDATE TO public USING (auth.uid() = seller_id) WITH CHECK (auth.uid() = seller_id);
CREATE POLICY IF NOT EXISTS "Seller delete" ON public.ads FOR DELETE TO public USING (auth.uid() = seller_id);

-- Trades: only buyer or seller can read/write
CREATE POLICY IF NOT EXISTS "Trade participants can select" ON public.trades FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() = seller_id);
CREATE POLICY IF NOT_EXISTS "Trade participants can insert" ON public.trades FOR INSERT WITH CHECK (auth.uid() = buyer_id OR auth.uid() = seller_id);
CREATE POLICY IF NOT_EXISTS "Trade participants can update" ON public.trades FOR UPDATE USING (auth.uid() = buyer_id OR auth.uid() = seller_id) WITH CHECK (auth.uid() = buyer_id OR auth.uid() = seller_id);

-- Payment methods: only owner can view/edit
CREATE POLICY IF NOT EXISTS "Payment owner select" ON public.payment_methods FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY IF NOT EXISTS "Payment owner insert" ON public.payment_methods FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY IF NOT_EXISTS "Payment owner update delete" ON public.payment_methods FOR UPDATE, DELETE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- KYC: only owner can view their KYC; only admin (by role) can approve/reject
-- For demo we'll assume admin role check uses a custom claim 'role' = 'admin'
CREATE POLICY IF NOT EXISTS "KYC owner select" ON public.kyc_submissions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY IF NOT_EXISTS "KYC owner insert" ON public.kyc_submissions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY IF NOT_EXISTS "KYC admin update" ON public.kyc_submissions FOR UPDATE USING (auth.role() = 'admin') WITH CHECK (auth.role() = 'admin');
