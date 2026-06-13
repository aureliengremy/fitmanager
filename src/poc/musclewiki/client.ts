// MuscleWiki client (POC) — mock/live switch.
//
// MODE is "mock" by default. The live path is intentionally stubbed: the
// X-API-Key must NEVER ship in the client bundle, so a real integration has to
// route through a server-side proxy (Supabase Edge Function). This file
// documents that contract so swapping mock -> live is a one-line change here
// once the proxy + a paid-tier key exist.

import type { MwExercise, MwExerciseListParams, MwPaginated, MwExerciseSummary } from './types';
import { MOCK_EXERCISES } from './mock-data';

export type ClientMode = 'mock' | 'live';

// Flip to 'live' only after the Edge Function proxy is deployed.
export const MODE: ClientMode = 'mock';

// Where the live proxy would live (Supabase Edge Function). Never the raw API.
const PROXY_BASE = '/api/musclewiki'; // placeholder

function matchesFilters(ex: MwExercise, p: MwExerciseListParams): boolean {
  if (p.search && p.search.length >= 2) {
    const q = p.search.toLowerCase();
    const inName = ex.name.toLowerCase().includes(q);
    const inSteps = ex.steps.some((s) => s.toLowerCase().includes(q));
    if (!inName && !inSteps) return false;
  }
  if (p.category && ex.category.toLowerCase() !== p.category.toLowerCase()) return false;
  if (p.difficulty && ex.difficulty.toLowerCase() !== p.difficulty.toLowerCase()) return false;
  if (p.force && ex.force?.toLowerCase() !== p.force.toLowerCase()) return false;
  if (p.mechanic && ex.mechanic?.toLowerCase() !== p.mechanic.toLowerCase()) return false;
  if (p.muscles) {
    const wanted = p.muscles.toLowerCase();
    if (!ex.primary_muscles.some((m) => m.toLowerCase() === wanted)) return false;
  }
  return true;
}

async function mockListExercises(
  params: MwExerciseListParams = {}
): Promise<MwPaginated<MwExerciseSummary>> {
  const limit = params.limit ?? 20;
  const offset = params.offset ?? 0;
  const filtered = MOCK_EXERCISES.filter((ex) => matchesFilters(ex, params));
  const page = filtered.slice(offset, offset + limit);
  return {
    total: filtered.length,
    limit,
    offset,
    count: page.length,
    results: page.map((ex) => ({ id: ex.id, name: ex.name })),
  };
}

async function mockGetExercise(id: number): Promise<MwExercise | null> {
  return MOCK_EXERCISES.find((ex) => ex.id === id) ?? null;
}

// --- Public API --------------------------------------------------------------

export async function listExercises(
  params: MwExerciseListParams = {}
): Promise<MwPaginated<MwExerciseSummary>> {
  if (MODE === 'mock') return mockListExercises(params);
  // LIVE: goes through the Edge Function proxy, which injects X-API-Key
  // server-side. Kept as a documented stub for the POC.
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v != null) as [string, string][]
  );
  const res = await fetch(`${PROXY_BASE}/exercises?${qs}`);
  if (!res.ok) throw new Error(`MuscleWiki proxy error ${res.status}`);
  return res.json();
}

export async function getExercise(id: number): Promise<MwExercise | null> {
  if (MODE === 'mock') return mockGetExercise(id);
  const res = await fetch(`${PROXY_BASE}/exercises/${id}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`MuscleWiki proxy error ${res.status}`);
  return res.json();
}

/** Return the full mock dataset (POC convenience, mock-only). */
export function getAllMockExercises(): MwExercise[] {
  return MOCK_EXERCISES;
}
