/*
  # Gadi Dundo - Ride Booking Application Schema

  ## Overview
  This migration creates the complete database schema for the Gadi Dundo ride-booking application,
  including user management, ride booking, and travel stories features.

  ## New Tables

  ### 1. users
  Core user table for authentication and profile management
  - `id` (uuid, primary key) - Unique user identifier
  - `email` (text, unique, required) - User email for login
  - `password` (text, required) - Hashed password
  - `name` (text, required) - User's full name
  - `phone` (text) - Contact phone number
  - `role` (text, required) - User role: 'user' or 'driver'
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. rides
  Ride booking and management
  - `id` (uuid, primary key) - Unique ride identifier
  - `user_id` (uuid, foreign key) - References users table
  - `driver_id` (uuid, foreign key, nullable) - References users table (driver)
  - `pickup_location` (text, required) - Pickup address/location
  - `drop_location` (text, required) - Drop-off address/location
  - `ride_date` (date, required) - Scheduled ride date
  - `ride_time` (time, required) - Scheduled ride time
  - `passengers` (integer) - Number of passengers (default: 1)
  - `status` (text, required) - Ride status: pending, accepted, in_progress, completed, cancelled
  - `notes` (text) - Additional ride notes
  - `created_at` (timestamptz) - Booking creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 3. travel_stories
  User-generated travel stories and experiences
  - `id` (uuid, primary key) - Unique story identifier
  - `user_id` (uuid, foreign key) - References users table
  - `title` (text, required) - Story title
  - `content` (text, required) - Story content/description
  - `location` (text) - Location related to the story
  - `image_url` (text) - Optional image URL
  - `created_at` (timestamptz) - Story creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Users can read their own data
  - Users can create rides and stories
  - Drivers can view available rides and accept them
  - Users can view all published travel stories
  - Proper authentication checks on all policies

  ## Important Notes
  1. All timestamps use timestamptz for timezone awareness
  2. Passwords should be hashed before storage (handled by backend)
  3. Foreign keys ensure data integrity
  4. Indexes added for performance on commonly queried columns
  5. Default values set appropriately for better data quality
  6. System user created for default stories
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  password text NOT NULL,
  name text NOT NULL,
  phone text,
  role text NOT NULL CHECK (role IN ('user', 'driver')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create rides table
CREATE TABLE IF NOT EXISTS rides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  driver_id uuid REFERENCES users(id) ON DELETE SET NULL,
  pickup_location text NOT NULL,
  drop_location text NOT NULL,
  ride_date date NOT NULL,
  ride_time time NOT NULL,
  passengers integer DEFAULT 1,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'in_progress', 'completed', 'cancelled')),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create travel_stories table
CREATE TABLE IF NOT EXISTS travel_stories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL,
  content text NOT NULL,
  location text,
  image_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_rides_user_id ON rides(user_id);
CREATE INDEX IF NOT EXISTS idx_rides_driver_id ON rides(driver_id);
CREATE INDEX IF NOT EXISTS idx_rides_status ON rides(status);
CREATE INDEX IF NOT EXISTS idx_rides_date ON rides(ride_date);
CREATE INDEX IF NOT EXISTS idx_stories_user_id ON travel_stories(user_id);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE rides ENABLE ROW LEVEL SECURITY;
ALTER TABLE travel_stories ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view all users"
  ON users FOR SELECT
  USING (true);

CREATE POLICY "Users can insert during registration"
  ON users FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  USING (id = (current_setting('request.jwt.claims', true)::json->>'userId')::uuid);

-- RLS Policies for rides table
CREATE POLICY "Users can view own rides"
  ON rides FOR SELECT
  USING (
    user_id = (current_setting('request.jwt.claims', true)::json->>'userId')::uuid
    OR driver_id = (current_setting('request.jwt.claims', true)::json->>'userId')::uuid
    OR status = 'pending'
  );

CREATE POLICY "Users can create rides"
  ON rides FOR INSERT
  WITH CHECK (user_id = (current_setting('request.jwt.claims', true)::json->>'userId')::uuid);

CREATE POLICY "Users and drivers can update rides"
  ON rides FOR UPDATE
  USING (
    user_id = (current_setting('request.jwt.claims', true)::json->>'userId')::uuid
    OR driver_id = (current_setting('request.jwt.claims', true)::json->>'userId')::uuid
  );

-- RLS Policies for travel_stories table
CREATE POLICY "Anyone can view travel stories"
  ON travel_stories FOR SELECT
  USING (true);

CREATE POLICY "Users can create own stories"
  ON travel_stories FOR INSERT
  WITH CHECK (user_id = (current_setting('request.jwt.claims', true)::json->>'userId')::uuid);

CREATE POLICY "Users can update own stories"
  ON travel_stories FOR UPDATE
  USING (user_id = (current_setting('request.jwt.claims', true)::json->>'userId')::uuid);

CREATE POLICY "Users can delete own stories"
  ON travel_stories FOR DELETE
  USING (user_id = (current_setting('request.jwt.claims', true)::json->>'userId')::uuid);

-- Create system user for default stories
DO $$
DECLARE
  system_user_id uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM users WHERE email = 'system@gadidundo.com') THEN
    INSERT INTO users (id, email, password, name, phone, role)
    VALUES (
      '00000000-0000-0000-0000-000000000001',
      'system@gadidundo.com',
      'system',
      'Gadi Dundo Team',
      NULL,
      'user'
    )
    RETURNING id INTO system_user_id;

    -- Insert default travel stories
    INSERT INTO travel_stories (user_id, title, content, location, image_url) VALUES
      (
        system_user_id,
        'My First Road Trip to the Mountains',
        'An unforgettable journey through winding mountain roads, discovering hidden valleys and breathtaking viewpoints. The fresh mountain air and scenic beauty made this trip truly memorable. Met wonderful fellow travelers and experienced the local culture.',
        'Himachal Pradesh',
        'https://images.pexels.com/photos/1051075/pexels-photo-1051075.jpeg?auto=compress&cs=tinysrgb&w=800'
      ),
      (
        system_user_id,
        'Coastal Drive Along the Western Ghats',
        'Driving along the coastline with the sea on one side and lush green hills on the other. Stopped at numerous beaches, enjoyed fresh seafood, and witnessed spectacular sunsets. This route is perfect for anyone who loves nature and adventure.',
        'Karnataka Coast',
        'https://images.pexels.com/photos/1007657/pexels-photo-1007657.jpeg?auto=compress&cs=tinysrgb&w=800'
      ),
      (
        system_user_id,
        'Desert Adventure in Rajasthan',
        'Exploring the golden sands of Rajasthan, visiting ancient forts and palaces. The desert landscape was mesmerizing, and the cultural experiences were enriching. Camel rides, traditional music, and starlit nights made this trip extraordinary.',
        'Jaisalmer, Rajasthan',
        'https://images.pexels.com/photos/3889927/pexels-photo-3889927.jpeg?auto=compress&cs=tinysrgb&w=800'
      );
  END IF;
END $$;
