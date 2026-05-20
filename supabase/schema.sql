-- Everlasting Invitations Database Schema
-- Execute this SQL code in your Supabase SQL Editor to set up the required tables and security policies.

-- Enable UUID extension (useful if gen_random_uuid is not enabled by default)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -----------------------------------------------------------------------------
-- 1. INVITATIONS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  couple_partner1 TEXT NOT NULL DEFAULT 'Sarah Jenkins',
  couple_partner2 TEXT NOT NULL DEFAULT 'James Miller',
  event_date DATE NOT NULL DEFAULT '2026-10-24',
  event_time TEXT NOT NULL DEFAULT '4:00 PM',
  venue TEXT NOT NULL DEFAULT 'The Grand Conservatory',
  location TEXT NOT NULL DEFAULT 'Portland, Oregon',
  headline TEXT NOT NULL DEFAULT 'Together with their families, invite you to celebrate their wedding',
  back_reception TEXT NOT NULL DEFAULT 'Reception to follow immediately after ceremony',
  back_accommodations TEXT NOT NULL DEFAULT 'Accommodations: Hotel Monaco, blocks booked under "Jenkins-Miller"',
  back_registry TEXT NOT NULL DEFAULT 'Registry: Target & Crate & Barrel',
  back_rsvp_deadline TEXT NOT NULL DEFAULT 'Kindly RSVP by September 1, 2026',
  back_rsvp_url TEXT NOT NULL DEFAULT 'www.everlasting.love/sarah-and-james',
  template TEXT NOT NULL DEFAULT 'royal-gold',
  show_qr BOOLEAN NOT NULL DEFAULT TRUE,
  qr_position TEXT NOT NULL DEFAULT 'bottom-center',
  font_package TEXT NOT NULL DEFAULT 'classic-serif',
  schedule JSONB,
  rsvp_fields JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Add user_id if migrating an existing table
ALTER TABLE invitations ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Fix the foreign key constraint to allow deleting users in the Auth dashboard
ALTER TABLE invitations DROP CONSTRAINT IF EXISTS invitations_user_id_fkey;
ALTER TABLE invitations ADD CONSTRAINT invitations_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Enable RLS & Configure Security Policies
ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;

-- Drop old policies if they exist so we can recreate them
DROP POLICY IF EXISTS "Allow anonymous read/write access to invitations" ON invitations;
DROP POLICY IF EXISTS "Allow public read access to invitations" ON invitations;
DROP POLICY IF EXISTS "Allow authenticated full access to own invitations" ON invitations;

CREATE POLICY "Allow public read access to invitations" ON invitations 
  FOR SELECT TO public USING (true);

CREATE POLICY "Allow authenticated full access to own invitations" ON invitations 
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 2. MEDIA ITEMS (Uploaded Slideshow Files)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS media_items (
  id TEXT PRIMARY KEY, -- Using client-side generated media ids or Supabase file ids
  invitation_id UUID NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  type TEXT NOT NULL DEFAULT 'image', -- 'image' or 'video'
  url TEXT NOT NULL,
  name TEXT NOT NULL,
  display_order INT2 NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS & Allow public access
ALTER TABLE media_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow anonymous read/write access to media_items" ON media_items;
CREATE POLICY "Allow anonymous read/write access to media_items" ON media_items 
  FOR ALL TO public USING (true) WITH CHECK (true);

-- -----------------------------------------------------------------------------
-- 3. VIDEO SETTINGS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS video_settings (
  invitation_id UUID PRIMARY KEY REFERENCES invitations(id) ON DELETE CASCADE,
  intro_text TEXT NOT NULL DEFAULT 'Our Love Story Begins...',
  outro_text TEXT NOT NULL DEFAULT 'Join Us On Our Big Day',
  music_track TEXT NOT NULL DEFAULT 'romantic-piano',
  transition_randomness FLOAT8 NOT NULL DEFAULT 0.0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS & Allow public access
ALTER TABLE video_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow anonymous read/write access to video_settings" ON video_settings;
CREATE POLICY "Allow anonymous read/write access to video_settings" ON video_settings 
  FOR ALL TO public USING (true) WITH CHECK (true);

-- -----------------------------------------------------------------------------
-- 4. GUESTS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS guests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id UUID NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  zip TEXT,
  plus_ones INT2 NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'invited', -- 'invited', 'confirmed', 'declined'
  response TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'accepted', 'declined'
  message TEXT,
  dietary TEXT,
  custom_answers JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS & Allow public access
ALTER TABLE guests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow anonymous read/write access to guests" ON guests;
CREATE POLICY "Allow anonymous read/write access to guests" ON guests 
  FOR ALL TO public USING (true) WITH CHECK (true);

-- -----------------------------------------------------------------------------
-- 5. ORDERS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id UUID NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  paper TEXT NOT NULL DEFAULT 'pearl-matte',
  envelope TEXT NOT NULL DEFAULT 'plain',
  addressing TEXT NOT NULL DEFAULT 'ship-guest',
  quantity INT4 NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS & Allow public access
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow anonymous read/write access to orders" ON orders;
CREATE POLICY "Allow anonymous read/write access to orders" ON orders 
  FOR ALL TO public USING (true) WITH CHECK (true);


-- -----------------------------------------------------------------------------
-- STORAGE BUCKETS (INSTRUCTIONS)
-- -----------------------------------------------------------------------------
-- Note: In your Supabase Dashboard, go to Storage and create a public bucket named 'media'.
-- Set the following custom Storage Policies:
-- 1. Allowed operations: SELECT, INSERT, DELETE (All)
-- 2. Target: public
-- 3. Policy definition: Allowed for all users.
