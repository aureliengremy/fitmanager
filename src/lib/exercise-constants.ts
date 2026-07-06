// Single source of truth for exercise enum values.
// These mirror the DB CHECK constraints (migrations 00001 & 00008) —
// keep in sync if a migration adds a value.

export const MUSCLE_GROUPS = [
  'chest',
  'back',
  'shoulders',
  'arms',
  'core',
  'legs',
  'full_body',
] as const;

export const DIFFICULTIES = ['beginner', 'intermediate', 'advanced'] as const;

export const EQUIPMENT_SLUGS = [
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
  'trx',
] as const;

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];
export type Difficulty = (typeof DIFFICULTIES)[number];
export type EquipmentSlug = (typeof EQUIPMENT_SLUGS)[number];
