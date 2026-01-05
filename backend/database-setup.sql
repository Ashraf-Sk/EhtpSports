-- Create database (run this manually in PostgreSQL)
-- CREATE DATABASE sports_match_app;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  profile_photo TEXT,
  bio TEXT,
  skill_level_football VARCHAR(50) DEFAULT 'beginner',
  skill_level_basketball VARCHAR(50) DEFAULT 'beginner',
  skill_level_volleyball VARCHAR(50) DEFAULT 'beginner',
  skill_level_running VARCHAR(50) DEFAULT 'beginner',
  skill_level_chess VARCHAR(50) DEFAULT 'beginner',
  skill_level_poker VARCHAR(50) DEFAULT 'beginner',
  total_matches_played INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Fields Table (must be created before matches)
CREATE TABLE IF NOT EXISTS fields (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  sport_types VARCHAR[] NOT NULL,
  capacity INTEGER,
  location VARCHAR(500),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Matches Table
CREATE TABLE IF NOT EXISTS matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sport_type VARCHAR(50) NOT NULL,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  field_id UUID NOT NULL REFERENCES fields(id) ON DELETE CASCADE,
  required_players INTEGER NOT NULL,
  skill_level_required VARCHAR(50),
  description TEXT,
  kilometers DECIMAL(5,2),
  status VARCHAR(50) DEFAULT 'upcoming',
  is_cancelled BOOLEAN DEFAULT FALSE,
  cancellation_reason VARCHAR(500),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT no_duplicate_field_time UNIQUE(field_id, date, start_time)
);

-- Match_Players Table (Junction)
CREATE TABLE IF NOT EXISTS match_players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  joined_at TIMESTAMP DEFAULT NOW(),
  is_waiting_list BOOLEAN DEFAULT FALSE,
  UNIQUE(match_id, user_id)
);

-- Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,
  message TEXT NOT NULL,
  read_status BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Messages Table (Chat for matches)
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Ratings Table
CREATE TABLE IF NOT EXISTS ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rater_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rated_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT unique_rating UNIQUE(rater_id, rated_id, match_id),
  CONSTRAINT no_self_rating CHECK (rater_id != rated_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_matches_date ON matches(date);
CREATE INDEX IF NOT EXISTS idx_matches_sport_type ON matches(sport_type);
CREATE INDEX IF NOT EXISTS idx_matches_field_id ON matches(field_id);
CREATE INDEX IF NOT EXISTS idx_match_players_match_id ON match_players(match_id);
CREATE INDEX IF NOT EXISTS idx_match_players_user_id ON match_players(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read_status ON notifications(read_status);
CREATE INDEX IF NOT EXISTS idx_messages_match_id ON messages(match_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at);
CREATE INDEX IF NOT EXISTS idx_ratings_rated_id ON ratings(rated_id);
CREATE INDEX IF NOT EXISTS idx_ratings_rater_id ON ratings(rater_id);
CREATE INDEX IF NOT EXISTS idx_ratings_match_id ON ratings(match_id);

-- Insert sample fields
INSERT INTO fields (name, sport_types, capacity, location) VALUES
  ('Football Field', ARRAY['football'], 22, 'Campus Main Field'),
  ('Basketball Court 1', ARRAY['basketball'], 10, 'Sports Complex'),
  ('Basketball Court 2', ARRAY['basketball'], 10, 'Sports Complex'),
  ('Volleyball Court', ARRAY['volleyball'], 12, 'Sports Complex'),
  ('Running Route - Outside Campus', ARRAY['running'], 50, 'Outside EHTP Campus - Various Routes'),
  ('Game Room', ARRAY['uno', 'chess', 'poker'], 20, 'Student Center'),
  ('Card Game Area', ARRAY['uno', 'poker'], 15, 'Student Center'),
  ('Chess Room', ARRAY['chess'], 10, 'Student Center')
ON CONFLICT DO NOTHING;

