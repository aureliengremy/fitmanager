// useMyProfile Hook
// Story 6.1: View Assigned Program
// Fetches the current client's profile data

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { queryKeys } from '@/lib/query-keys';
import { useAuth } from '@/hooks/use-auth';
import type { Client } from '@/types/database';

interface UpdateUnitParams {
  unit: 'kg' | 'lbs';
}

/**
 * Hook for client users to fetch and manage their own profile
 * Uses RLS policy: clients.user_id = auth.uid()
 */
export function useMyProfile() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: profile,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.myProfile(user?.id ?? ''),
    queryFn: async (): Promise<Client | null> => {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('user_id', user!.id)
        .single();

      if (error) {
        // PGRST116 = no rows returned, which is fine for new users
        if (error.code === 'PGRST116') return null;
        throw error;
      }
      return data;
    },
    enabled: !!user?.id,
  });

  const updateUnitMutation = useMutation({
    mutationFn: async ({ unit }: UpdateUnitParams) => {
      if (!user?.id) throw new Error('User not authenticated');
      const { error } = await supabase
        .from('clients')
        .update({ preferred_unit: unit })
        .eq('user_id', user.id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      if (user?.id) {
        queryClient.invalidateQueries({ queryKey: queryKeys.myProfile(user.id) });
      }
    },
  });

  return {
    profile,
    isLoading,
    error,
    refetch,
    updateUnitAsync: updateUnitMutation.mutateAsync,
    isUpdatingUnit: updateUnitMutation.isPending,
  };
}
