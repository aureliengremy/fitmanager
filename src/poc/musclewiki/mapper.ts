// MuscleWiki -> FitManager field mapper (POC)
// This is the heart of the feasibility study: it answers "how cleanly does
// MuscleWiki data fit our schema?" by translating each exercise AND emitting
// a list of warnings for every lossy or unmappable field.
//
// FitManager target enums (from the existing schema):
//   muscle_group : chest | back | shoulders | arms | core | legs | full_body
//   difficulty   : beginner | intermediate | advanced
//   equipment    : body_only | kettlebell | pull_up_bar | resistance_band |
//                  dumbbell | barbell | bench | rings | parallettes |
//                  jump_rope | medicine_ball | trx

import type { MwExercise } from './types';

export type FmMuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'arms'
  | 'core'
  | 'legs'
  | 'full_body';

export type FmDifficulty = 'beginner' | 'intermediate' | 'advanced';

export type FmEquipment =
  | 'body_only'
  | 'kettlebell'
  | 'pull_up_bar'
  | 'resistance_band'
  | 'dumbbell'
  | 'barbell'
  | 'bench'
  | 'rings'
  | 'parallettes'
  | 'jump_rope'
  | 'medicine_ball'
  | 'trx';

/** Shape compatible with the existing `exercises` table Row (POC subset). */
export interface FmExerciseMapped {
  external_id: string; // MuscleWiki integer id, stored as string
  name_en: string;
  name_fr: string | null; // MuscleWiki has no FR -> null unless translated
  description_en: string | null; // joined from steps[]
  description_fr: string | null; // null -> needs translation
  muscle_group: FmMuscleGroup;
  difficulty: FmDifficulty;
  equipment: FmEquipment | null; // null when no FitManager equivalent exists
  video_url: string | null;
  thumbnail_url: string | null;
}

export interface MappingWarning {
  field: string;
  message: string;
  severity: 'info' | 'lossy' | 'unmappable';
}

export interface MappingResult {
  source: MwExercise;
  mapped: FmExerciseMapped;
  warnings: MappingWarning[];
}

// --- Difficulty --------------------------------------------------------------
const DIFFICULTY_MAP: Record<string, FmDifficulty> = {
  novice: 'beginner',
  beginner: 'beginner',
  intermediate: 'intermediate',
  advanced: 'advanced',
};

// --- Equipment ---------------------------------------------------------------
// MuscleWiki categories -> FitManager equipment. Values absent here have no
// FitManager equivalent and are flagged unmappable.
const EQUIPMENT_MAP: Record<string, FmEquipment> = {
  body_only: 'body_only',
  bodyweight: 'body_only',
  barbell: 'barbell',
  dumbbell: 'dumbbell',
  kettlebell: 'kettlebell',
  bench: 'bench',
  'pull up bar': 'pull_up_bar',
  pull_up_bar: 'pull_up_bar',
  'resistance band': 'resistance_band',
  bands: 'resistance_band',
  rings: 'rings',
  parallettes: 'parallettes',
  'jump rope': 'jump_rope',
  'medicine ball': 'medicine_ball',
  trx: 'trx',
};

// --- Muscles -----------------------------------------------------------------
// MuscleWiki exposes ~45 granular muscles; FitManager has 7 coarse groups.
// This is intentionally many-to-one and therefore lossy.
const MUSCLE_MAP: Record<string, FmMuscleGroup> = {
  // arms
  biceps: 'arms',
  triceps: 'arms',
  forearms: 'arms',
  // chest
  pectorals: 'chest',
  chest: 'chest',
  // shoulders
  'front deltoids': 'shoulders',
  'rear deltoids': 'shoulders',
  'side deltoids': 'shoulders',
  deltoids: 'shoulders',
  traps: 'shoulders',
  // back
  lats: 'back',
  'middle back': 'back',
  'lower back': 'back',
  // core
  abdominals: 'core',
  obliques: 'core',
  // legs
  quadriceps: 'legs',
  hamstrings: 'legs',
  glutes: 'legs',
  calves: 'legs',
  abductors: 'legs',
  adductors: 'legs',
};

export function mapDifficulty(value: string): {
  result: FmDifficulty;
  warning?: MappingWarning;
} {
  const key = value.trim().toLowerCase();
  const mapped = DIFFICULTY_MAP[key];
  if (mapped) {
    if (key === 'novice') {
      return {
        result: 'beginner',
        warning: {
          field: 'difficulty',
          severity: 'info',
          message: `"novice" mapped to "beginner".`,
        },
      };
    }
    return { result: mapped };
  }
  return {
    result: 'beginner',
    warning: {
      field: 'difficulty',
      severity: 'lossy',
      message: `Unknown difficulty "${value}" defaulted to "beginner".`,
    },
  };
}

export function mapEquipment(category: string): {
  result: FmEquipment | null;
  warning?: MappingWarning;
} {
  const key = category.trim().toLowerCase();
  const mapped = EQUIPMENT_MAP[key];
  if (mapped) return { result: mapped };
  return {
    result: null,
    warning: {
      field: 'equipment',
      severity: 'unmappable',
      message: `Equipment "${category}" has no FitManager equivalent (e.g. cable, machine, smith).`,
    },
  };
}

export function mapMuscleGroup(primaryMuscles: string[]): {
  result: FmMuscleGroup;
  warnings: MappingWarning[];
} {
  const warnings: MappingWarning[] = [];
  if (primaryMuscles.length === 0) {
    return {
      result: 'full_body',
      warnings: [
        {
          field: 'muscle_group',
          severity: 'lossy',
          message: 'No primary muscles provided; defaulted to "full_body".',
        },
      ],
    };
  }

  const groups = new Set<FmMuscleGroup>();
  for (const m of primaryMuscles) {
    const key = m.trim().toLowerCase();
    const mapped = MUSCLE_MAP[key];
    if (mapped) {
      groups.add(mapped);
    } else {
      warnings.push({
        field: 'muscle_group',
        severity: 'lossy',
        message: `Muscle "${m}" not in map; ignored.`,
      });
    }
  }

  if (groups.size === 0) {
    return {
      result: 'full_body',
      warnings: [
        ...warnings,
        {
          field: 'muscle_group',
          severity: 'lossy',
          message: 'No muscle could be mapped; defaulted to "full_body".',
        },
      ],
    };
  }

  // FitManager stores ONE muscle_group per exercise. MuscleWiki often lists
  // several -> we keep the first mapped group and flag the collapse.
  const primary = [...groups][0];
  if (groups.size > 1) {
    warnings.push({
      field: 'muscle_group',
      severity: 'lossy',
      message: `${primaryMuscles.length} muscles collapsed to single group "${primary}" (others: ${[...groups]
        .slice(1)
        .join(', ')}).`,
    });
  }
  return { result: primary, warnings };
}

/** Pick the best demonstration video (prefers male/front, unbranded). */
function pickVideoUrl(ex: MwExercise): string | null {
  if (ex.videos.length === 0) return null;
  const preferred =
    ex.videos.find((v) => v.gender === 'male' && v.angle === 'front') ?? ex.videos[0];
  return preferred.unbranded_url || preferred.branded_url || null;
}

export function mapExercise(source: MwExercise): MappingResult {
  const warnings: MappingWarning[] = [];

  const difficulty = mapDifficulty(source.difficulty);
  if (difficulty.warning) warnings.push(difficulty.warning);

  const equipment = mapEquipment(source.category);
  if (equipment.warning) warnings.push(equipment.warning);

  const muscle = mapMuscleGroup(source.primary_muscles);
  warnings.push(...muscle.warnings);

  const descriptionEn = source.steps.length > 0 ? source.steps.join('\n') : null;

  // No French anywhere in MuscleWiki.
  warnings.push({
    field: 'name_fr / description_fr',
    severity: 'lossy',
    message: 'MuscleWiki is English-only; FR fields require translation.',
  });

  const videoUrl = pickVideoUrl(source);

  const mapped: FmExerciseMapped = {
    external_id: String(source.id),
    name_en: source.name,
    name_fr: null,
    description_en: descriptionEn,
    description_fr: null,
    muscle_group: muscle.result,
    difficulty: difficulty.result,
    equipment: equipment.result,
    video_url: videoUrl,
    thumbnail_url: null, // MuscleWiki provides no still thumbnail in the docs
  };

  return { source, mapped, warnings };
}
