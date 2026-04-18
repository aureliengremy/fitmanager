-- Migration: 00007_coach_custom_exercises
-- Description: Add coach_id to exercises table for coach-created custom exercises
-- NULL coach_id = global/seeded exercise, non-NULL = coach's custom exercise

BEGIN;

-- ============================================
-- Add coach_id column to exercises
-- ============================================
-- NULL means global exercise (seeded data), non-NULL means coach-created

ALTER TABLE exercises
  ADD COLUMN coach_id UUID REFERENCES coaches(id) ON DELETE CASCADE;

-- Index for filtering exercises by coach
CREATE INDEX idx_exercises_coach_id ON exercises(coach_id);

COMMENT ON COLUMN exercises.coach_id IS 'Coach who created this exercise. NULL = global/seeded exercise.';

-- ============================================
-- RLS Policies
-- ============================================

ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;

-- All authenticated users can view all exercises (global + custom)
CREATE POLICY "Authenticated users can view all exercises"
  ON exercises FOR SELECT
  TO authenticated
  USING (true);

-- Coaches can insert their own exercises
CREATE POLICY "Coaches can insert own exercises"
  ON exercises FOR INSERT
  TO authenticated
  WITH CHECK (coach_id = auth.uid());

-- Coaches can update only their own exercises
CREATE POLICY "Coaches can update own exercises"
  ON exercises FOR UPDATE
  TO authenticated
  USING (coach_id = auth.uid())
  WITH CHECK (coach_id = auth.uid());

-- Coaches can delete only their own exercises
CREATE POLICY "Coaches can delete own exercises"
  ON exercises FOR DELETE
  TO authenticated
  USING (coach_id = auth.uid());

COMMIT;
