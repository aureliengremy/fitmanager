// useCoachProfile Hook
// Fetches and manages coach profile data with TanStack Query
// Story 1.4: Coach Profile Management

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { queryKeys } from '@/lib/query-keys';
import { useAuth } from '@/hooks/use-auth';

export interface CoachProfile {
  id: string;
  email: string;
  name: string;
  preferred_language: 'en' | 'fr';
  preferred_unit: 'kg' | 'lbs';
  created_at: string;
  updated_at: string;
}

interface UpdateNameParams {
  name: string;
}

interface UpdateEmailParams {
  email: string;
}

interface UpdateLanguageParams {
  language: 'en' | 'fr';
}

interface UpdateUnitParams {
  unit: 'kg' | 'lbs';
}

/**
 * Fetches coach profile from the coaches table
 */
async function fetchCoachProfile(userId: string): Promise<CoachProfile> {
  const { data, error } = await supabase
    .from('coaches')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  // Cast to CoachProfile (Supabase returns generic types)
  return data as CoachProfile;
}

/**
 * Updates coach name in the coaches table and user metadata
 * Note: Auth metadata updated first (less critical), then DB (source of truth)
 */
async function updateCoachName(userId: string, name: string): Promise<void> {
  // Update user metadata first (less critical if this succeeds but DB fails)
  const { error: authError } = await supabase.auth.updateUser({
    data: { name },
  });

  if (authError) {
    throw new Error(authError.message);
  }

  // Update coaches table (source of truth)
  const { error: dbError } = await supabase
    .from('coaches')
    .update({ name })
    .eq('id', userId);

  if (dbError) {
    throw new Error(dbError.message);
  }
}

/**
 * Updates coach email via Supabase Auth (triggers verification)
 */
async function updateCoachEmail(email: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ email });

  if (error) {
    // Map common errors
    if (error.message.includes('already registered') || error.message.includes('already been registered')) {
      throw new Error('email_exists');
    }
    throw new Error(error.message);
  }
}

/**
 * Updates coach language preference in the coaches table
 * Story 1.5: Language Preference Setting
 */
async function updateCoachLanguage(userId: string, language: 'en' | 'fr'): Promise<void> {
  const { error } = await supabase
    .from('coaches')
    .update({ preferred_language: language })
    .eq('id', userId);

  if (error) {
    throw new Error(error.message);
  }
}

/**
 * Updates coach unit preference in the coaches table
 * Story 1.6: Unit System Preference
 */
async function updateCoachUnit(userId: string, unit: 'kg' | 'lbs'): Promise<void> {
  const { error } = await supabase
    .from('coaches')
    .update({ preferred_unit: unit })
    .eq('id', userId);

  if (error) {
    throw new Error(error.message);
  }
}

/**
 * Hook to fetch and manage coach profile
 */
export function useCoachProfile() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch coach profile
  const {
    data: profile,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.coach.profile(user?.id ?? ''),
    queryFn: () => fetchCoachProfile(user!.id),
    enabled: !!user?.id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Update name mutation
  const updateNameMutation = useMutation({
    mutationFn: ({ name }: UpdateNameParams) => {
      if (!user?.id) throw new Error('User not authenticated');
      return updateCoachName(user.id, name);
    },
    onSuccess: () => {
      if (user?.id) {
        queryClient.invalidateQueries({ queryKey: queryKeys.coach.profile(user.id) });
      }
    },
  });

  // Update email mutation
  const updateEmailMutation = useMutation({
    mutationFn: ({ email }: UpdateEmailParams) => updateCoachEmail(email),
    // Note: Don't invalidate query here as email only changes after verification
  });

  // Update language mutation (Story 1.5)
  // Note: No query invalidation - language state is managed by i18n, not profile cache
  const updateLanguageMutation = useMutation({
    mutationFn: ({ language }: UpdateLanguageParams) => {
      if (!user?.id) throw new Error('User not authenticated');
      return updateCoachLanguage(user.id, language);
    },
  });

  // Update unit mutation (Story 1.6)
  const updateUnitMutation = useMutation({
    mutationFn: ({ unit }: UpdateUnitParams) => {
      if (!user?.id) throw new Error('User not authenticated');
      return updateCoachUnit(user.id, unit);
    },
    onSuccess: () => {
      if (user?.id) {
        queryClient.invalidateQueries({ queryKey: queryKeys.coach.profile(user.id) });
      }
    },
  });

  return {
    profile,
    isLoading,
    error,
    refetch,
    updateNameAsync: updateNameMutation.mutateAsync,
    isUpdatingName: updateNameMutation.isPending,
    updateEmailAsync: updateEmailMutation.mutateAsync,
    isUpdatingEmail: updateEmailMutation.isPending,
    updateLanguageAsync: updateLanguageMutation.mutateAsync,
    isUpdatingLanguage: updateLanguageMutation.isPending,
    updateUnitAsync: updateUnitMutation.mutateAsync,
    isUpdatingUnit: updateUnitMutation.isPending,
  };
}
