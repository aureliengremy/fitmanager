-- Migration: 00002_programs_sessions
-- Description: Create programs, workout_sessions, and session_exercises tables
-- Tables: programs, workout_sessions, session_exercises

BEGIN;

-- ============================================
-- Programs Table
-- ============================================
-- Workout programs created by coaches, can be assigned to clients

CREATE TABLE programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coach_id UUID NOT NULL REFERENCES coaches(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at on modification
CREATE TRIGGER programs_updated_at
  BEFORE UPDATE ON programs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Index for coach lookups (filtering programs by coach)
CREATE INDEX idx_programs_coach_id ON programs(coach_id);

-- Index for active programs (not deleted)
CREATE INDEX idx_programs_active ON programs(coach_id) WHERE is_deleted = FALSE;

COMMENT ON TABLE programs IS 'Workout programs created by coaches';
COMMENT ON COLUMN programs.is_deleted IS 'Soft delete flag - programs are never hard deleted';

-- ============================================
-- Workout Sessions Table
-- ============================================
-- Individual workout sessions within a program (e.g., "Day 1 - Push", "Day 2 - Pull")

CREATE TABLE workout_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  order_index INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at on modification
CREATE TRIGGER workout_sessions_updated_at
  BEFORE UPDATE ON workout_sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Index for program sessions lookup (ordered)
CREATE INDEX idx_workout_sessions_program_id ON workout_sessions(program_id, order_index);

COMMENT ON TABLE workout_sessions IS 'Individual workout sessions within a program';
COMMENT ON COLUMN workout_sessions.order_index IS 'Display order within the program';

-- ============================================
-- Session Exercises Table
-- ============================================
-- Exercises within a workout session with configuration

CREATE TABLE session_exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
  exercise_id UUID NOT NULL REFERENCES exercises(id) ON DELETE RESTRICT,
  order_index INTEGER NOT NULL,
  sets INTEGER NOT NULL DEFAULT 3 CHECK (sets > 0),
  target_reps INTEGER NOT NULL DEFAULT 10 CHECK (target_reps > 0),
  rest_seconds INTEGER NOT NULL DEFAULT 60 CHECK (rest_seconds >= 0),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at on modification
CREATE TRIGGER session_exercises_updated_at
  BEFORE UPDATE ON session_exercises
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Index for session exercises lookup (ordered)
CREATE INDEX idx_session_exercises_session_id ON session_exercises(session_id, order_index);

-- Index for exercise usage tracking
CREATE INDEX idx_session_exercises_exercise_id ON session_exercises(exercise_id);

COMMENT ON TABLE session_exercises IS 'Exercises within a workout session with configuration';
COMMENT ON COLUMN session_exercises.sets IS 'Number of sets to perform';
COMMENT ON COLUMN session_exercises.target_reps IS 'Target repetitions per set';
COMMENT ON COLUMN session_exercises.rest_seconds IS 'Rest time between sets in seconds';
COMMENT ON COLUMN session_exercises.notes IS 'Coach notes for the client about this exercise';

COMMIT;
