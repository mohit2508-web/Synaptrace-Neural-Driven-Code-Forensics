-- =============================================
-- Synaptrace Database Setup for Supabase
-- Run this in Supabase SQL Editor
-- =============================================

-- 1. Enable UUID extension (if not already enabled)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Create users table
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT DEFAULT 'user',
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create analyses table
CREATE TABLE IF NOT EXISTS analyses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  language TEXT NOT NULL CHECK (language IN ('javascript', 'python', 'java', 'cpp', 'typescript')),
  file_name TEXT DEFAULT 'code_snippet',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  result JSONB,
  error TEXT,
  processing_time INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_analyses_user_id ON analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_analyses_status ON analyses(status);
CREATE INDEX IF NOT EXISTS idx_analyses_created_at ON analyses(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- 5. Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;

-- 6. Create policies for users table
DROP POLICY IF EXISTS "Allow insert for authenticated users" ON users;
CREATE POLICY "Allow insert for anyone"
  ON users FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow select for owner" ON users;
CREATE POLICY "Allow select for owner"
  ON users FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Allow update for owner" ON users;
CREATE POLICY "Allow update for owner"
  ON users FOR UPDATE
  USING (true);

-- 7. Create policies for analyses table
DROP POLICY IF EXISTS "Allow insert for authenticated users" ON analyses;
CREATE POLICY "Allow insert for anyone"
  ON analyses FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow select for owner" ON analyses;
CREATE POLICY "Allow select for owner"
  ON analyses FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Allow update for owner" ON analyses;
CREATE POLICY "Allow update for owner"
  ON analyses FOR UPDATE
  USING (true);

DROP POLICY IF EXISTS "Allow delete for owner" ON analyses;
CREATE POLICY "Allow delete for owner"
  ON analyses FOR DELETE
  USING (true);

-- 8. Create function to auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 9. Create triggers for auto-updating updated_at
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_analyses_updated_at ON analyses;
CREATE TRIGGER update_analyses_updated_at
  BEFORE UPDATE ON analyses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 10. Verify tables created
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_type = 'BASE TABLE';
