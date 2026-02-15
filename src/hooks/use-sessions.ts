// useSessions Hook
// Story 3.2: Add Sessions to Program
// Fetches and manages workout sessions for a program

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { queryKeys } from '@/lib/query-keys';
import type { WorkoutSession } from '@/types/database';

async function fetchSessions(programId: string): Promise<WorkoutSession[]> {
  const { data, error } = await supabase
    .from('workout_sessions')
    .select('*')
    .eq('program_id', programId)
    .order('order_index', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export function useSessions(programId: string | undefined) {
  const {
    data: sessions,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.sessions.byProgram(programId ?? ''),
    queryFn: () => fetchSessions(programId!),
    enabled: !!programId,
  });

  return {
    sessions: sessions ?? [],
    isLoading,
    error,
    refetch,
  };
}

interface CreateSessionInput {
  name: string;
}

export function useCreateSession(programId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateSessionInput) => {
      // Get current max order_index
      const { data: existingSessions } = await supabase
        .from('workout_sessions')
        .select('order_index')
        .eq('program_id', programId)
        .order('order_index', { ascending: false })
        .limit(1);

      const nextOrderIndex = existingSessions?.[0]?.order_index != null
        ? existingSessions[0].order_index + 1
        : 0;

      const { data: session, error } = await supabase
        .from('workout_sessions')
        .insert({
          program_id: programId,
          name: data.name,
          order_index: nextOrderIndex,
        })
        .select()
        .single();

      if (error) throw error;
      return session;
    },
    onSuccess: () => {
      // Invalidate sessions list for this program
      queryClient.invalidateQueries({ queryKey: queryKeys.sessions.byProgram(programId) });
      // Also invalidate programs to update session count
      queryClient.invalidateQueries({ queryKey: queryKeys.programs.all });
    },
  });
}

// Story 3.8: Delete Session
export function useDeleteSession(programId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (sessionId: string) => {
      // Delete session (cascade will delete session_exercises via FK)
      const { error } = await supabase
        .from('workout_sessions')
        .delete()
        .eq('id', sessionId);

      if (error) throw error;
      return sessionId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sessions.byProgram(programId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.programs.all });
    },
  });
}
