-- Migration: Exercise problem reports
-- Allows users to report issues with exercises (bad illustration, wrong name, etc.)

BEGIN;

CREATE TABLE exercise_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exercise_id UUID NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
  reporter_id UUID NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN ('unclear_illustration', 'wrong_name', 'wrong_description', 'wrong_muscle_group', 'other')
  ),
  description TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'dismissed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_exercise_reports_exercise_id ON exercise_reports(exercise_id);
CREATE INDEX idx_exercise_reports_status ON exercise_reports(status);

-- RLS
ALTER TABLE exercise_reports ENABLE ROW LEVEL SECURITY;

-- Authenticated users can create reports
CREATE POLICY "Authenticated users can create reports"
  ON exercise_reports FOR INSERT
  TO authenticated
  WITH CHECK (reporter_id = auth.uid());

-- Users can view their own reports
CREATE POLICY "Users can view own reports"
  ON exercise_reports FOR SELECT
  TO authenticated
  USING (reporter_id = auth.uid());

COMMIT;
