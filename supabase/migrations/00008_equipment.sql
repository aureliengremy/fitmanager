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
