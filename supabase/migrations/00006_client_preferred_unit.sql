-- Migration: Add preferred_unit to clients table
-- Allows clients to choose their weight unit (kg or lbs)

ALTER TABLE clients
  ADD COLUMN preferred_unit TEXT NOT NULL DEFAULT 'kg'
  CHECK (preferred_unit IN ('kg', 'lbs'));
