-- Additional indexes for performance
CREATE INDEX IF NOT EXISTS idx_ads_status_type_created_at ON public.ads (status, type, created_at);
CREATE INDEX IF NOT EXISTS idx_ads_price ON public.ads (price);
CREATE INDEX IF NOT EXISTS idx_trades_status_buyer_seller_created_at ON public.trades (status, buyer_id, seller_id, created_at);
