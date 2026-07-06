-- ============================================
-- FITMANAGER V2 — COMPLETE DATABASE SETUP
-- ============================================
-- Generated from supabase/migrations/*.sql + seeds.
-- Run this entire file in the Supabase SQL Editor:
--   Dashboard > SQL Editor > New Query > Paste > Run
-- Source of truth = the numbered migration files; this is a convenience bundle.

-- ============================================
-- 00001_initial_schema.sql
-- ============================================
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


-- ============================================
-- 00002_programs_sessions.sql
-- ============================================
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


-- ============================================
-- 00003_clients_performance.sql
-- ============================================
-- Migration: 00003_clients_performance
-- Description: Create clients and performance_logs tables
-- Tables: clients, performance_logs

BEGIN;

-- ============================================
-- Clients Table
-- ============================================
-- Clients managed by coaches, can have invitation flow

CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  coach_id UUID NOT NULL REFERENCES coaches(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  invitation_token TEXT,
  invitation_expires_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'inactive')),
  last_activity_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at on modification
CREATE TRIGGER clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Index for coach's client list
CREATE INDEX idx_clients_coach_id ON clients(coach_id);

-- Index for user lookup (when client logs in)
CREATE INDEX idx_clients_user_id ON clients(user_id) WHERE user_id IS NOT NULL;

-- Index for invitation token lookup
CREATE INDEX idx_clients_invitation_token ON clients(invitation_token) WHERE invitation_token IS NOT NULL;

-- Index for email lookup (uniqueness within coach)
CREATE UNIQUE INDEX idx_clients_coach_email ON clients(coach_id, email);

-- Index for status filtering
CREATE INDEX idx_clients_status ON clients(coach_id, status);

COMMENT ON TABLE clients IS 'Clients managed by coaches';
COMMENT ON COLUMN clients.user_id IS 'Linked auth user - NULL until invitation accepted';
COMMENT ON COLUMN clients.invitation_token IS 'Token for client invitation link';
COMMENT ON COLUMN clients.invitation_expires_at IS 'Invitation expiration timestamp';
COMMENT ON COLUMN clients.status IS 'pending=invited, active=accepted, inactive=removed from active roster';
COMMENT ON COLUMN clients.last_activity_at IS 'Last workout completion timestamp';

-- ============================================
-- Performance Logs Table
-- ============================================
-- Individual set performance records for clients

CREATE TABLE performance_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  session_exercise_id UUID NOT NULL REFERENCES session_exercises(id) ON DELETE CASCADE,
  set_number INTEGER NOT NULL CHECK (set_number > 0),
  weight_kg NUMERIC(6,2),
  reps_completed INTEGER NOT NULL CHECK (reps_completed >= 0),
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for client's workout history
CREATE INDEX idx_performance_logs_client_id ON performance_logs(client_id, completed_at DESC);

-- Index for exercise performance lookup
CREATE INDEX idx_performance_logs_session_exercise ON performance_logs(session_exercise_id, completed_at DESC);

-- Index for recent activity queries
CREATE INDEX idx_performance_logs_completed_at ON performance_logs(completed_at DESC);

COMMENT ON TABLE performance_logs IS 'Individual set performance records for workout tracking';
COMMENT ON COLUMN performance_logs.set_number IS 'Set number within the exercise (1, 2, 3, etc.)';
COMMENT ON COLUMN performance_logs.weight_kg IS 'Weight used in kilograms - converted to lbs for display based on preference';
COMMENT ON COLUMN performance_logs.reps_completed IS 'Actual repetitions completed in this set';
COMMENT ON COLUMN performance_logs.completed_at IS 'When this set was completed';

COMMIT;


-- ============================================
-- 00004_rls_policies.sql
-- ============================================
-- Migration: 00004_rls_policies
-- Description: Implement Row Level Security policies for all tables
-- Implements: NFR-S4 (Coach data isolation), NFR-S5 (Client data isolation)

BEGIN;

-- ============================================
-- ENABLE RLS ON ALL TABLES
-- ============================================
-- RLS must be enabled for policies to take effect

ALTER TABLE coaches ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_logs ENABLE ROW LEVEL SECURITY;

-- ============================================
-- COACHES TABLE POLICIES
-- ============================================
-- Coach can only access their own record
-- coaches.id = auth.users.id (coach IS the auth user)

CREATE POLICY "coaches_select_own"
  ON coaches FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "coaches_update_own"
  ON coaches FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- INSERT handled by signup trigger (service role)
-- DELETE not allowed (account deactivation handled differently)

COMMENT ON POLICY "coaches_select_own" ON coaches IS 'Coach can only read their own profile';
COMMENT ON POLICY "coaches_update_own" ON coaches IS 'Coach can only update their own profile';

-- ============================================
-- EXERCISES TABLE POLICIES
-- ============================================
-- Read-only library accessible to all authenticated users
-- INSERT/UPDATE/DELETE only via service role (admin seeding)

CREATE POLICY "exercises_select_authenticated"
  ON exercises FOR SELECT
  TO authenticated
  USING (true);

COMMENT ON POLICY "exercises_select_authenticated" ON exercises IS 'All authenticated users can read exercise library';

-- ============================================
-- CLIENTS TABLE POLICIES
-- ============================================
-- Coaches: full CRUD on their own clients
-- Clients: can read their own record

-- Coach policies
CREATE POLICY "clients_coach_select"
  ON clients FOR SELECT
  USING (coach_id = auth.uid());

CREATE POLICY "clients_coach_insert"
  ON clients FOR INSERT
  WITH CHECK (coach_id = auth.uid());

CREATE POLICY "clients_coach_update"
  ON clients FOR UPDATE
  USING (coach_id = auth.uid())
  WITH CHECK (coach_id = auth.uid());

CREATE POLICY "clients_coach_delete"
  ON clients FOR DELETE
  USING (coach_id = auth.uid());

-- Client self-access policy
CREATE POLICY "clients_self_select"
  ON clients FOR SELECT
  USING (user_id = auth.uid());

COMMENT ON POLICY "clients_coach_select" ON clients IS 'Coach can read their own clients';
COMMENT ON POLICY "clients_coach_insert" ON clients IS 'Coach can create clients linked to themselves';
COMMENT ON POLICY "clients_coach_update" ON clients IS 'Coach can update their own clients';
COMMENT ON POLICY "clients_coach_delete" ON clients IS 'Coach can delete their own clients';
COMMENT ON POLICY "clients_self_select" ON clients IS 'Client can read their own record';

-- ============================================
-- PROGRAMS TABLE POLICIES
-- ============================================
-- Coaches: full CRUD on their own programs
-- Clients: can read programs from their coach (for assigned program access)

-- Coach policies
CREATE POLICY "programs_coach_select"
  ON programs FOR SELECT
  USING (coach_id = auth.uid());

CREATE POLICY "programs_coach_insert"
  ON programs FOR INSERT
  WITH CHECK (coach_id = auth.uid());

CREATE POLICY "programs_coach_update"
  ON programs FOR UPDATE
  USING (coach_id = auth.uid())
  WITH CHECK (coach_id = auth.uid());

CREATE POLICY "programs_coach_delete"
  ON programs FOR DELETE
  USING (coach_id = auth.uid());

-- Client can read programs from their coach
-- Note: Full program assignment (client→specific program) will be added in Epic 5
CREATE POLICY "programs_client_select"
  ON programs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.user_id = auth.uid()
      AND clients.coach_id = programs.coach_id
    )
  );

COMMENT ON POLICY "programs_coach_select" ON programs IS 'Coach can read their own programs';
COMMENT ON POLICY "programs_coach_insert" ON programs IS 'Coach can create programs';
COMMENT ON POLICY "programs_coach_update" ON programs IS 'Coach can update their own programs';
COMMENT ON POLICY "programs_coach_delete" ON programs IS 'Coach can soft-delete their own programs';
COMMENT ON POLICY "programs_client_select" ON programs IS 'Client can read programs from their coach';

-- ============================================
-- WORKOUT_SESSIONS TABLE POLICIES
-- ============================================
-- Access cascades from program ownership

-- Coach policies via program ownership
CREATE POLICY "workout_sessions_coach_select"
  ON workout_sessions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM programs
      WHERE programs.id = workout_sessions.program_id
      AND programs.coach_id = auth.uid()
    )
  );

CREATE POLICY "workout_sessions_coach_insert"
  ON workout_sessions FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM programs
      WHERE programs.id = workout_sessions.program_id
      AND programs.coach_id = auth.uid()
    )
  );

CREATE POLICY "workout_sessions_coach_update"
  ON workout_sessions FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM programs
      WHERE programs.id = workout_sessions.program_id
      AND programs.coach_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM programs
      WHERE programs.id = workout_sessions.program_id
      AND programs.coach_id = auth.uid()
    )
  );

CREATE POLICY "workout_sessions_coach_delete"
  ON workout_sessions FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM programs
      WHERE programs.id = workout_sessions.program_id
      AND programs.coach_id = auth.uid()
    )
  );

-- Client can read sessions from their coach's programs
CREATE POLICY "workout_sessions_client_select"
  ON workout_sessions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM programs
      JOIN clients ON clients.coach_id = programs.coach_id
      WHERE programs.id = workout_sessions.program_id
      AND clients.user_id = auth.uid()
    )
  );

COMMENT ON POLICY "workout_sessions_coach_select" ON workout_sessions IS 'Coach can read sessions in their programs';
COMMENT ON POLICY "workout_sessions_coach_insert" ON workout_sessions IS 'Coach can add sessions to their programs';
COMMENT ON POLICY "workout_sessions_coach_update" ON workout_sessions IS 'Coach can update sessions in their programs';
COMMENT ON POLICY "workout_sessions_coach_delete" ON workout_sessions IS 'Coach can delete sessions from their programs';
COMMENT ON POLICY "workout_sessions_client_select" ON workout_sessions IS 'Client can read sessions from their assigned coach';

-- ============================================
-- SESSION_EXERCISES TABLE POLICIES
-- ============================================
-- Access cascades from session → program ownership

-- Coach policies via session → program ownership
CREATE POLICY "session_exercises_coach_select"
  ON session_exercises FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM workout_sessions
      JOIN programs ON programs.id = workout_sessions.program_id
      WHERE workout_sessions.id = session_exercises.session_id
      AND programs.coach_id = auth.uid()
    )
  );

CREATE POLICY "session_exercises_coach_insert"
  ON session_exercises FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM workout_sessions
      JOIN programs ON programs.id = workout_sessions.program_id
      WHERE workout_sessions.id = session_exercises.session_id
      AND programs.coach_id = auth.uid()
    )
  );

CREATE POLICY "session_exercises_coach_update"
  ON session_exercises FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM workout_sessions
      JOIN programs ON programs.id = workout_sessions.program_id
      WHERE workout_sessions.id = session_exercises.session_id
      AND programs.coach_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM workout_sessions
      JOIN programs ON programs.id = workout_sessions.program_id
      WHERE workout_sessions.id = session_exercises.session_id
      AND programs.coach_id = auth.uid()
    )
  );

CREATE POLICY "session_exercises_coach_delete"
  ON session_exercises FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM workout_sessions
      JOIN programs ON programs.id = workout_sessions.program_id
      WHERE workout_sessions.id = session_exercises.session_id
      AND programs.coach_id = auth.uid()
    )
  );

-- Client can read exercises from their coach's sessions
CREATE POLICY "session_exercises_client_select"
  ON session_exercises FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM workout_sessions
      JOIN programs ON programs.id = workout_sessions.program_id
      JOIN clients ON clients.coach_id = programs.coach_id
      WHERE workout_sessions.id = session_exercises.session_id
      AND clients.user_id = auth.uid()
    )
  );

COMMENT ON POLICY "session_exercises_coach_select" ON session_exercises IS 'Coach can read exercises in their sessions';
COMMENT ON POLICY "session_exercises_coach_insert" ON session_exercises IS 'Coach can add exercises to their sessions';
COMMENT ON POLICY "session_exercises_coach_update" ON session_exercises IS 'Coach can update exercises in their sessions';
COMMENT ON POLICY "session_exercises_coach_delete" ON session_exercises IS 'Coach can remove exercises from their sessions';
COMMENT ON POLICY "session_exercises_client_select" ON session_exercises IS 'Client can read exercises from their coach sessions';

-- ============================================
-- PERFORMANCE_LOGS TABLE POLICIES
-- ============================================
-- Clients: full CRUD on their own logs
-- Coaches: can read logs for their clients

-- Client policies - can only access logs for their own client record
CREATE POLICY "performance_logs_client_select"
  ON performance_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = performance_logs.client_id
      AND clients.user_id = auth.uid()
    )
  );

CREATE POLICY "performance_logs_client_insert"
  ON performance_logs FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = performance_logs.client_id
      AND clients.user_id = auth.uid()
    )
  );

CREATE POLICY "performance_logs_client_update"
  ON performance_logs FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = performance_logs.client_id
      AND clients.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = performance_logs.client_id
      AND clients.user_id = auth.uid()
    )
  );

CREATE POLICY "performance_logs_client_delete"
  ON performance_logs FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = performance_logs.client_id
      AND clients.user_id = auth.uid()
    )
  );

-- Coach can read performance logs for their clients
CREATE POLICY "performance_logs_coach_select"
  ON performance_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = performance_logs.client_id
      AND clients.coach_id = auth.uid()
    )
  );

COMMENT ON POLICY "performance_logs_client_select" ON performance_logs IS 'Client can read their own performance logs';
COMMENT ON POLICY "performance_logs_client_insert" ON performance_logs IS 'Client can log their own performance';
COMMENT ON POLICY "performance_logs_client_update" ON performance_logs IS 'Client can update their own performance logs';
COMMENT ON POLICY "performance_logs_client_delete" ON performance_logs IS 'Client can delete their own performance logs';
COMMENT ON POLICY "performance_logs_coach_select" ON performance_logs IS 'Coach can read performance logs for their clients';

-- ============================================
-- RLS POLICY SUMMARY
-- ============================================
--
-- TABLE              | COACH ACCESS                    | CLIENT ACCESS
-- -------------------|--------------------------------|---------------------------
-- coaches            | SELECT/UPDATE own record       | -
-- exercises          | SELECT all                     | SELECT all
-- clients            | FULL CRUD (own clients)        | SELECT self
-- programs           | FULL CRUD (own programs)       | SELECT (coach's programs)
-- workout_sessions   | FULL CRUD (via program)        | SELECT (via program)
-- session_exercises  | FULL CRUD (via session)        | SELECT (via session)
-- performance_logs   | SELECT (own clients' logs)     | FULL CRUD (own logs)
--
-- Notes:
-- - All policies use auth.uid() to identify the current user
-- - Coach identity: auth.uid() = coaches.id
-- - Client identity: auth.uid() = clients.user_id
-- - Cascading access uses EXISTS subqueries for security
-- - Service role bypasses all RLS (use for admin operations only)

COMMIT;


-- ============================================
-- 00005_client_program_assignment.sql
-- ============================================
-- Migration: 00005_client_program_assignment
-- Description: Add program assignment columns to clients table
-- Story: 5.1 - Assign Program to Client

BEGIN;

-- ============================================
-- Add Program Assignment to Clients
-- ============================================

-- Add program_id column for assigned program
ALTER TABLE clients
  ADD COLUMN program_id UUID REFERENCES programs(id) ON DELETE SET NULL;

-- Add program start date for scheduling
ALTER TABLE clients
  ADD COLUMN program_started_at TIMESTAMPTZ;

-- Index for finding clients by program
CREATE INDEX idx_clients_program_id ON clients(program_id) WHERE program_id IS NOT NULL;

-- Comments for documentation
COMMENT ON COLUMN clients.program_id IS 'Currently assigned workout program';
COMMENT ON COLUMN clients.program_started_at IS 'When the current program assignment started';

COMMIT;


-- ============================================
-- 00006_client_preferred_unit.sql
-- ============================================
-- Migration: Add preferred_unit to clients table
-- Allows clients to choose their weight unit (kg or lbs)

ALTER TABLE clients
  ADD COLUMN preferred_unit TEXT NOT NULL DEFAULT 'kg'
  CHECK (preferred_unit IN ('kg', 'lbs'));


-- ============================================
-- 00007_coach_custom_exercises.sql
-- ============================================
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


-- ============================================
-- 00008_equipment.sql
-- ============================================
-- Migration: Add equipment column to exercises table
-- Adds equipment type to categorize exercises by required equipment

ALTER TABLE exercises
ADD COLUMN equipment TEXT NOT NULL DEFAULT 'body_only'
CHECK (equipment IN (
  'body_only',
  'kettlebell',
  'pull_up_bar',
  'resistance_band',
  'dumbbell',
  'barbell',
  'bench',
  'rings',
  'parallettes',
  'jump_rope',
  'medicine_ball',
  'trx'
));

-- Update pull-up / bar-based exercises to pull_up_bar
UPDATE exercises SET equipment = 'pull_up_bar' WHERE name_en IN (
  'Pull-up',
  'Chin-up',
  'Wide Grip Pull-up',
  'Archer Pull-up',
  'Scapular Pull-up',
  'Negative Pull-up',
  'Commando Pull-up',
  'L-Sit Pull-up',
  'Muscle-up',
  'Chin-up Hold'
);


-- ============================================
-- 00009_exercise_videos.sql
-- ============================================
-- Migration: 00009_exercise_videos
-- Description: Add video and thumbnail URL columns to exercises table
-- Videos will be stored in Supabase Storage or an external CDN

BEGIN;

-- ============================================
-- Add video columns to exercises
-- ============================================
-- video_url: URL to the exercise demonstration video (MP4 H.264 recommended)
-- thumbnail_url: URL to a preview thumbnail image for the video

ALTER TABLE exercises
  ADD COLUMN video_url TEXT,
  ADD COLUMN thumbnail_url TEXT;

COMMENT ON COLUMN exercises.video_url IS 'URL to demonstration video (Supabase Storage or external CDN)';
COMMENT ON COLUMN exercises.thumbnail_url IS 'URL to video thumbnail image';

COMMIT;


-- ============================================
-- 00010_exercise_images.sql
-- ============================================
-- Migration: Add exercise_db_id for linking to free-exercise-db images
-- Images are served from GitHub: exercises/{id}/0.jpg and exercises/{id}/1.jpg
-- Alternating between the two creates a flip-book animation of the movement

BEGIN;

ALTER TABLE exercises
  ADD COLUMN exercise_db_id TEXT;

COMMENT ON COLUMN exercises.exercise_db_id IS 'ID from free-exercise-db (yuhonas/free-exercise-db). Used to construct image URLs for exercise demonstrations.';

-- Map exercises to their free-exercise-db IDs
UPDATE exercises SET exercise_db_id = 'Pushups' WHERE name_en = 'Push-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Push-Up_Wide' WHERE name_en = 'Wide Push-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Decline_Push-Up' WHERE name_en = 'Decline Push-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Incline_Push-Up' WHERE name_en = 'Incline Push-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Clock_Push-Up' WHERE name_en = 'Clock Push-Up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Single-Arm_Push-Up' WHERE name_en = 'Single-Arm Push-Up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Push_Up_to_Side_Plank' WHERE name_en = 'Push-Up to Side Plank' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Pullups' WHERE name_en = 'Pull-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Chin-Up' WHERE name_en = 'Chin-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Wide-Grip_Rear_Pull-Up' WHERE name_en = 'Wide Grip Pull-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Scapular_Pull-Up' WHERE name_en = 'Scapular Pull-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'V-Bar_Pullup' WHERE name_en = 'V-Bar Pull-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Superman' WHERE name_en = 'Superman' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Hyperextensions_Back_Extensions' WHERE name_en = 'Hyperextension' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Handstand_Push-Ups' WHERE name_en = 'Handstand Push-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Arm_Circles' WHERE name_en = 'Arm Circles' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Dips_-_Triceps_Version' WHERE name_en = 'Dips' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Bench_Dips' WHERE name_en = 'Bench Dips' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Push-Ups_-_Close_Triceps_Position' WHERE name_en = 'Close Grip Push-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Ring_Dips' WHERE name_en = 'Ring Dips' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Body_Tricep_Press' WHERE name_en = 'Body Tricep Press' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Body-Up' WHERE name_en = 'Body-Up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Plank' WHERE name_en = 'Plank' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Dead_Bug' WHERE name_en = 'Dead Bug' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Sit-Up' WHERE name_en = 'Sit-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Hanging_Leg_Raise' WHERE name_en = 'Hanging Leg Raise' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Mountain_Climbers' WHERE name_en = 'Mountain Climber' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Crunches' WHERE name_en = 'Crunches' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Reverse_Crunch' WHERE name_en = 'Reverse Crunch' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Russian_Twist' WHERE name_en = 'Russian Twist' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Oblique_Crunches' WHERE name_en = 'Oblique Crunches' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Cross-Body_Crunch' WHERE name_en = 'Cross-Body Crunch' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Hanging_Pike' WHERE name_en = 'Hanging Pike' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Tuck_Crunch' WHERE name_en = 'Tuck Crunch' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Leg_Pull-In' WHERE name_en = 'Leg Pull-In' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Spider_Crawl' WHERE name_en = 'Spider Crawl' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Bent-Knee_Hip_Raise' WHERE name_en = 'Bent-Knee Hip Raise' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Bodyweight_Squat' WHERE name_en = 'Squat' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Freehand_Jump_Squat' WHERE name_en = 'Jump Squat' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Butt_Lift_Bridge' WHERE name_en = 'Glute Bridge' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Single_Leg_Glute_Bridge' WHERE name_en = 'Single Leg Glute Bridge' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Flutter_Kicks' WHERE name_en = 'Flutter Kicks' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Glute_Kickback' WHERE name_en = 'Glute Kickback' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Natural_Glute_Ham_Raise' WHERE name_en = 'Natural Glute Ham Raise' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Knee_Tuck_Jump' WHERE name_en = 'Knee Tuck Jump' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Split_Jump' WHERE name_en = 'Split Jump' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Bench_Jump' WHERE name_en = 'Bench Jump' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Standing_Long_Jump' WHERE name_en = 'Standing Long Jump' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Star_Jump' WHERE name_en = 'Star Jump' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Lateral_Bound' WHERE name_en = 'Lateral Bound' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Inchworm' WHERE name_en = 'Inchworm' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'One-Arm_Kettlebell_Swings' WHERE name_en = 'Kettlebell Swing' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Goblet_Squat' WHERE name_en = 'Goblet Squat' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Kettlebell_Turkish_Get-Up_Lunge_style' WHERE name_en = 'Turkish Get-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Double_Kettlebell_Snatch' WHERE name_en = 'Kettlebell Snatch' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Kettlebell_Windmill' WHERE name_en = 'Kettlebell Windmill' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Kettlebell_Figure_8' WHERE name_en = 'Kettlebell Figure 8' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Kettlebell_Thruster' WHERE name_en = 'Kettlebell Thruster' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Alternating_Kettlebell_Row' WHERE name_en = 'Kettlebell Row' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Face_Pull' WHERE name_en = 'Band Face Pull' AND coach_id IS NULL;

COMMIT;


-- ============================================
-- 00011_exercise_reports.sql
-- ============================================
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


-- ============================================
-- 00012_exercise_images_extended.sql
-- ============================================
-- Migration: Extend exercise_db_id coverage with additional free-exercise-db mappings
-- Follow-up to 00010_exercise_images.sql. Only exercises whose free-exercise-db
-- entry genuinely depicts the same (or near-identical) movement are mapped here.
-- Exercises with no faithful match are intentionally left NULL — a wrong
-- illustration is worse than none, and the report feature covers edge cases.

BEGIN;

-- Chest
UPDATE exercises SET exercise_db_id = 'Plyo_Push-up' WHERE name_en = 'Clapping Push-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Push-Ups_-_Close_Triceps_Position' WHERE name_en = 'Diamond Push-up' AND coach_id IS NULL;

-- Back
UPDATE exercises SET exercise_db_id = 'Muscle_Up' WHERE name_en = 'Muscle-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Inverted_Row' WHERE name_en = 'Australian Pull-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Pullups' WHERE name_en = 'Negative Pull-up' AND coach_id IS NULL;

-- Arms
UPDATE exercises SET exercise_db_id = 'Chin-Up' WHERE name_en = 'Chin-up Hold' AND coach_id IS NULL;

-- Core
UPDATE exercises SET exercise_db_id = 'Side_Bridge' WHERE name_en = 'Side Plank' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Flat_Bench_Lying_Leg_Raise' WHERE name_en = 'Leg Raise' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Air_Bike' WHERE name_en = 'Bicycle Crunch' AND coach_id IS NULL;

-- Legs
UPDATE exercises SET exercise_db_id = 'Bodyweight_Walking_Lunge' WHERE name_en = 'Walking Lunge' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Step-up_with_Knee_Raise' WHERE name_en = 'Step-up' AND coach_id IS NULL;

-- Kettlebell
UPDATE exercises SET exercise_db_id = 'One-Arm_Kettlebell_Floor_Press' WHERE name_en = 'Kettlebell Floor Press' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Farmers_Walk' WHERE name_en = 'Kettlebell Farmers Walk' AND coach_id IS NULL;

-- Pull-up bar
UPDATE exercises SET exercise_db_id = 'Hanging_Leg_Raise' WHERE name_en = 'Hanging Knee Raise' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Muscle_Up' WHERE name_en = 'Bar Muscle-up' AND coach_id IS NULL;

-- Resistance band
UPDATE exercises SET exercise_db_id = 'Band_Pull_Apart' WHERE name_en = 'Band Pull-apart' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Squats_-_With_Bands' WHERE name_en = 'Banded Squat' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Band_Assisted_Pull-Up' WHERE name_en = 'Band-Assisted Pull-up' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Monster_Walk' WHERE name_en = 'Banded Lateral Walk' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Band_Good_Morning' WHERE name_en = 'Banded Good Morning' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Pallof_Press' WHERE name_en = 'Banded Pallof Press' AND coach_id IS NULL;
UPDATE exercises SET exercise_db_id = 'Triceps_Pushdown' WHERE name_en = 'Banded Tricep Pushdown' AND coach_id IS NULL;

COMMIT;


-- ============================================
-- 00013_invitation_token_unique.sql
-- ============================================
-- Migration: 00013_invitation_token_unique
-- Description: Enforce uniqueness of invitation tokens at the database level.
-- A partial unique index: NULL tokens (already-accepted invitations) are exempt.

BEGIN;

CREATE UNIQUE INDEX IF NOT EXISTS idx_clients_invitation_token_unique
  ON clients(invitation_token)
  WHERE invitation_token IS NOT NULL;

COMMIT;


-- ============================================
-- SEED: seed.sql (95 bodyweight exercises)
-- ============================================
-- Seed file for FitManager v2
-- Story 2.1: Seed Exercise Library Data
-- Populates the exercises table with 60+ bodyweight exercises

-- Clear existing exercises (for re-seeding)
TRUNCATE TABLE exercises CASCADE;

-- ============================================
-- CHEST EXERCISES (10)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('Push-up', 'Pompe',
 'Classic push-up. Start in plank position, lower chest to ground, push back up. Keep core tight and body straight.',
 'Pompe classique. Partez en position de planche, descendez la poitrine vers le sol, remontez. Gardez les abdos contractés et le corps droit.',
 'chest', 'beginner'),

('Diamond Push-up', 'Pompe diamant',
 'Push-up with hands close together forming a diamond shape. Targets triceps and inner chest.',
 'Pompe avec les mains rapprochées formant un losange. Cible les triceps et l''intérieur des pectoraux.',
 'chest', 'intermediate'),

('Wide Push-up', 'Pompe large',
 'Push-up with hands placed wider than shoulder-width. Emphasizes chest stretch and outer pecs.',
 'Pompe avec les mains placées plus larges que les épaules. Accentue l''étirement et les pectoraux externes.',
 'chest', 'beginner'),

('Archer Push-up', 'Pompe archer',
 'Wide push-up where you shift weight to one arm while extending the other. Great for building one-arm push-up strength.',
 'Pompe large où vous transférez le poids sur un bras en étendant l''autre. Excellent pour développer la force vers la pompe à un bras.',
 'chest', 'advanced'),

('Decline Push-up', 'Pompe déclinée',
 'Push-up with feet elevated on a bench or step. Increases upper chest and shoulder activation.',
 'Pompe avec les pieds surélevés sur un banc ou une marche. Augmente l''activation du haut des pectoraux et des épaules.',
 'chest', 'intermediate'),

('Incline Push-up', 'Pompe inclinée',
 'Push-up with hands elevated on a bench or step. Easier variation, good for beginners.',
 'Pompe avec les mains surélevées sur un banc ou une marche. Variante plus facile, idéale pour les débutants.',
 'chest', 'beginner'),

('Clapping Push-up', 'Pompe claquée',
 'Explosive push-up where you push off the ground and clap hands before landing. Builds power.',
 'Pompe explosive où vous poussez du sol et claquez des mains avant d''atterrir. Développe la puissance.',
 'chest', 'advanced'),

('Pike Push-up', 'Pompe pike',
 'Push-up in an inverted V position. Targets shoulders and upper chest. Progression to handstand push-up.',
 'Pompe en position de V inversé. Cible les épaules et le haut des pectoraux. Progression vers la pompe en équilibre.',
 'chest', 'intermediate'),

('Pseudo Planche Push-up', 'Pompe pseudo planche',
 'Push-up with hands positioned near the hips, leaning forward. Advanced chest and shoulder exercise.',
 'Pompe avec les mains positionnées près des hanches, penché en avant. Exercice avancé pour poitrine et épaules.',
 'chest', 'advanced'),

('Staggered Push-up', 'Pompe décalée',
 'Push-up with one hand forward and one back. Works each side differently. Alternate sides.',
 'Pompe avec une main en avant et une en arrière. Travaille chaque côté différemment. Alternez les côtés.',
 'chest', 'intermediate');

-- ============================================
-- BACK EXERCISES (10)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('Pull-up', 'Traction',
 'Hang from bar with overhand grip, pull chin above bar. The king of back exercises.',
 'Suspendez-vous à une barre en prise pronation, tirez le menton au-dessus de la barre. Le roi des exercices pour le dos.',
 'back', 'intermediate'),

('Chin-up', 'Traction supination',
 'Pull-up with underhand (supinated) grip. More bicep involvement, slightly easier than pull-ups.',
 'Traction en prise supination (paumes vers vous). Plus de biceps impliqués, légèrement plus facile que les tractions.',
 'back', 'intermediate'),

('Wide Grip Pull-up', 'Traction prise large',
 'Pull-up with hands placed wider than shoulders. Emphasizes lats and creates a wider back.',
 'Traction avec les mains plus larges que les épaules. Accentue les dorsaux et crée un dos plus large.',
 'back', 'intermediate'),

('Australian Pull-up', 'Rowing inversé',
 'Inverted row under a low bar. Feet on ground, pull chest to bar. Great for beginners.',
 'Rowing inversé sous une barre basse. Pieds au sol, tirez la poitrine vers la barre. Excellent pour les débutants.',
 'back', 'beginner'),

('Archer Pull-up', 'Traction archer',
 'Wide grip pull-up where you pull toward one hand while extending the other arm.',
 'Traction prise large où vous tirez vers une main en étendant l''autre bras.',
 'back', 'advanced'),

('Scapular Pull-up', 'Traction scapulaire',
 'Hang from bar and pull shoulders down without bending elbows. Activates lats and scapula.',
 'Suspendez-vous à la barre et tirez les épaules vers le bas sans plier les coudes. Active les dorsaux et les omoplates.',
 'back', 'beginner'),

('Negative Pull-up', 'Traction négative',
 'Jump to top position, slowly lower yourself down over 3-5 seconds. Builds pull-up strength.',
 'Sautez en position haute, descendez lentement en 3-5 secondes. Développe la force pour les tractions.',
 'back', 'beginner'),

('Commando Pull-up', 'Traction commando',
 'Pull-up with hands in line (one in front of other). Pull head to alternate sides of bar.',
 'Traction avec les mains alignées (une devant l''autre). Tirez la tête de chaque côté de la barre.',
 'back', 'intermediate'),

('L-Sit Pull-up', 'Traction en L',
 'Pull-up while holding legs straight out in front. Combines back and core work.',
 'Traction en maintenant les jambes droites devant vous. Combine travail du dos et des abdos.',
 'back', 'advanced'),

('Muscle-up', 'Muscle-up',
 'Explosive pull-up transitioning above the bar into a dip position. Ultimate upper body exercise.',
 'Traction explosive transitionnant au-dessus de la barre vers une position de dips. Exercice ultime du haut du corps.',
 'back', 'advanced');

-- ============================================
-- SHOULDERS EXERCISES (8)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('Pike Push-up', 'Pompe pike',
 'Inverted V position push-up targeting shoulders. Progression toward handstand push-up.',
 'Pompe en position de V inversé ciblant les épaules. Progression vers la pompe en équilibre.',
 'shoulders', 'intermediate'),

('Wall Handstand Hold', 'Équilibre au mur',
 'Hold a handstand position against a wall. Builds shoulder strength and stability.',
 'Maintenez une position d''équilibre contre un mur. Développe la force et la stabilité des épaules.',
 'shoulders', 'intermediate'),

('Handstand Push-up', 'Pompe en équilibre',
 'Push-up in handstand position against wall. Advanced shoulder pressing movement.',
 'Pompe en position d''équilibre contre un mur. Mouvement avancé de poussée des épaules.',
 'shoulders', 'advanced'),

('Shoulder Tap', 'Toucher d''épaule',
 'In push-up position, lift one hand to tap opposite shoulder. Core and shoulder stability.',
 'En position de pompe, levez une main pour toucher l''épaule opposée. Stabilité du tronc et des épaules.',
 'shoulders', 'beginner'),

('Hindu Push-up', 'Pompe hindoue',
 'Flow from downward dog through push-up to upward dog. Dynamic shoulder and chest exercise.',
 'Enchaînez du chien tête en bas à travers la pompe vers le chien tête en haut. Exercice dynamique épaules et poitrine.',
 'shoulders', 'intermediate'),

('Wall Walk', 'Marche au mur',
 'Start in push-up position, walk feet up wall and hands toward wall. Build to handstand.',
 'Commencez en position de pompe, marchez les pieds sur le mur et les mains vers le mur. Progressez vers l''équilibre.',
 'shoulders', 'intermediate'),

('Prone Y Raise', 'Élévation Y au sol',
 'Lie face down, raise arms in Y shape. Targets rear deltoids and upper back.',
 'Allongé face au sol, levez les bras en forme de Y. Cible les deltoïdes arrière et le haut du dos.',
 'shoulders', 'beginner'),

('Arm Circles', 'Cercles de bras',
 'Extend arms and make circles. Great for shoulder warm-up and mobility.',
 'Étendez les bras et faites des cercles. Excellent pour l''échauffement et la mobilité des épaules.',
 'shoulders', 'beginner');

-- ============================================
-- ARMS EXERCISES (8)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('Dips', 'Dips',
 'Lower and push body between parallel bars. Excellent tricep and chest builder.',
 'Descendez et poussez le corps entre des barres parallèles. Excellent pour triceps et pectoraux.',
 'arms', 'intermediate'),

('Bench Dips', 'Dips sur banc',
 'Dips with hands on bench behind you, feet on ground. Beginner tricep exercise.',
 'Dips avec les mains sur un banc derrière vous, pieds au sol. Exercice débutant pour les triceps.',
 'arms', 'beginner'),

('Korean Dips', 'Dips coréens',
 'Dips with bar behind you instead of at sides. Advanced variation.',
 'Dips avec la barre derrière vous au lieu de sur les côtés. Variante avancée.',
 'arms', 'advanced'),

('Close Grip Push-up', 'Pompe prise serrée',
 'Push-up with hands close together. Emphasizes triceps over chest.',
 'Pompe avec les mains rapprochées. Accentue les triceps plutôt que les pectoraux.',
 'arms', 'beginner'),

('Tricep Extension', 'Extension triceps',
 'From push-up position, lower forearms to ground and push back up. Isolates triceps.',
 'Depuis la position de pompe, descendez les avant-bras au sol et remontez. Isole les triceps.',
 'arms', 'intermediate'),

('Bodyweight Bicep Curl', 'Curl biceps poids du corps',
 'Using a low bar or TRX, curl body up by bending elbows. Bicep focused.',
 'Avec une barre basse ou TRX, tirez le corps en pliant les coudes. Centré sur les biceps.',
 'arms', 'intermediate'),

('Chin-up Hold', 'Maintien traction supination',
 'Hold the top position of a chin-up. Isometric bicep and back exercise.',
 'Maintenez la position haute d''une traction supination. Exercice isométrique biceps et dos.',
 'arms', 'beginner'),

('Ring Dips', 'Dips aux anneaux',
 'Dips performed on gymnastic rings. Adds instability for increased difficulty.',
 'Dips effectués sur des anneaux de gymnastique. L''instabilité augmente la difficulté.',
 'arms', 'advanced');

-- ============================================
-- CORE EXERCISES (12)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('Plank', 'Planche',
 'Hold push-up position on forearms. Keep body straight. Core stability foundation.',
 'Maintenez la position de pompe sur les avant-bras. Gardez le corps droit. Base de stabilité du tronc.',
 'core', 'beginner'),

('Side Plank', 'Planche latérale',
 'Hold body sideways on one forearm. Works obliques and hip stability.',
 'Maintenez le corps sur le côté sur un avant-bras. Travaille les obliques et la stabilité des hanches.',
 'core', 'beginner'),

('Hollow Body Hold', 'Maintien corps creux',
 'Lie on back, lift shoulders and legs off ground, hold. Gymnastic core exercise.',
 'Allongé sur le dos, soulevez épaules et jambes du sol, maintenez. Exercice de gymnastique pour les abdos.',
 'core', 'intermediate'),

('Dead Bug', 'Insecte mort',
 'Lie on back, extend opposite arm and leg while keeping lower back flat.',
 'Allongé sur le dos, étendez bras et jambe opposés en gardant le bas du dos plat.',
 'core', 'beginner'),

('Sit-up', 'Relevé de buste',
 'Lie on back, knees bent, curl torso up to sitting position.',
 'Allongé sur le dos, genoux pliés, enroulez le torse jusqu''à la position assise.',
 'core', 'beginner'),

('Bicycle Crunch', 'Crunch bicyclette',
 'Lie on back, alternate touching elbow to opposite knee in cycling motion.',
 'Allongé sur le dos, alternez le toucher du coude au genou opposé en mouvement de vélo.',
 'core', 'beginner'),

('Leg Raise', 'Relevé de jambes',
 'Lie on back, raise straight legs to vertical, lower with control.',
 'Allongé sur le dos, levez les jambes tendues à la verticale, descendez avec contrôle.',
 'core', 'intermediate'),

('Hanging Leg Raise', 'Relevé de jambes suspendu',
 'Hang from bar, raise legs to horizontal or higher. Advanced core exercise.',
 'Suspendu à une barre, levez les jambes à l''horizontale ou plus haut. Exercice avancé pour les abdos.',
 'core', 'advanced'),

('L-Sit', 'L-Sit',
 'Support body on hands with legs extended horizontally. Intense core and hip flexor work.',
 'Soutenez le corps sur les mains avec les jambes étendues horizontalement. Travail intense des abdos et fléchisseurs.',
 'core', 'advanced'),

('Mountain Climber', 'Grimpeur',
 'From push-up position, alternate driving knees toward chest rapidly.',
 'Depuis la position de pompe, alternez en ramenant rapidement les genoux vers la poitrine.',
 'core', 'beginner'),

('Plank to Push-up', 'Planche vers pompe',
 'Transition from forearm plank to push-up position and back. Core and arm endurance.',
 'Passez de la planche sur avant-bras à la position de pompe et retour. Endurance des abdos et des bras.',
 'core', 'intermediate'),

('Dragon Flag', 'Drapeau dragon',
 'Lie on bench, hold behind head, raise entire body vertically. Elite core exercise.',
 'Allongé sur un banc, tenez derrière la tête, levez tout le corps verticalement. Exercice élite pour les abdos.',
 'core', 'advanced');

-- ============================================
-- LEGS EXERCISES (12)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('Squat', 'Squat',
 'Stand, lower hips back and down as if sitting, stand back up. Fundamental leg exercise.',
 'Debout, descendez les hanches en arrière et vers le bas comme pour s''asseoir, remontez. Exercice fondamental des jambes.',
 'legs', 'beginner'),

('Jump Squat', 'Squat sauté',
 'Squat down then explosively jump up. Land softly and repeat.',
 'Descendez en squat puis sautez explosif. Atterrissez doucement et répétez.',
 'legs', 'intermediate'),

('Pistol Squat', 'Squat pistolet',
 'Single leg squat with other leg extended forward. Advanced balance and strength.',
 'Squat sur une jambe avec l''autre jambe étendue devant. Équilibre et force avancés.',
 'legs', 'advanced'),

('Lunge', 'Fente',
 'Step forward, lower back knee toward ground, push back to start.',
 'Faites un pas en avant, descendez le genou arrière vers le sol, revenez au départ.',
 'legs', 'beginner'),

('Walking Lunge', 'Fente marchée',
 'Lunge forward, bring back foot forward into next lunge. Walking pattern.',
 'Fente en avant, amenez le pied arrière vers l''avant pour la prochaine fente. Mouvement de marche.',
 'legs', 'beginner'),

('Bulgarian Split Squat', 'Squat bulgare',
 'Rear foot elevated on bench, lunge down on front leg. Single leg focus.',
 'Pied arrière surélevé sur un banc, descendez sur la jambe avant. Focus sur une jambe.',
 'legs', 'intermediate'),

('Calf Raise', 'Mollet debout',
 'Rise onto toes, lower with control. Can be done on edge of step for full range.',
 'Montez sur la pointe des pieds, descendez avec contrôle. Peut être fait sur le bord d''une marche pour l''amplitude complète.',
 'legs', 'beginner'),

('Single Leg Calf Raise', 'Mollet unipodal',
 'Calf raise on one leg. Increases difficulty and identifies imbalances.',
 'Mollet sur une jambe. Augmente la difficulté et identifie les déséquilibres.',
 'legs', 'intermediate'),

('Glute Bridge', 'Pont fessier',
 'Lie on back, feet flat, lift hips toward ceiling. Targets glutes and hamstrings.',
 'Allongé sur le dos, pieds à plat, levez les hanches vers le plafond. Cible les fessiers et ischio-jambiers.',
 'legs', 'beginner'),

('Single Leg Glute Bridge', 'Pont fessier unipodal',
 'Glute bridge with one leg extended. Increases glute activation.',
 'Pont fessier avec une jambe étendue. Augmente l''activation des fessiers.',
 'legs', 'intermediate'),

('Step-up', 'Step-up',
 'Step onto elevated surface, drive through heel, step down. Functional leg strength.',
 'Montez sur une surface surélevée, poussez sur le talon, redescendez. Force fonctionnelle des jambes.',
 'legs', 'beginner'),

('Shrimp Squat', 'Squat crevette',
 'Single leg squat holding rear foot behind. Advanced single leg exercise.',
 'Squat sur une jambe en tenant le pied arrière derrière. Exercice avancé sur une jambe.',
 'legs', 'advanced');

-- ============================================
-- FULL BODY EXERCISES (8)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('Burpee', 'Burpee',
 'From standing, drop to push-up, perform push-up, jump feet to hands, jump up with arms overhead.',
 'Debout, descendez en pompe, faites une pompe, sautez les pieds vers les mains, sautez bras en l''air.',
 'full_body', 'intermediate'),

('Bear Crawl', 'Marche de l''ours',
 'Crawl forward on hands and feet with knees hovering. Full body coordination and endurance.',
 'Rampez en avant sur les mains et les pieds avec les genoux au-dessus du sol. Coordination et endurance de tout le corps.',
 'full_body', 'beginner'),

('Inchworm', 'Chenille',
 'From standing, walk hands out to push-up position, walk feet to hands, stand. Stretches hamstrings.',
 'Debout, marchez les mains jusqu''à la position de pompe, marchez les pieds vers les mains, levez-vous. Étire les ischio-jambiers.',
 'full_body', 'beginner'),

('Jumping Jack', 'Jumping Jack',
 'Jump feet wide while raising arms overhead, jump back to start. Classic cardio movement.',
 'Sautez les pieds écartés en levant les bras, revenez au départ. Mouvement cardio classique.',
 'full_body', 'beginner'),

('High Knees', 'Montées de genoux',
 'Run in place bringing knees high toward chest. Cardio and hip flexor engagement.',
 'Courez sur place en amenant les genoux haut vers la poitrine. Cardio et engagement des fléchisseurs.',
 'full_body', 'beginner'),

('Squat Thrust', 'Squat thrust',
 'From standing, squat down, jump feet back to plank, jump feet to hands, stand. Burpee without push-up and jump.',
 'Debout, descendez en squat, sautez les pieds en planche, sautez les pieds vers les mains, levez-vous. Burpee sans pompe ni saut.',
 'full_body', 'intermediate'),

('Turkish Get-up', 'Relevé turc',
 'Complex movement from lying to standing while holding weight overhead. Full body coordination.',
 'Mouvement complexe de couché à debout en tenant un poids au-dessus. Coordination de tout le corps.',
 'full_body', 'advanced'),

('Sprawl', 'Sprawl',
 'Similar to burpee but kick legs back explosively and don''t do push-up. Wrestling/MMA movement.',
 'Similaire au burpee mais lancez les jambes en arrière explosif sans pompe. Mouvement de lutte/MMA.',
 'full_body', 'intermediate');

-- ============================================
-- ADDITIONAL CORE EXERCISES (from free-exercise-db)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('Crunches', 'Crunchs',
 'Lie on back with knees bent, curl shoulders off the ground. Classic abdominal isolation.',
 'Allongé sur le dos, genoux pliés, enroulez les épaules du sol. Isolation classique des abdominaux.',
 'core', 'beginner'),

('Reverse Crunch', 'Crunch inversé',
 'Lie on back, bring knees toward chest lifting hips off the ground. Targets lower abs.',
 'Allongé sur le dos, amenez les genoux vers la poitrine en décollant les hanches. Cible le bas des abdos.',
 'core', 'beginner'),

('Russian Twist', 'Rotation russe',
 'Seated with feet off the ground, rotate torso side to side. Works obliques and rotational strength.',
 'Assis pieds décollés du sol, tournez le torse de gauche à droite. Travaille les obliques et la rotation.',
 'core', 'intermediate'),

('Oblique Crunches', 'Crunchs obliques',
 'Side-lying crunch targeting the oblique muscles. Alternate sides for balance.',
 'Crunch allongé sur le côté ciblant les obliques. Alternez les côtés pour l''équilibre.',
 'core', 'beginner'),

('Cross-Body Crunch', 'Crunch croisé',
 'Crunch bringing opposite elbow to knee. Targets obliques with a twisting motion.',
 'Crunch en amenant le coude opposé au genou. Cible les obliques avec un mouvement de torsion.',
 'core', 'beginner'),

('Hanging Pike', 'Pike suspendu',
 'Hang from bar, raise straight legs to touch the bar. Extreme core strength exercise.',
 'Suspendu à une barre, levez les jambes tendues jusqu''à toucher la barre. Exercice de force extrême des abdos.',
 'core', 'advanced'),

('Tuck Crunch', 'Crunch groupé',
 'Simultaneously bring knees and shoulders together in a tucking motion. Full ab engagement.',
 'Amenez simultanément genoux et épaules l''un vers l''autre. Engagement complet des abdos.',
 'core', 'beginner'),

('Leg Pull-In', 'Tirage de jambes',
 'Seated on bench edge, extend legs out and pull knees to chest. Lower ab focus.',
 'Assis au bord d''un banc, étendez les jambes et ramenez les genoux à la poitrine. Focus bas des abdos.',
 'core', 'beginner'),

('Spider Crawl', 'Rampement araignée',
 'From plank position, bring knee to elbow on the same side while crawling forward.',
 'En position de planche, amenez le genou au coude du même côté en rampant vers l''avant.',
 'core', 'beginner'),

('Bent-Knee Hip Raise', 'Relevé de hanches genoux pliés',
 'Lie on back, raise hips off ground by contracting lower abs with knees bent.',
 'Allongé sur le dos, soulevez les hanches en contractant le bas des abdos, genoux pliés.',
 'core', 'beginner');

-- ============================================
-- ADDITIONAL BACK EXERCISES (from free-exercise-db)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('V-Bar Pull-up', 'Traction prise en V',
 'Pull-up using a V-bar attachment for a neutral close grip. Great for back thickness.',
 'Traction avec une prise en V neutre et serrée. Excellent pour l''épaisseur du dos.',
 'back', 'intermediate'),

('Superman', 'Superman',
 'Lie face down, simultaneously raise arms and legs off the ground. Strengthens lower back.',
 'Allongé face au sol, levez simultanément bras et jambes du sol. Renforce le bas du dos.',
 'back', 'beginner'),

('Hyperextension', 'Hyperextension',
 'Bend forward at the hips and raise torso back to straight. Lower back strengthening exercise.',
 'Penchez-vous en avant au niveau des hanches et relevez le torse. Exercice de renforcement du bas du dos.',
 'back', 'intermediate');

-- ============================================
-- ADDITIONAL LEGS EXERCISES (from free-exercise-db)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('Flutter Kicks', 'Battements de jambes',
 'Lie on back, alternate raising each leg in a small kicking motion. Works hip flexors and lower abs.',
 'Allongé sur le dos, alternez de petits battements de jambes. Travaille les fléchisseurs et le bas des abdos.',
 'legs', 'beginner'),

('Glute Kickback', 'Extension fessier',
 'On all fours, extend one leg straight back and up. Isolates the glutes.',
 'À quatre pattes, étendez une jambe droite vers l''arrière et le haut. Isole les fessiers.',
 'legs', 'beginner'),

('Natural Glute Ham Raise', 'Relevé fessier-ischio naturel',
 'Kneel with feet anchored, lower torso forward under control. Extreme hamstring exercise.',
 'À genoux pieds ancrés, descendez le torse vers l''avant sous contrôle. Exercice extrême pour les ischio-jambiers.',
 'legs', 'intermediate'),

('Knee Tuck Jump', 'Saut genoux poitrine',
 'Jump vertically and tuck knees to chest at peak height. Explosive power exercise.',
 'Sautez verticalement et ramenez les genoux à la poitrine en haut. Exercice de puissance explosive.',
 'legs', 'beginner'),

('Split Jump', 'Fente sautée',
 'From lunge position, jump and switch legs in the air. Plyometric leg power.',
 'Depuis une position de fente, sautez et changez de jambe en l''air. Puissance plyométrique des jambes.',
 'legs', 'intermediate'),

('Bench Jump', 'Saut sur banc',
 'Jump onto an elevated surface with both feet, step down and repeat. Lower body power.',
 'Sautez sur une surface surélevée à pieds joints, redescendez et répétez. Puissance du bas du corps.',
 'legs', 'intermediate'),

('Standing Long Jump', 'Saut en longueur debout',
 'Jump forward as far as possible from a standing position. Tests explosive leg power.',
 'Sautez le plus loin possible depuis la position debout. Teste la puissance explosive des jambes.',
 'legs', 'beginner'),

('Star Jump', 'Saut étoile',
 'Jump spreading arms and legs into a star shape at peak height.',
 'Sautez en écartant bras et jambes en forme d''étoile au point le plus haut.',
 'legs', 'beginner'),

('Lateral Bound', 'Bond latéral',
 'Jump sideways from one leg to the other. Builds lateral power and stability.',
 'Sautez latéralement d''une jambe à l''autre. Développe la puissance latérale et la stabilité.',
 'legs', 'beginner');

-- ============================================
-- ADDITIONAL ARMS EXERCISES (from free-exercise-db)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('Body Tricep Press', 'Extension triceps au sol',
 'From plank position, lower forearms to the ground and press back up. Bodyweight tricep isolation.',
 'En position de planche, descendez les avant-bras au sol et remontez. Isolation des triceps au poids du corps.',
 'arms', 'beginner'),

('Body-Up', 'Body-up',
 'From forearm plank, explosively push up to full arm plank. Tricep and shoulder power.',
 'De la planche sur avant-bras, poussez explosif vers la planche bras tendus. Puissance triceps et épaules.',
 'arms', 'intermediate');

-- ============================================
-- ADDITIONAL CHEST EXERCISES (from free-exercise-db)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('Clock Push-Up', 'Pompe horloge',
 'Perform push-ups moving hands around in a clock pattern. Hits chest from all angles.',
 'Faites des pompes en déplaçant les mains dans un mouvement d''horloge. Travaille la poitrine sous tous les angles.',
 'chest', 'intermediate'),

('Single-Arm Push-Up', 'Pompe à un bras',
 'Push-up performed on one arm. Requires extreme strength and stability.',
 'Pompe effectuée sur un seul bras. Demande une force et une stabilité extrêmes.',
 'chest', 'advanced'),

('Push-Up to Side Plank', 'Pompe vers planche latérale',
 'Perform a push-up then rotate into a side plank. Combines chest and core work.',
 'Faites une pompe puis tournez en planche latérale. Combine travail des pectoraux et des abdos.',
 'chest', 'intermediate');

-- ============================================
-- SUMMARY
-- ============================================
-- Total exercises: 95
-- Chest: 13
-- Back: 13
-- Shoulders: 8
-- Arms: 10
-- Core: 22
-- Legs: 21
-- Full Body: 8
-- (Additional 27 exercises from free-exercise-db, Unlicense)


-- ============================================
-- SEED: seed_equipment_exercises.sql (37 equipment exercises)
-- ============================================
-- Seed: Equipment-based exercises
-- Adds exercises for kettlebell, resistance_band, and additional pull_up_bar exercises
-- All bilingual (EN/FR)

-- ============================================================
-- KETTLEBELL EXERCISES (~15)
-- ============================================================
INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty, equipment) VALUES

('Kettlebell Swing', 'Swing kettlebell',
 'Explosive hip hinge swinging the kettlebell to shoulder height. Builds posterior chain power.',
 'Extension explosive des hanches en balançant le kettlebell à hauteur d''épaules. Développe la puissance de la chaîne postérieure.',
 'legs', 'beginner', 'kettlebell'),

('Goblet Squat', 'Squat goblet',
 'Squat holding a kettlebell at chest level. Great for learning squat form and building leg strength.',
 'Squat en tenant un kettlebell au niveau de la poitrine. Excellent pour apprendre la technique du squat et développer la force des jambes.',
 'legs', 'beginner', 'kettlebell'),

('Turkish Get-up', 'Relevé turc',
 'Rise from lying to standing while holding a kettlebell overhead. Full-body stability and mobility exercise.',
 'Passage de la position allongée à debout en tenant un kettlebell au-dessus de la tête. Exercice complet de stabilité et mobilité.',
 'full_body', 'advanced', 'kettlebell'),

('Kettlebell Clean & Press', 'Épaulé-jeté kettlebell',
 'Clean the kettlebell to rack position then press overhead. Combines power and pressing strength.',
 'Amenez le kettlebell en position rack puis poussez au-dessus de la tête. Combine puissance et force de poussée.',
 'shoulders', 'intermediate', 'kettlebell'),

('Kettlebell Snatch', 'Arraché kettlebell',
 'Swing the kettlebell from between the legs directly overhead in one motion. Explosive full-body exercise.',
 'Balancez le kettlebell entre les jambes directement au-dessus de la tête en un mouvement. Exercice explosif complet.',
 'full_body', 'advanced', 'kettlebell'),

('Kettlebell Windmill', 'Moulin kettlebell',
 'Hold kettlebell overhead while bending sideways to touch the floor. Improves shoulder stability and hip flexibility.',
 'Tenez le kettlebell au-dessus de la tête en vous penchant latéralement pour toucher le sol. Améliore la stabilité de l''épaule et la souplesse des hanches.',
 'core', 'intermediate', 'kettlebell'),

('Kettlebell Halo', 'Halo kettlebell',
 'Circle the kettlebell around your head. Excellent shoulder mobility and stability exercise.',
 'Faites tourner le kettlebell autour de votre tête. Excellent exercice de mobilité et stabilité des épaules.',
 'shoulders', 'beginner', 'kettlebell'),

('Kettlebell Figure 8', 'Figure 8 kettlebell',
 'Pass the kettlebell in a figure-8 pattern between and around the legs. Improves coordination and grip.',
 'Passez le kettlebell en dessinant un 8 entre et autour des jambes. Améliore la coordination et la prise.',
 'core', 'beginner', 'kettlebell'),

('Kettlebell Row', 'Rowing kettlebell',
 'Bent-over single-arm row with a kettlebell. Builds back thickness and grip strength.',
 'Rowing un bras penché en avant avec un kettlebell. Développe l''épaisseur du dos et la force de prise.',
 'back', 'beginner', 'kettlebell'),

('Kettlebell Goblet Lunge', 'Fente goblet kettlebell',
 'Forward or reverse lunge holding a kettlebell at chest level. Builds single-leg strength and balance.',
 'Fente avant ou arrière en tenant un kettlebell au niveau de la poitrine. Développe la force unilatérale et l''équilibre.',
 'legs', 'beginner', 'kettlebell'),

('Kettlebell Deadlift', 'Soulevé de terre kettlebell',
 'Hip hinge to lift one or two kettlebells from the floor. Fundamental posterior chain exercise.',
 'Flexion de hanches pour soulever un ou deux kettlebells du sol. Exercice fondamental de la chaîne postérieure.',
 'legs', 'beginner', 'kettlebell'),

('Kettlebell Thruster', 'Thruster kettlebell',
 'Combine a goblet squat with an overhead press in one fluid motion. High-intensity full-body exercise.',
 'Combinez un squat goblet avec un développé au-dessus de la tête en un mouvement fluide. Exercice complet haute intensité.',
 'full_body', 'intermediate', 'kettlebell'),

('Kettlebell Floor Press', 'Développé au sol kettlebell',
 'Press kettlebells from a lying position on the floor. Limits range of motion for shoulder-safe pressing.',
 'Poussez les kettlebells depuis une position allongée au sol. Limite l''amplitude pour un travail d''épaule sécuritaire.',
 'chest', 'beginner', 'kettlebell'),

('Kettlebell Renegade Row', 'Rowing renégat kettlebell',
 'In plank position on two kettlebells, row one at a time. Combines core stability with back work.',
 'En position de planche sur deux kettlebells, tirez un bras à la fois. Combine gainage et travail du dos.',
 'back', 'intermediate', 'kettlebell'),

('Kettlebell Farmers Walk', 'Marche du fermier kettlebell',
 'Walk while holding heavy kettlebells at your sides. Builds grip, core stability, and overall conditioning.',
 'Marchez en tenant des kettlebells lourds à vos côtés. Développe la prise, le gainage et le conditionnement général.',
 'full_body', 'beginner', 'kettlebell');


-- ============================================================
-- PULL-UP BAR EXERCISES (additional, beyond the ones updated from body_only)
-- ============================================================
INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty, equipment) VALUES

('Hanging Knee Raise', 'Relevé de genoux suspendu',
 'Hang from bar and raise knees to chest. Excellent lower ab exercise with grip work.',
 'Suspendez-vous à la barre et montez les genoux vers la poitrine. Excellent exercice pour les abdos inférieurs avec travail de prise.',
 'core', 'beginner', 'pull_up_bar'),

('Toes to Bar', 'Orteils à la barre',
 'Hang from bar and raise straight legs until toes touch the bar. Advanced core exercise.',
 'Suspendez-vous à la barre et montez les jambes tendues jusqu''à toucher la barre avec les orteils. Exercice abdominal avancé.',
 'core', 'advanced', 'pull_up_bar'),

('Skin the Cat', 'Tour du monde',
 'Hang from bar, tuck and rotate backwards through arms to full extension behind. Extreme shoulder mobility.',
 'Suspendez-vous, groupez-vous et tournez en arrière à travers les bras jusqu''à extension complète derrière. Mobilité extrême des épaules.',
 'shoulders', 'advanced', 'pull_up_bar'),

('Hanging Leg Raise', 'Relevé de jambes suspendu',
 'Hang from bar and raise straight legs to 90 degrees. Builds core strength and hip flexor endurance.',
 'Suspendez-vous à la barre et montez les jambes tendues à 90 degrés. Développe la force abdominale et l''endurance des fléchisseurs de hanches.',
 'core', 'intermediate', 'pull_up_bar'),

('Windshield Wiper', 'Essuie-glace suspendu',
 'Hang from bar with legs raised, rotate legs side to side like a windshield wiper. Advanced oblique work.',
 'Suspendu à la barre jambes levées, tournez les jambes de gauche à droite comme un essuie-glace. Travail avancé des obliques.',
 'core', 'advanced', 'pull_up_bar'),

('Dead Hang', 'Suspension passive',
 'Simply hang from the bar with straight arms. Builds grip endurance and decompresses the spine.',
 'Suspendez-vous simplement à la barre bras tendus. Développe l''endurance de prise et décompresse la colonne.',
 'back', 'beginner', 'pull_up_bar'),

('Active Hang', 'Suspension active',
 'Hang from bar and engage shoulders by pulling scapulae down and back. Builds scapular strength.',
 'Suspendez-vous à la barre et engagez les épaules en tirant les omoplates vers le bas et l''arrière. Développe la force scapulaire.',
 'back', 'beginner', 'pull_up_bar'),

('Typewriter Pull-up', 'Traction machine à écrire',
 'At the top of a pull-up, shift your body from side to side. Builds unilateral pulling strength.',
 'En haut d''une traction, déplacez votre corps de gauche à droite. Développe la force de traction unilatérale.',
 'back', 'advanced', 'pull_up_bar'),

('Hanging Oblique Knee Raise', 'Relevé de genoux oblique suspendu',
 'Hang from bar and raise knees to alternate sides. Targets obliques with hanging core work.',
 'Suspendez-vous à la barre et montez les genoux alternativement de chaque côté. Cible les obliques en suspension.',
 'core', 'intermediate', 'pull_up_bar'),

('Bar Muscle-up', 'Muscle-up à la barre',
 'Explosive pull-up transitioning above the bar into a straight bar dip. Ultimate calisthenics skill.',
 'Traction explosive transitionnant au-dessus de la barre vers un dips barre droite. Compétence ultime de callisthénie.',
 'full_body', 'advanced', 'pull_up_bar');


-- ============================================================
-- RESISTANCE BAND EXERCISES (~12)
-- ============================================================
INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty, equipment) VALUES

('Band Pull-apart', 'Écarté élastique',
 'Hold band at shoulder width and pull apart horizontally. Excellent for rear delts and posture.',
 'Tenez l''élastique à largeur d''épaules et écartez horizontalement. Excellent pour les deltoïdes postérieurs et la posture.',
 'shoulders', 'beginner', 'resistance_band'),

('Banded Squat', 'Squat avec élastique',
 'Squat with a resistance band around thighs or under feet. Adds resistance throughout the movement.',
 'Squat avec un élastique autour des cuisses ou sous les pieds. Ajoute de la résistance tout au long du mouvement.',
 'legs', 'beginner', 'resistance_band'),

('Band-Assisted Pull-up', 'Traction assistée élastique',
 'Loop band over pull-up bar and place foot in it for assistance. Helps build toward unassisted pull-ups.',
 'Accrochez l''élastique à la barre de traction et placez le pied dedans pour l''assistance. Aide à progresser vers les tractions sans aide.',
 'back', 'beginner', 'resistance_band'),

('Banded Push-up', 'Pompe avec élastique',
 'Perform push-ups with a band across the back for added resistance at the top.',
 'Effectuez des pompes avec un élastique dans le dos pour ajouter de la résistance en haut du mouvement.',
 'chest', 'intermediate', 'resistance_band'),

('Band Face Pull', 'Face pull élastique',
 'Pull band toward face with elbows high. Targets rear delts and external rotators for shoulder health.',
 'Tirez l''élastique vers le visage coudes hauts. Cible les deltoïdes postérieurs et les rotateurs externes pour la santé des épaules.',
 'shoulders', 'beginner', 'resistance_band'),

('Banded Lateral Walk', 'Marche latérale avec élastique',
 'Place band around ankles or knees and step sideways. Activates glute medius for hip stability.',
 'Placez l''élastique autour des chevilles ou des genoux et faites des pas latéraux. Active le moyen fessier pour la stabilité des hanches.',
 'legs', 'beginner', 'resistance_band'),

('Banded Good Morning', 'Good morning avec élastique',
 'Stand on band and loop behind neck, hinge at hips. Strengthens lower back and hamstrings.',
 'Tenez-vous sur l''élastique, passez-le derrière la nuque, fléchissez les hanches. Renforce le bas du dos et les ischio-jambiers.',
 'legs', 'beginner', 'resistance_band'),

('Banded Pallof Press', 'Pallof press avec élastique',
 'Anchor band at chest height, press out and resist rotation. Anti-rotation core exercise.',
 'Ancrez l''élastique à hauteur de poitrine, poussez devant vous et résistez à la rotation. Exercice anti-rotation du tronc.',
 'core', 'beginner', 'resistance_band'),

('Banded Bicep Curl', 'Curl biceps avec élastique',
 'Stand on band and curl handles up. Provides increasing resistance through the range of motion.',
 'Tenez-vous sur l''élastique et fléchissez les bras. Fournit une résistance croissante tout au long du mouvement.',
 'arms', 'beginner', 'resistance_band'),

('Banded Tricep Pushdown', 'Extension triceps avec élastique',
 'Anchor band overhead and push down to extend arms. Isolates triceps with constant tension.',
 'Ancrez l''élastique en hauteur et poussez vers le bas pour étendre les bras. Isole les triceps avec une tension constante.',
 'arms', 'beginner', 'resistance_band'),

('Banded Chest Fly', 'Écarté pectoral avec élastique',
 'Anchor band behind you and perform a fly motion. Targets chest with constant band tension.',
 'Ancrez l''élastique derrière vous et effectuez un mouvement d''écarté. Cible les pectoraux avec une tension constante.',
 'chest', 'beginner', 'resistance_band'),

('Banded Overhead Press', 'Développé militaire avec élastique',
 'Stand on band and press overhead. Progressive resistance through the pressing range.',
 'Tenez-vous sur l''élastique et poussez au-dessus de la tête. Résistance progressive tout au long de l''amplitude.',
 'shoulders', 'beginner', 'resistance_band');

