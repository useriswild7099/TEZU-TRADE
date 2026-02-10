-- Profiles Table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  roll_no TEXT,
  hostel TEXT,
  phone TEXT,
  email TEXT,
  is_runner BOOLEAN DEFAULT FALSE,
  is_runner_pro BOOLEAN DEFAULT FALSE,
  trust_score FLOAT DEFAULT 5.0,
  earnings FLOAT DEFAULT 0.0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Listings Table
CREATE TABLE listings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  seller_id UUID REFERENCES profiles(id),
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  price NUMERIC NOT NULL,
  image_urls JSONB DEFAULT '[]',
  status TEXT DEFAULT 'Available', -- Available, Sold, Pending Delivery, Completed
  is_urgent BOOLEAN DEFAULT FALSE,
  urgent_expires_at TIMESTAMPTZ,
  runner_id UUID REFERENCES profiles(id),
  buyer_id UUID REFERENCES profiles(id),
  pickup_otp TEXT,
  delivery_otp TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Realtime Configuration
ALTER PUBLICATION supabase_realtime ADD TABLE listings;
ALTER PUBLICATION supabase_realtime ADD TABLE profiles;

-- Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;

-- Basic Policies (Open for TU domain users)
CREATE POLICY "Public profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Everyone can view listings" ON listings FOR SELECT USING (true);
CREATE POLICY "Users can create listings" ON listings FOR INSERT WITH CHECK (auth.uid() = seller_id);

-- Bidding / Offers table
CREATE TABLE IF NOT EXISTS offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID REFERENCES listings(id) ON DELETE CASCADE,
  buyer_id UUID REFERENCES profiles(id),
  amount NUMERIC NOT NULL,
  status TEXT DEFAULT 'Pending', -- Pending, Accepted, Rejected
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reviews / Ratings table
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reviewer_id UUID REFERENCES profiles(id),
  reviewee_id UUID REFERENCES profiles(id),
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Realtime for new tables
ALTER PUBLICATION supabase_realtime ADD TABLE offers;
ALTER PUBLICATION supabase_realtime ADD TABLE reviews;
