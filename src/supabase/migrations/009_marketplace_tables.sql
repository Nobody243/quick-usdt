-- Additional tables for P2P marketplace functionality
-- This migration creates the remaining tables needed for full P2P operations

-- Orders table for tracking buyer-seller transactions
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  buyer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  ad_id UUID REFERENCES seller_ads(id) ON DELETE SET NULL,
  
  -- Order details
  amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
  unit_price DECIMAL(15,8) NOT NULL CHECK (unit_price > 0),
  total_amount DECIMAL(15,2) NOT NULL CHECK (total_amount > 0),
  currency TEXT NOT NULL DEFAULT 'USD',
  
  -- Order status and tracking
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN (
    'pending', 'accepted', 'in_progress', 'payment_pending', 
    'payment_confirmed', 'completed', 'cancelled', 'disputed'
  )),
  
  -- Meeting and payment details
  meeting_location TEXT,
  meeting_time TIMESTAMPTZ,
  payment_method TEXT,
  payment_details JSONB DEFAULT '{}',
  
  -- Communication
  buyer_notes TEXT,
  seller_notes TEXT,
  admin_notes TEXT,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  accepted_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ
);

-- Seller advertisements table
CREATE TABLE IF NOT EXISTS seller_ads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  seller_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Ad details
  title TEXT NOT NULL,
  description TEXT,
  amount_min DECIMAL(15,2) NOT NULL CHECK (amount_min > 0),
  amount_max DECIMAL(15,2) NOT NULL CHECK (amount_max >= amount_min),
  unit_price DECIMAL(15,8) NOT NULL CHECK (unit_price > 0),
  currency TEXT NOT NULL DEFAULT 'USD',
  
  -- Trading preferences
  payment_methods TEXT[] NOT NULL DEFAULT '{}',
  meeting_locations TEXT[] NOT NULL DEFAULT '{}',
  available_hours TEXT,
  trading_terms TEXT,
  
  -- Ad status and settings
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'inactive', 'deleted')),
  auto_reply_message TEXT,
  requires_verification BOOLEAN DEFAULT true,
  
  -- Analytics
  views_count INTEGER DEFAULT 0,
  orders_count INTEGER DEFAULT 0,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ
);

-- User favorites table for buyers to save preferred sellers
CREATE TABLE IF NOT EXISTS user_favorites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  UNIQUE(user_id, seller_id)
);

-- Order messages for buyer-seller communication
CREATE TABLE IF NOT EXISTS order_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  message TEXT NOT NULL,
  message_type TEXT DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'system')),
  attachment_url TEXT,
  
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Dispute management table
CREATE TABLE IF NOT EXISTS order_disputes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  reporter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  reason TEXT NOT NULL,
  description TEXT NOT NULL,
  evidence_urls TEXT[] DEFAULT '{}',
  
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'resolved', 'closed')),
  resolution TEXT,
  resolved_by UUID REFERENCES auth.users(id),
  resolved_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- User verification documents (for enhanced KYC)
CREATE TABLE IF NOT EXISTS user_documents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  document_type TEXT NOT NULL CHECK (document_type IN (
    'national_id', 'passport', 'drivers_license', 'proof_of_address', 
    'bank_statement', 'utility_bill', 'selfie'
  )),
  document_url TEXT NOT NULL,
  document_number TEXT,
  
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by UUID REFERENCES auth.users(id),
  review_notes TEXT,
  reviewed_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_orders_buyer_id ON orders(buyer_id);
CREATE INDEX IF NOT EXISTS idx_orders_seller_id ON orders(seller_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);

CREATE INDEX IF NOT EXISTS idx_seller_ads_seller_id ON seller_ads(seller_id);
CREATE INDEX IF NOT EXISTS idx_seller_ads_status ON seller_ads(status);
CREATE INDEX IF NOT EXISTS idx_seller_ads_currency ON seller_ads(currency);
CREATE INDEX IF NOT EXISTS idx_seller_ads_unit_price ON seller_ads(unit_price);

CREATE INDEX IF NOT EXISTS idx_user_favorites_user_id ON user_favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_user_favorites_seller_id ON user_favorites(seller_id);

CREATE INDEX IF NOT EXISTS idx_order_messages_order_id ON order_messages(order_id);
CREATE INDEX IF NOT EXISTS idx_order_messages_sender_id ON order_messages(sender_id);

CREATE INDEX IF NOT EXISTS idx_order_disputes_order_id ON order_disputes(order_id);
CREATE INDEX IF NOT EXISTS idx_order_disputes_status ON order_disputes(status);

CREATE INDEX IF NOT EXISTS idx_user_documents_user_id ON user_documents(user_id);
CREATE INDEX IF NOT EXISTS idx_user_documents_status ON user_documents(status);

-- Enable RLS on all new tables
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE seller_ads ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_documents ENABLE ROW LEVEL SECURITY;

-- RLS Policies for orders
CREATE POLICY "Users can view their own orders" ON orders
  FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY "Buyers can create orders" ON orders
  FOR INSERT WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Participants can update their orders" ON orders
  FOR UPDATE USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

-- RLS Policies for seller_ads
CREATE POLICY "Anyone can view active ads" ON seller_ads
  FOR SELECT USING (status = 'active');

CREATE POLICY "Sellers can manage their own ads" ON seller_ads
  FOR ALL USING (auth.uid() = seller_id);

-- RLS Policies for user_favorites
CREATE POLICY "Users can manage their own favorites" ON user_favorites
  FOR ALL USING (auth.uid() = user_id);

-- RLS Policies for order_messages
CREATE POLICY "Order participants can view messages" ON order_messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orders 
      WHERE id = order_id AND (buyer_id = auth.uid() OR seller_id = auth.uid())
    )
  );

CREATE POLICY "Order participants can send messages" ON order_messages
  FOR INSERT WITH CHECK (
    auth.uid() = sender_id AND
    EXISTS (
      SELECT 1 FROM orders 
      WHERE id = order_id AND (buyer_id = auth.uid() OR seller_id = auth.uid())
    )
  );

-- RLS Policies for order_disputes
CREATE POLICY "Order participants can view disputes" ON order_disputes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orders 
      WHERE id = order_id AND (buyer_id = auth.uid() OR seller_id = auth.uid())
    )
  );

CREATE POLICY "Order participants can create disputes" ON order_disputes
  FOR INSERT WITH CHECK (
    auth.uid() = reporter_id AND
    EXISTS (
      SELECT 1 FROM orders 
      WHERE id = order_id AND (buyer_id = auth.uid() OR seller_id = auth.uid())
    )
  );

-- RLS Policies for user_documents
CREATE POLICY "Users can manage their own documents" ON user_documents
  FOR ALL USING (auth.uid() = user_id);

-- Create functions for automatic updates
CREATE OR REPLACE FUNCTION update_order_stats()
RETURNS TRIGGER AS $$
BEGIN
  -- Update seller's total trades when order is completed
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    UPDATE user_profiles 
    SET 
      total_trades = total_trades + 1,
      updated_at = NOW()
    WHERE user_id = NEW.seller_id;
    
    -- Also update buyer's total trades
    UPDATE user_profiles 
    SET 
      total_trades = total_trades + 1,
      updated_at = NOW()
    WHERE user_id = NEW.buyer_id;
  END IF;
  
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for order completion
CREATE TRIGGER order_completion_trigger
  AFTER UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_order_stats();

-- Create function to update ad stats
CREATE OR REPLACE FUNCTION update_ad_stats()
RETURNS TRIGGER AS $$
BEGIN
  -- Update ad order count when order is created
  IF TG_OP = 'INSERT' THEN
    UPDATE seller_ads 
    SET orders_count = orders_count + 1
    WHERE id = NEW.ad_id;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ language 'plpgsql';

-- Create trigger for ad stats
CREATE TRIGGER ad_stats_trigger
  AFTER INSERT ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_ad_stats();

-- Add triggers for updated_at timestamps
CREATE TRIGGER update_orders_updated_at 
  BEFORE UPDATE ON orders 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_seller_ads_updated_at 
  BEFORE UPDATE ON seller_ads 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_order_disputes_updated_at 
  BEFORE UPDATE ON order_disputes 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

COMMENT ON TABLE orders IS 'P2P trading orders between buyers and sellers';
COMMENT ON TABLE seller_ads IS 'USDT sell advertisements created by verified sellers';
COMMENT ON TABLE user_favorites IS 'Buyer favorites for quick access to preferred sellers';
COMMENT ON TABLE order_messages IS 'Communication messages between buyers and sellers for specific orders';
COMMENT ON TABLE order_disputes IS 'Dispute resolution system for problematic orders';
COMMENT ON TABLE user_documents IS 'Additional KYC documents for enhanced verification';
