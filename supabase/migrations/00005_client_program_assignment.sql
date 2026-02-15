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
