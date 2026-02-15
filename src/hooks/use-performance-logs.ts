// usePerformanceLogs Hook
// Story 6.5: Log Set Performance (SetLogger)
// Manages workout performance logging

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { queryKeys } from '@/lib/query-keys';
import { useAuth } from '@/hooks/use-auth';
import type { PerformanceLog } from '@/types/database';

interface LogSetInput {
  sessionExerciseId: string;
  setNumber: number;
  weightKg: number | null;
  repsCompleted: number;
}

interface UpdateLogInput {
  id: string;
  weightKg?: number | null;
  repsCompleted?: number;
}

/**
 * Fetch performance logs for a specific session exercise
 */
export function useSessionExerciseLogs(sessionExerciseId: string | undefined) {
  return useQuery({
    queryKey: [...queryKeys.performance.bySession(sessionExerciseId ?? ''), sessionExerciseId],
    queryFn: async (): Promise<PerformanceLog[]> => {
      const { data, error } = await supabase
        .from('performance_logs')
        .select('*')
        .eq('session_exercise_id', sessionExerciseId!)
        .order('set_number', { ascending: true });

      if (error) throw error;
      return data ?? [];
    },
    enabled: !!sessionExerciseId,
  });
}

/**
 * Fetch all performance logs for a workout session (all exercises)
 */
export function useWorkoutSessionLogs(sessionId: string | undefined, clientId: string | undefined) {
  return useQuery({
    queryKey: [...queryKeys.performance.bySession(sessionId ?? ''), 'workout', clientId],
    queryFn: async (): Promise<Record<string, PerformanceLog[]>> => {
      // First get all session_exercises for this session
      const { data: exercises, error: exercisesError } = await supabase
        .from('session_exercises')
        .select('id')
        .eq('session_id', sessionId!);

      if (exercisesError) throw exercisesError;
      if (!exercises || exercises.length === 0) return {};

      const exerciseIds = exercises.map(e => e.id);

      // Then fetch logs for those exercises for this client
      const { data: logs, error: logsError } = await supabase
        .from('performance_logs')
        .select('*')
        .in('session_exercise_id', exerciseIds)
        .eq('client_id', clientId!)
        .order('set_number', { ascending: true });

      if (logsError) throw logsError;

      // Group by session_exercise_id
      const grouped: Record<string, PerformanceLog[]> = {};
      for (const log of logs ?? []) {
        if (!grouped[log.session_exercise_id]) {
          grouped[log.session_exercise_id] = [];
        }
        grouped[log.session_exercise_id].push(log);
      }

      return grouped;
    },
    enabled: !!sessionId && !!clientId,
  });
}

/**
 * Log a completed set
 */
export function useLogSet() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (input: LogSetInput): Promise<PerformanceLog> => {
      // Get client_id from the clients table
      const { data: client, error: clientError } = await supabase
        .from('clients')
        .select('id')
        .eq('user_id', user!.id)
        .single();

      if (clientError) throw clientError;

      const { data, error } = await supabase
        .from('performance_logs')
        .insert({
          client_id: client.id,
          session_exercise_id: input.sessionExerciseId,
          set_number: input.setNumber,
          weight_kg: input.weightKg,
          reps_completed: input.repsCompleted,
        })
        .select()
        .single();

      if (error) throw error;

      // Update client's last_activity_at
      await supabase
        .from('clients')
        .update({ last_activity_at: new Date().toISOString() })
        .eq('id', client.id);

      return data;
    },
    onSuccess: (_, variables) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({
        queryKey: queryKeys.performance.bySession(variables.sessionExerciseId),
      });
    },
  });
}

/**
 * Update an existing log entry
 */
export function useUpdateLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: UpdateLogInput): Promise<PerformanceLog> => {
      const updates: Record<string, unknown> = {};
      if (input.weightKg !== undefined) updates.weight_kg = input.weightKg;
      if (input.repsCompleted !== undefined) updates.reps_completed = input.repsCompleted;

      const { data, error } = await supabase
        .from('performance_logs')
        .update(updates)
        .eq('id', input.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.performance.bySession(data.session_exercise_id),
      });
    },
  });
}

/**
 * Delete a log entry
 */
export function useDeleteLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (logId: string): Promise<{ sessionExerciseId: string }> => {
      // First get the session_exercise_id for cache invalidation
      const { data: log, error: fetchError } = await supabase
        .from('performance_logs')
        .select('session_exercise_id')
        .eq('id', logId)
        .single();

      if (fetchError) throw fetchError;

      const { error } = await supabase
        .from('performance_logs')
        .delete()
        .eq('id', logId);

      if (error) throw error;
      return { sessionExerciseId: log.session_exercise_id };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.performance.bySession(data.sessionExerciseId),
      });
    },
  });
}
