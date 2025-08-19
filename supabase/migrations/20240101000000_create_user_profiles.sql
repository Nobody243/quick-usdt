-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  country TEXT,
  bio TEXT,
  verified BOOLEAN DEFAULT FALSE,
  
  -- Trading-specific fields
  total_trades INTEGER DEFAULT 0,
  successful_trades INTEGER DEFAULT 0,
  rating DECIMAL(3,2) DEFAULT 5.00 CHECK (rating >= 1.00 AND rating <= 5.00),
  preferred_payment_methods TEXT[] DEFAULT '{}',
  trading_since TIMESTAMPTZ DEFAULT NOW(),
  is_premium BOOLEAN DEFAULT FALSE,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ NULL,
  
  -- Constraints
  CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  CONSTRAINT valid_rating CHECK (rating IS NULL OR (rating >= 1.00 AND rating <= 5.00)),
  CONSTRAINT valid_trades CHECK (successful_trades <= total_trades)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON user_profiles(email);
CREATE INDEX IF NOT EXISTS idx_user_profiles_rating ON user_profiles(rating DESC);
CREATE INDEX IF NOT EXISTS idx_user_profiles_total_trades ON user_profiles(total_trades DESC);
CREATE INDEX IF NOT EXISTS idx_user_profiles_created_at ON user_profiles(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_profiles_deleted_at ON user_profiles(deleted_at) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_user_profiles_search ON user_profiles USING gin(to_tsvector('english', coalesce(full_name, '') || ' ' || email));

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON user_profiles;
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS)
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Users can read all profiles (for trading purposes)
CREATE POLICY "Anyone can view user profiles" ON user_profiles
  FOR SELECT USING (deleted_at IS NULL);

-- Users can only insert their own profile
CREATE POLICY "Users can insert their own profile" ON user_profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Users can only update their own profile
CREATE POLICY "Users can update their own profile" ON user_profiles
  FOR UPDATE USING (auth.uid() = id);

-- Users can only delete their own profile
CREATE POLICY "Users can delete their own profile" ON user_profiles
  FOR DELETE USING (auth.uid() = id);

-- Create function to automatically create user profile when user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically create user profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create additional helpful functions
CREATE OR REPLACE FUNCTION get_user_success_rate(user_id UUID)
RETURNS DECIMAL AS $$
DECLARE
  total_trades INTEGER;
  successful_trades INTEGER;
BEGIN
  SELECT up.total_trades, up.successful_trades 
  INTO total_trades, successful_trades
  FROM user_profiles up 
  WHERE up.id = user_id;
  
  IF total_trades IS NULL OR total_trades = 0 THEN
    RETURN 0;
  END IF;
  
  RETURN ROUND((successful_trades::DECIMAL / total_trades::DECIMAL) * 100, 2);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to calculate user experience in years
CREATE OR REPLACE FUNCTION get_user_experience_years(user_id UUID)
RETURNS INTEGER AS $$
DECLARE
  trading_since TIMESTAMPTZ;
BEGIN
  SELECT up.trading_since INTO trading_since
  FROM user_profiles up 
  WHERE up.id = user_id;
  
  IF trading_since IS NULL THEN
    RETURN 0;
  END IF;
  
  RETURN EXTRACT(YEAR FROM AGE(NOW(), trading_since))::INTEGER;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create view for public user information (safe for displaying to other users)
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
  get_user_success_rate(id) as success_rate,
  get_user_experience_years(id) as experience_years
FROM user_profiles 
WHERE deleted_at IS NULL;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON user_profiles TO authenticated;
GRANT SELECT ON public_user_profiles TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_user_success_rate(UUID) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_user_experience_years(UUID) TO authenticated;
