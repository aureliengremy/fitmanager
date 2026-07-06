import { describe, it, expect } from 'vitest';
import {
  MUSCLE_GROUPS,
  DIFFICULTIES,
  EQUIPMENT_SLUGS,
} from '@/lib/exercise-constants';

describe('exercise constants (single source of truth)', () => {
  it('matches the DB muscle_group values', () => {
    expect(MUSCLE_GROUPS).toEqual([
      'chest', 'back', 'shoulders', 'arms', 'core', 'legs', 'full_body',
    ]);
  });

  it('matches the DB difficulty values', () => {
    expect(DIFFICULTIES).toEqual(['beginner', 'intermediate', 'advanced']);
  });

  it('matches the DB equipment values (migration 00008)', () => {
    expect(EQUIPMENT_SLUGS).toEqual([
      'body_only', 'kettlebell', 'pull_up_bar', 'resistance_band',
      'dumbbell', 'barbell', 'bench', 'rings', 'parallettes',
      'jump_rope', 'medicine_ball', 'trx',
    ]);
  });

  it('has no duplicates', () => {
    for (const list of [MUSCLE_GROUPS, DIFFICULTIES, EQUIPMENT_SLUGS]) {
      expect(new Set(list).size).toBe(list.length);
    }
  });
});
