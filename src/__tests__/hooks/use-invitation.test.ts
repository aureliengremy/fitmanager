import { describe, it, expect, vi, beforeEach } from 'vitest';

// vi.hoisted: vi.mock factories are hoisted above const declarations,
// so shared mock state must be created via vi.hoisted to avoid a TDZ error.
const { state, chain, signOut } = vi.hoisted(() => {
  const state: { result: { data: unknown; error: unknown } } = {
    result: { data: [], error: null },
  };
  const chain = {
    update: vi.fn(() => chain),
    eq: vi.fn(() => chain),
    gt: vi.fn(() => chain),
    // arrow evaluates state.result at call time, so tests can swap it
    select: vi.fn(() => Promise.resolve(state.result)),
  };
  const signOut = vi.fn();
  return { state, chain, signOut };
});

vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: vi.fn(() => chain),
    auth: {
      signUp: vi.fn(() =>
        Promise.resolve({ data: { user: { id: 'user-1' } }, error: null })
      ),
      signOut: (...args: unknown[]) => signOut(...args),
    },
  },
}));

import { acceptInvitation } from '@/hooks/use-invitation';

const input = {
  token: 'tok-123',
  clientId: 'client-1',
  email: 'client@example.com',
  data: { name: 'Client Test', password: 'Password1!', confirmPassword: 'Password1!' },
};

describe('acceptInvitation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.result = { data: [], error: null };
  });

  it('throws INVITATION_EXPIRED and signs out when no row is updated', async () => {
    state.result = { data: [], error: null }; // WHERE matched nothing
    await expect(acceptInvitation(input)).rejects.toThrow('INVITATION_EXPIRED');
    expect(signOut).toHaveBeenCalled();
  });

  it('filters the update on expiry with gt(invitation_expires_at)', async () => {
    state.result = { data: [{ id: 'client-1' }], error: null };
    await acceptInvitation(input);
    expect(chain.gt).toHaveBeenCalledWith(
      'invitation_expires_at',
      expect.any(String)
    );
  });

  it('resolves when exactly one row is updated', async () => {
    state.result = { data: [{ id: 'client-1' }], error: null };
    await expect(acceptInvitation(input)).resolves.toBeTruthy();
  });
});
