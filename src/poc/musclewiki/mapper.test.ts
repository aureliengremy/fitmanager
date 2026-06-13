import { describe, it, expect } from 'vitest';
import { mapDifficulty, mapEquipment, mapMuscleGroup, mapExercise } from './mapper';
import type { MwExercise } from './types';

describe('MuscleWiki -> FitManager mapper (POC)', () => {
  describe('mapDifficulty', () => {
    it('maps novice -> beginner with an info warning', () => {
      const { result, warning } = mapDifficulty('novice');
      expect(result).toBe('beginner');
      expect(warning?.severity).toBe('info');
    });

    it('passes through intermediate and advanced', () => {
      expect(mapDifficulty('intermediate').result).toBe('intermediate');
      expect(mapDifficulty('advanced').result).toBe('advanced');
    });

    it('defaults unknown values to beginner with a lossy warning', () => {
      const { result, warning } = mapDifficulty('elite');
      expect(result).toBe('beginner');
      expect(warning?.severity).toBe('lossy');
    });
  });

  describe('mapEquipment', () => {
    it('maps known categories', () => {
      expect(mapEquipment('barbell').result).toBe('barbell');
      expect(mapEquipment('body_only').result).toBe('body_only');
    });

    it('flags categories with no FitManager equivalent as unmappable', () => {
      const cable = mapEquipment('cable');
      expect(cable.result).toBeNull();
      expect(cable.warning?.severity).toBe('unmappable');

      expect(mapEquipment('machine').result).toBeNull();
    });
  });

  describe('mapMuscleGroup', () => {
    it('collapses a single granular muscle to its coarse group', () => {
      const { result, warnings } = mapMuscleGroup(['Biceps']);
      expect(result).toBe('arms');
      expect(warnings).toHaveLength(0);
    });

    it('collapses multiple muscles to one group and flags the loss', () => {
      const { result, warnings } = mapMuscleGroup(['Pectorals', 'Triceps', 'Front Deltoids']);
      expect(result).toBe('chest'); // first mapped group wins
      expect(warnings.some((w) => w.severity === 'lossy')).toBe(true);
    });

    it('defaults to full_body when nothing maps', () => {
      expect(mapMuscleGroup([]).result).toBe('full_body');
      expect(mapMuscleGroup(['Unknownus Maximus']).result).toBe('full_body');
    });
  });

  describe('mapExercise', () => {
    const sample: MwExercise = {
      id: 42,
      name: 'Cable Tricep Pushdown',
      primary_muscles: ['Triceps'],
      category: 'cable',
      force: 'push',
      grips: ['Overhand'],
      mechanic: 'isolation',
      difficulty: 'novice',
      steps: ['Step one.', 'Step two.'],
      videos: [
        {
          gender: 'male',
          angle: 'front',
          branded_url: 'https://b.example/v.mp4',
          unbranded_url: 'https://u.example/v.mp4',
        },
      ],
      bodymap_male: null,
      bodymap_female: null,
    };

    it('produces a fully mapped record', () => {
      const { mapped } = mapExercise(sample);
      expect(mapped.external_id).toBe('42');
      expect(mapped.name_en).toBe('Cable Tricep Pushdown');
      expect(mapped.muscle_group).toBe('arms');
      expect(mapped.difficulty).toBe('beginner');
      expect(mapped.equipment).toBeNull(); // cable has no equivalent
      expect(mapped.description_en).toBe('Step one.\nStep two.');
      expect(mapped.video_url).toBe('https://u.example/v.mp4'); // prefers unbranded
    });

    it('always flags the missing French fields', () => {
      const { warnings } = mapExercise(sample);
      expect(warnings.some((w) => w.field.includes('fr'))).toBe(true);
    });

    it('surfaces the unmappable equipment as a warning', () => {
      const { warnings } = mapExercise(sample);
      expect(warnings.some((w) => w.severity === 'unmappable')).toBe(true);
    });
  });
});
