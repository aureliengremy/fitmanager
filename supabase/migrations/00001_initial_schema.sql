-- Migration: 00001_initial_schema
-- Description: Create coaches and exercises tables with timestamp trigger
-- Tables: coaches, exercises

BEGIN;

-- ============================================
-- Timestamp Trigger Function
-- ============================================
-- This function auto-updates the updated_at column on any row modification

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- ============================================
-- Coaches Table
-- ============================================
-- Coaches are users who create workout programs and manage clients
-- id references auth.users for authentication integration

CREATE TABLE coaches (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'fr')),
  preferred_unit TEXT NOT NULL DEFAULT 'kg' CHECK (preferred_unit IN ('kg', 'lbs')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at on modification
CREATE TRIGGER coaches_updated_at
  BEFORE UPDATE ON coaches
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Index for email lookups
CREATE INDEX idx_coaches_email ON coaches(email);

COMMENT ON TABLE coaches IS 'Fitness coaches who create programs and manage clients';
COMMENT ON COLUMN coaches.id IS 'References auth.users for authentication';
COMMENT ON COLUMN coaches.preferred_language IS 'UI language preference: en or fr';
COMMENT ON COLUMN coaches.preferred_unit IS 'Weight unit preference: kg or lbs';

-- ============================================
-- Exercises Table
-- ============================================
-- Pre-populated library of exercises with multilingual support

CREATE TABLE exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en TEXT NOT NULL,
  name_fr TEXT NOT NULL,
  description_en TEXT,
  description_fr TEXT,
  muscle_group TEXT NOT NULL CHECK (
    muscle_group IN ('chest', 'back', 'shoulders', 'arms', 'core', 'legs', 'full_body')
  ),
  difficulty TEXT NOT NULL CHECK (
    difficulty IN ('beginner', 'intermediate', 'advanced')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for filtering and searching
CREATE INDEX idx_exercises_muscle_group ON exercises(muscle_group);
CREATE INDEX idx_exercises_difficulty ON exercises(difficulty);
CREATE INDEX idx_exercises_name_en ON exercises(name_en);
CREATE INDEX idx_exercises_name_fr ON exercises(name_fr);

COMMENT ON TABLE exercises IS 'Exercise library with multilingual names and descriptions';
COMMENT ON COLUMN exercises.muscle_group IS 'Primary muscle group targeted';
COMMENT ON COLUMN exercises.difficulty IS 'Exercise difficulty level';

COMMIT;
