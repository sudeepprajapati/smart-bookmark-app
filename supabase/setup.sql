-- Smart Bookmark App - Database Setup SQL
-- Run this in your Supabase SQL Editor

-- Step 1: Enable UUID extension (if not already enabled)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Step 2: Create the bookmarks table
CREATE TABLE IF NOT EXISTS bookmarks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 3: Enable Row Level Security
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

-- Step 4: Create RLS Policies

-- Policy: Users can only SELECT their own bookmarks
DROP POLICY IF EXISTS "Users can select own bookmarks" ON bookmarks;
CREATE POLICY "Users can select own bookmarks"
ON bookmarks FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Policy: Users can only INSERT their own bookmarks
DROP POLICY IF EXISTS "Users can insert own bookmarks" ON bookmarks;
CREATE POLICY "Users can insert own bookmarks"
ON bookmarks FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Policy: Users can only DELETE their own bookmarks
DROP POLICY IF EXISTS "Users can delete own bookmarks" ON bookmarks;
CREATE POLICY "Users can delete own bookmarks"
ON bookmarks FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Step 5: Create an index for faster queries (optional but recommended)
CREATE INDEX IF NOT EXISTS idx_bookmarks_user_id ON bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_created_at ON bookmarks(created_at DESC);

-- Step 6: Enable Realtime for the bookmarks table
-- This allows real-time subscriptions to changes in the bookmarks table
ALTER PUBLICATION supabase_realtime ADD TABLE bookmarks;

-- Verification: Check that the table and policies were created correctly
-- SELECT * FROM pg_policies WHERE tablename = 'bookmarks';

-- Note: The uuid_generate_v4() function is provided by the uuid-ossp extension
-- If you encounter issues, make sure the extension is enabled
