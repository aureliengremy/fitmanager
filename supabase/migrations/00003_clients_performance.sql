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
