// MuscleWiki API — response types (POC)
// Based on https://api.musclewiki.com/documentation
// These mirror the documented shape of the MuscleWiki API so the mock layer
// and the future live proxy share one contract.

/** A single demonstration video, with gender + angle variants. */
export interface MwVideo {
  /** e.g. "male" | "female" */
  gender: string;
  /** e.g. "front" | "side" */
  angle: string;
  /** Branded stream URL (authenticated endpoint on the live API). */
  branded_url: string;
  /** Unbranded stream URL. */
  unbranded_url: string;
}

/** Minimal exercise shape returned by GET /exercises (list view). */
export interface MwExerciseSummary {
  id: number;
  name: string;
}

/** Full exercise shape returned by GET /exercises/{id}. */
export interface MwExercise {
  id: number;
  name: string;
  /** Granular muscles, e.g. ["Biceps", "Forearms"]. 45 possible values. */
  primary_muscles: string[];
  /** Equipment category, e.g. "barbell", "dumbbell", "cable". */
  category: string;
  /** "push" | "pull" | "static" */
  force: string | null;
  /** Grip types, e.g. ["Overhand"]. */
  grips: string[];
  /** "isolation" | "compound" */
  mechanic: string | null;
  /** "novice" | "intermediate" | "advanced" */
  difficulty: string;
  /** Instruction steps (English only). */
  steps: string[];
  videos: MwVideo[];
  /** Anatomical muscle diagrams — null on lower tiers. */
  bodymap_male: string | null;
  bodymap_female: string | null;
}

/** Detailed variant (?detail=true) adds metadata counts. */
export interface MwExerciseDetailed extends MwExercise {
  video_count: number;
  step_count: number;
}

/** Standard paginated envelope used by all list endpoints. */
export interface MwPaginated<T> {
  total: number;
  limit: number;
  offset: number;
  count: number;
  results: T[];
}

/** Query params accepted by GET /exercises. */
export interface MwExerciseListParams {
  limit?: number;
  offset?: number;
  search?: string;
  gender?: 'male' | 'female';
  category?: string;
  muscles?: string;
  difficulty?: 'novice' | 'intermediate' | 'advanced';
  force?: 'push' | 'pull' | 'static';
  mechanic?: 'isolation' | 'compound';
  grips?: string;
}
