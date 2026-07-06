-- Migration: 00013_invitation_token_unique
-- Description: Enforce uniqueness of invitation tokens at the database level.
-- A partial unique index: NULL tokens (already-accepted invitations) are exempt.

CREATE UNIQUE INDEX IF NOT EXISTS idx_clients_invitation_token_unique
  ON clients(invitation_token)
  WHERE invitation_token IS NOT NULL;
