-- Migration to fix ads table compatibility issues
-- This ensures both old and new column structures work

-- Step 1: Ensure the new columns exist (idempotent)
ALTER TABLE public.ads 
  ADD COLUMN IF NOT EXISTS usdt_amount NUMERIC(18, 8),
  ADD COLUMN IF NOT EXISTS price_usd NUMERIC(18, 8),
  ADD COLUMN IF NOT EXISTS min_order NUMERIC(18, 2),
  ADD COLUMN IF NOT EXISTS max_order NUMERIC(18, 2),
  ADD COLUMN IF NOT EXISTS payment_methods TEXT[];

-- Step 2: Set default values for new columns based on existing data
UPDATE public.ads 
SET 
  usdt_amount = COALESCE(usdt_amount, amount),
  price_usd = COALESCE(price_usd, price),
  min_order = COALESCE(min_order, GREATEST(1, amount * price * 0.1)),
  max_order = COALESCE(max_order, amount * price),
  payment_methods = COALESCE(payment_methods, ARRAY['Bank Transfer'])
WHERE usdt_amount IS NULL OR price_usd IS NULL OR min_order IS NULL OR max_order IS NULL OR payment_methods IS NULL;

-- Step 3: Create triggers to sync old and new columns
CREATE OR REPLACE FUNCTION sync_ads_columns()
RETURNS TRIGGER AS $$
BEGIN
  -- When inserting/updating, ensure both old and new columns are populated
  IF NEW.usdt_amount IS NOT NULL THEN
    NEW.amount = NEW.usdt_amount;
  END IF;
  
  IF NEW.price_usd IS NOT NULL THEN
    NEW.price = NEW.price_usd;
  END IF;
  
  IF NEW.amount IS NOT NULL THEN
    NEW.usdt_amount = NEW.amount;
  END IF;
  
  IF NEW.price IS NOT NULL THEN
    NEW.price_usd = NEW.price;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS sync_ads_columns_trigger ON public.ads;

-- Create the trigger
CREATE TRIGGER sync_ads_columns_trigger
  BEFORE INSERT OR UPDATE ON public.ads
  FOR EACH ROW
  EXECUTE FUNCTION sync_ads_columns();

-- Step 4: Add constraints for the new columns (with more lenient checks)
DO $$
BEGIN
  -- Add constraints only if they don't exist
  BEGIN
    ALTER TABLE public.ads ADD CONSTRAINT check_usdt_amount_positive_v2 CHECK (usdt_amount > 0);
  EXCEPTION
    WHEN duplicate_object THEN
      NULL; -- Constraint already exists
  END;
  
  BEGIN
    ALTER TABLE public.ads ADD CONSTRAINT check_price_usd_positive_v2 CHECK (price_usd > 0);
  EXCEPTION
    WHEN duplicate_object THEN
      NULL; -- Constraint already exists
  END;
  
  BEGIN
    ALTER TABLE public.ads ADD CONSTRAINT check_payment_methods_not_empty_v2 CHECK (array_length(payment_methods, 1) > 0);
  EXCEPTION
    WHEN duplicate_object THEN
      NULL; -- Constraint already exists
  END;
END $$;

-- Step 5: Update the indexes
CREATE INDEX IF NOT EXISTS idx_ads_usdt_amount_v2 ON public.ads(usdt_amount);
CREATE INDEX IF NOT EXISTS idx_ads_price_usd_v2 ON public.ads(price_usd);
CREATE INDEX IF NOT EXISTS idx_ads_payment_methods_v2 ON public.ads USING GIN(payment_methods);

COMMENT ON COLUMN public.ads.usdt_amount IS 'Amount of USDT being traded (synced with amount)';
COMMENT ON COLUMN public.ads.price_usd IS 'Price per USDT in USD (synced with price)';
COMMENT ON COLUMN public.ads.min_order IS 'Minimum order amount in USD';
COMMENT ON COLUMN public.ads.max_order IS 'Maximum order amount in USD';
COMMENT ON COLUMN public.ads.payment_methods IS 'Array of accepted payment methods';
