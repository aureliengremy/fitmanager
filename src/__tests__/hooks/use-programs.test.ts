import { describe, it, expect, vi, beforeEach } from 'vitest';

// vi.hoisted required: vi.mock factories are hoisted above const declarations.
const { state, chain } = vi.hoisted(() => {
  const state: { result: { data: unknown; error: unknown } } = {
    result: { data: { id: 'prog-1', name: 'Updated' }, error: null },
  };
  const chain = {
    update: vi.fn(() => chain),
    eq: vi.fn(() => chain),
    select: vi.fn(() => chain),
    single: vi.fn(() => Promise.resolve(state.result)),
  };
  return { state, chain };
});

vi.mock('@/lib/supabase', () => ({
  supabase: { from: vi.fn(() => chain) },
}));

import { updateProgramForCoach } from '@/hooks/use-programs';

describe('updateProgramForCoach', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.result = { data: { id: 'prog-1', name: 'Updated' }, error: null };
  });

  it('scopes the update to both program id and coach id', async () => {
    await updateProgramForCoach('prog-1', 'coach-9', { name: 'Updated' });
    expect(chain.eq).toHaveBeenCalledWith('id', 'prog-1');
    expect(chain.eq).toHaveBeenCalledWith('coach_id', 'coach-9');
  });

  it('returns the updated program', async () => {
    const program = await updateProgramForCoach('prog-1', 'coach-9', { name: 'Updated' });
    expect(program).toEqual({ id: 'prog-1', name: 'Updated' });
  });
});
