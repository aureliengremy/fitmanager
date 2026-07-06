// useInvitation Hook
// Story 4.3: Client Accepts Invitation
// Fetches invitation details and handles account creation

import { useQuery, useMutation } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { AcceptInvitationInput } from '@/lib/validators/invitation';

interface InvitationDetails {
  id: string;
  email: string;
  name: string;
  coachName: string;
  isExpired: boolean;
}

export function useInvitation(token: string | undefined) {
  return useQuery({
    queryKey: ['invitation', token],
    queryFn: async (): Promise<InvitationDetails> => {
      if (!token) throw new Error('NO_TOKEN');

      const { data, error } = await supabase
        .from('clients')
        .select(`
          id,
          email,
          name,
          invitation_expires_at,
          coaches (
            name
          )
        `)
        .eq('invitation_token', token)
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error('INVITATION_NOT_FOUND');

      const isExpired = data.invitation_expires_at
        ? new Date(data.invitation_expires_at) < new Date()
        : true;

      return {
        id: data.id,
        email: data.email,
        name: data.name,
        coachName: (data.coaches as { name: string } | null)?.name ?? 'Your Coach',
        isExpired,
      };
    },
    enabled: !!token,
    retry: false,
  });
}

interface AcceptInvitationParams {
  token: string;
  clientId: string;
  email: string;
  data: AcceptInvitationInput;
}

// Exported for testing. The expiry condition lives in the UPDATE's WHERE
// clause so it is enforced server-side: an expired or already-consumed token
// matches zero rows.
export async function acceptInvitation({
  token,
  clientId,
  email,
  data,
}: AcceptInvitationParams) {
  // 1. Create Supabase Auth user
  const { data: authData, error: signUpError } = await supabase.auth.signUp({
    email,
    password: data.password,
    options: {
      data: {
        name: data.name,
        role: 'client',
      },
    },
  });

  if (signUpError) {
    if (signUpError.message.includes('already registered')) {
      throw new Error('EMAIL_EXISTS');
    }
    throw signUpError;
  }

  if (!authData.user) {
    throw new Error('SIGNUP_FAILED');
  }

  // 2. Update client record: link user_id, set active, clear token.
  // The WHERE clause requires a non-expired token — this is the server-side
  // expiry enforcement (the client-side isExpired check is cosmetic only).
  const { data: updated, error: updateError } = await supabase
    .from('clients')
    .update({
      user_id: authData.user.id,
      name: data.name,
      status: 'active',
      invitation_token: null,
      invitation_expires_at: null,
    })
    .eq('id', clientId)
    .eq('invitation_token', token)
    .gt('invitation_expires_at', new Date().toISOString())
    .select('id');

  // 3. Rollback path: sign out to avoid a half-linked session.
  // (Full orphan cleanup needs an Edge Function with admin rights — see
  // docs/superpowers/plans backlog.)
  if (updateError) {
    await supabase.auth.signOut();
    throw new Error('ACCOUNT_LINK_FAILED');
  }

  if (!updated || updated.length === 0) {
    await supabase.auth.signOut();
    throw new Error('INVITATION_EXPIRED');
  }

  return authData;
}

export function useAcceptInvitation() {
  return useMutation({
    mutationFn: acceptInvitation,
  });
}
