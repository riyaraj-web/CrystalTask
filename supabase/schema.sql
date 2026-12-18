-- Crystal People (Lite) Database Schema
-- Monthly performance reviews table

CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id TEXT NOT NULL,
  manager_id TEXT NOT NULL,
  month TEXT NOT NULL CHECK (month ~ '^\d{4}-\d{2}$'),
  output_quality SMALLINT NOT NULL CHECK (output_quality BETWEEN 1 AND 5),
  attendance SMALLINT NOT NULL CHECK (attendance BETWEEN 1 AND 5),
  teamwork SMALLINT NOT NULL CHECK (teamwork BETWEEN 1 AND 5),
  comment TEXT NOT NULL DEFAULT '',
  ai_assisted BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (employee_id, month)
);

-- Create index for common queries
CREATE INDEX IF NOT EXISTS idx_reviews_employee_month ON reviews(employee_id, month DESC);
CREATE INDEX IF NOT EXISTS idx_reviews_manager_month ON reviews(manager_id, month);

-- Enable Row Level Security
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- PROTOTYPE-ONLY POLICIES
-- In production, this would use Supabase Auth with auth.uid() to enforce
-- that managers can only see their team and employees can only see their own reviews.
-- Since this prototype uses hardcoded login without Supabase Auth, we allow
-- all operations for the anon role and enforce access control in the application layer.

-- Allow all SELECT operations
CREATE POLICY "Allow public read access" ON reviews
  FOR SELECT
  TO anon
  USING (true);

-- Allow all INSERT operations
CREATE POLICY "Allow public insert access" ON reviews
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Allow all UPDATE operations
CREATE POLICY "Allow public update access" ON reviews
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- Note: DELETE is not used in this application, so no policy is needed.
