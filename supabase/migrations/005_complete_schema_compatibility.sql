-- Migration to ensure complete schema compatibility
-- This migration ensures both old (amount, price) and new (usdt_amount, price_usd, etc.) columns exist
-- and are properly synchronized for backwards compatibility

-- Step 1: Add new columns if they don't exist (idempotent operations)
DO $$ 
BEGIN
  -- Add usdt_amount column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'ads' AND column_name = 'usdt_amount') THEN
    ALTER TABLE public.ads ADD COLUMN usdt_amount NUMERIC(18, 8);
  END IF;
  
  -- Add price_usd column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'ads' AND column_name = 'price_usd') THEN
    ALTER TABLE public.ads ADD COLUMN price_usd NUMERIC(18, 8);
  END IF;
  
  -- Add min_order column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'ads' AND column_name = 'min_order') THEN
    ALTER TABLE public.ads ADD COLUMN min_order NUMERIC(18, 2);
  END IF;
  
  -- Add max_order column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'ads' AND column_name = 'max_order') THEN
    ALTER TABLE public.ads ADD COLUMN max_order NUMERIC(18, 2);
  END IF;
  
  -- Add payment_methods column if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'ads' AND column_name = 'payment_methods') THEN
    ALTER TABLE public.ads ADD COLUMN payment_methods TEXT[];
  END IF;
END $$;

-- Step 2: Synchronize existing data
UPDATE public.ads 
SET 
  usdt_amount = COALESCE(usdt_amount, amount),
  price_usd = COALESCE(price_usd, price),
  min_order = COALESCE(min_order, GREATEST(1, amount * price * 0.1)),
  max_order = COALESCE(max_order, amount * price),
  payment_methods = COALESCE(payment_methods, ARRAY['Bank Transfer'])
WHERE usdt_amount IS NULL OR price_usd IS NULL OR min_order IS NULL OR max_order IS NULL OR payment_methods IS NULL;

-- Sync the other direction too
UPDATE public.ads 
SET 
  amount = COALESCE(amount, usdt_amount),
  price = COALESCE(price, price_usd)
WHERE amount IS NULL OR price IS NULL;

-- Step 3: Create or replace sync function
CREATE OR REPLACE FUNCTION sync_ads_columns()
RETURNS TRIGGER AS $$
BEGIN
  -- When inserting/updating, ensure both old and new columns are populated
  
  -- Sync new to old columns
  IF NEW.usdt_amount IS NOT NULL THEN
    NEW.amount = NEW.usdt_amount;
  END IF;
  
  IF NEW.price_usd IS NOT NULL THEN
    NEW.price = NEW.price_usd;
  END IF;
  
  -- Sync old to new columns
  IF NEW.amount IS NOT NULL THEN
    NEW.usdt_amount = COALESCE(NEW.usdt_amount, NEW.amount);
  END IF;
  
  IF NEW.price IS NOT NULL THEN
    NEW.price_usd = COALESCE(NEW.price_usd, NEW.price);
  END IF;
  
  -- Set defaults for new columns if they're null
  IF NEW.min_order IS NULL AND NEW.amount IS NOT NULL AND NEW.price IS NOT NULL THEN
    NEW.min_order = GREATEST(1, NEW.amount * NEW.price * 0.1);
  END IF;
  
  IF NEW.max_order IS NULL AND NEW.amount IS NOT NULL AND NEW.price IS NOT NULL THEN
    NEW.max_order = NEW.amount * NEW.price;
  END IF;
  
  IF NEW.payment_methods IS NULL THEN
    NEW.payment_methods = ARRAY['Bank Transfer'];
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Step 4: Create trigger (drop first to avoid conflicts)
DROP TRIGGER IF EXISTS sync_ads_columns_trigger ON public.ads;
CREATE TRIGGER sync_ads_columns_trigger
  BEFORE INSERT OR UPDATE ON public.ads
  FOR EACH ROW
  EXECUTE FUNCTION sync_ads_columns();

-- Step 5: Add constraints (with error handling for existing constraints)
DO $$
BEGIN
  BEGIN
    ALTER TABLE public.ads ADD CONSTRAINT check_usdt_amount_positive_v3 CHECK (usdt_amount > 0);
  EXCEPTION
    WHEN duplicate_object THEN NULL;
  END;
  
  BEGIN
    ALTER TABLE public.ads ADD CONSTRAINT check_price_usd_positive_v3 CHECK (price_usd > 0);
  EXCEPTION
    WHEN duplicate_object THEN NULL;
  END;
  
  BEGIN
    ALTER TABLE public.ads ADD CONSTRAINT check_min_order_positive_v3 CHECK (min_order > 0);
  EXCEPTION
    WHEN duplicate_object THEN NULL;
  END;
  
  BEGIN
    ALTER TABLE public.ads ADD CONSTRAINT check_max_order_positive_v3 CHECK (max_order > 0);
  EXCEPTION
    WHEN duplicate_object THEN NULL;
  END;
  
  BEGIN
    ALTER TABLE public.ads ADD CONSTRAINT check_min_max_order_v3 CHECK (min_order <= max_order);
  EXCEPTION
    WHEN duplicate_object THEN NULL;
  END;
  
  BEGIN
    ALTER TABLE public.ads ADD CONSTRAINT check_payment_methods_not_empty_v3 CHECK (array_length(payment_methods, 1) > 0);
  EXCEPTION
    WHEN duplicate_object THEN NULL;
  END;
END $$;

-- Step 6: Create useful indexes
CREATE INDEX IF NOT EXISTS idx_ads_usdt_amount_v3 ON public.ads(usdt_amount);
CREATE INDEX IF NOT EXISTS idx_ads_price_usd_v3 ON public.ads(price_usd);
CREATE INDEX IF NOT EXISTS idx_ads_min_max_order_v3 ON public.ads(min_order, max_order);
CREATE INDEX IF NOT EXISTS idx_ads_payment_methods_v3 ON public.ads USING GIN(payment_methods);

-- Step 7: Add helpful comments
COMMENT ON COLUMN public.ads.usdt_amount IS 'Amount of USDT being traded (synced with amount column)';
COMMENT ON COLUMN public.ads.price_usd IS 'Price per USDT in USD (synced with price column)';
COMMENT ON COLUMN public.ads.min_order IS 'Minimum order amount in USD';
COMMENT ON COLUMN public.ads.max_order IS 'Maximum order amount in USD';
COMMENT ON COLUMN public.ads.payment_methods IS 'Array of accepted payment methods';
COMMENT ON COLUMN public.ads.amount IS 'Legacy: Amount of USDT being traded (synced with usdt_amount)';
COMMENT ON COLUMN public.ads.price IS 'Legacy: Price per USDT in USD (synced with price_usd)';

-- Verify the schema is working
DO $$
DECLARE
  column_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO column_count
  FROM information_schema.columns 
  WHERE table_name = 'ads' 
  AND table_schema = 'public'
  AND column_name IN ('amount', 'price', 'usdt_amount', 'price_usd', 'min_order', 'max_order', 'payment_methods');
  
  IF column_count < 7 THEN
    RAISE EXCEPTION 'Schema migration incomplete. Expected 7 columns, found %', column_count;
  END IF;
  
  RAISE NOTICE 'Schema migration completed successfully. All % columns are present.', column_count;
END $$;
