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
