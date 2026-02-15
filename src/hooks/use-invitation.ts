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

export function useAcceptInvitation() {
  return useMutation({
    mutationFn: async ({
      token,
      clientId,
      email,
      data
    }: {
      token: string;
      clientId: string;
      email: string;
      data: AcceptInvitationInput;
    }) => {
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

      // 2. Update client record: link user_id, set active, clear token
      const { error: updateError } = await supabase
        .from('clients')
        .update({
          user_id: authData.user.id,
          name: data.name,
          status: 'active',
          invitation_token: null,
          invitation_expires_at: null,
        })
        .eq('id', clientId)
        .eq('invitation_token', token);

      // 3. Rollback: If client update fails, delete the auth user to prevent orphan
      if (updateError) {
        // Try to clean up the orphaned auth user
        // Note: This requires admin privileges or the user to be signed in
        // In a real scenario, you'd use a Supabase Edge Function with admin rights
        // For now, we'll sign out the user and throw the error
        await supabase.auth.signOut();
        throw new Error('ACCOUNT_LINK_FAILED');
      }

      return authData;
    },
  });
}
