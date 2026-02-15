// useSessionExercises Hook
// Story 3.3: Add Exercises to Session
// Fetches and manages exercises within a workout session

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { queryKeys } from '@/lib/query-keys';
import type { SessionExercise, Exercise } from '@/types/database';

// Extended type with joined exercise data
export interface SessionExerciseWithDetails extends SessionExercise {
  exercise: Exercise;
}

async function fetchSessionExercises(sessionId: string): Promise<SessionExerciseWithDetails[]> {
  const { data, error } = await supabase
    .from('session_exercises')
    .select(`
      *,
      exercise:exercises(*)
    `)
    .eq('session_id', sessionId)
    .order('order_index', { ascending: true });

  if (error) throw error;
  return (data ?? []) as SessionExerciseWithDetails[];
}

export function useSessionExercises(sessionId: string | undefined) {
  const {
    data: sessionExercises,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: [...queryKeys.sessions.detail(sessionId ?? ''), 'exercises'],
    queryFn: () => fetchSessionExercises(sessionId!),
    enabled: !!sessionId,
  });

  return {
    sessionExercises: sessionExercises ?? [],
    isLoading,
    error,
    refetch,
  };
}

interface AddExerciseInput {
  exerciseId: string;
}

// Default values for new session exercises
const DEFAULT_SETS = 3;
const DEFAULT_REPS = 10;
const DEFAULT_REST_SECONDS = 60;

export function useAddExerciseToSession(sessionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: AddExerciseInput) => {
      // Get current max order_index
      const { data: existingExercises } = await supabase
        .from('session_exercises')
        .select('order_index')
        .eq('session_id', sessionId)
        .order('order_index', { ascending: false })
        .limit(1);

      const nextOrderIndex = existingExercises?.[0]?.order_index != null
        ? existingExercises[0].order_index + 1
        : 0;

      const { data: sessionExercise, error } = await supabase
        .from('session_exercises')
        .insert({
          session_id: sessionId,
          exercise_id: data.exerciseId,
          order_index: nextOrderIndex,
          sets: DEFAULT_SETS,
          target_reps: DEFAULT_REPS,
          rest_seconds: DEFAULT_REST_SECONDS,
        })
        .select(`
          *,
          exercise:exercises(*)
        `)
        .single();

      if (error) throw error;
      return sessionExercise;
    },
    onSuccess: () => {
      // Invalidate session exercises
      queryClient.invalidateQueries({
        queryKey: [...queryKeys.sessions.detail(sessionId), 'exercises']
      });
    },
  });
}

// Story 3.4: Configure Exercise Parameters
interface UpdateSessionExerciseInput {
  sets?: number;
  target_reps?: number;
  rest_seconds?: number;
  notes?: string | null;
}

// Constraints for validation
export const EXERCISE_CONSTRAINTS = {
  sets: { min: 1, max: 10, default: DEFAULT_SETS },
  reps: { min: 1, max: 100, default: DEFAULT_REPS },
  rest: { min: 0, max: 300, default: DEFAULT_REST_SECONDS },
} as const;

export function useUpdateSessionExercise(sessionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: UpdateSessionExerciseInput & { id: string }) => {
      // Clamp values to valid ranges
      const updates: Partial<UpdateSessionExerciseInput> = {};

      if (data.sets !== undefined) {
        updates.sets = Math.max(EXERCISE_CONSTRAINTS.sets.min,
          Math.min(EXERCISE_CONSTRAINTS.sets.max, data.sets || EXERCISE_CONSTRAINTS.sets.default));
      }
      if (data.target_reps !== undefined) {
        updates.target_reps = Math.max(EXERCISE_CONSTRAINTS.reps.min,
          Math.min(EXERCISE_CONSTRAINTS.reps.max, data.target_reps || EXERCISE_CONSTRAINTS.reps.default));
      }
      if (data.rest_seconds !== undefined) {
        updates.rest_seconds = Math.max(EXERCISE_CONSTRAINTS.rest.min,
          Math.min(EXERCISE_CONSTRAINTS.rest.max, data.rest_seconds ?? EXERCISE_CONSTRAINTS.rest.default));
      }
      if (data.notes !== undefined) {
        updates.notes = data.notes;
      }

      const { data: sessionExercise, error } = await supabase
        .from('session_exercises')
        .update(updates)
        .eq('id', id)
        .select(`
          *,
          exercise:exercises(*)
        `)
        .single();

      if (error) throw error;
      return sessionExercise;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...queryKeys.sessions.detail(sessionId), 'exercises']
      });
    },
  });
}

// Story 3.6: Reorder Exercises in Session
interface ReorderExerciseInput {
  exerciseId: string;
  targetId: string;
  exerciseOrderIndex: number;
  targetOrderIndex: number;
}

export function useReorderExercises(sessionId: string) {
  const queryClient = useQueryClient();
  const queryKey = [...queryKeys.sessions.detail(sessionId), 'exercises'];

  return useMutation({
    mutationFn: async (data: ReorderExerciseInput) => {
      // Swap order_index values between two exercises
      // Use a temporary value to avoid unique constraint issues
      const tempIndex = -1;

      // Step 1: Set first exercise to temp
      const { error: error1 } = await supabase
        .from('session_exercises')
        .update({ order_index: tempIndex })
        .eq('id', data.exerciseId);

      if (error1) throw error1;

      // Step 2: Set second exercise to first's original index
      const { error: error2 } = await supabase
        .from('session_exercises')
        .update({ order_index: data.exerciseOrderIndex })
        .eq('id', data.targetId);

      if (error2) throw error2;

      // Step 3: Set first exercise to second's original index
      const { error: error3 } = await supabase
        .from('session_exercises')
        .update({ order_index: data.targetOrderIndex })
        .eq('id', data.exerciseId);

      if (error3) throw error3;

      return true;
    },
    // Optimistic update for instant UI feedback
    onMutate: async (data) => {
      await queryClient.cancelQueries({ queryKey });
      const previousExercises = queryClient.getQueryData<SessionExerciseWithDetails[]>(queryKey);

      if (previousExercises) {
        const newExercises = [...previousExercises];
        const exerciseIdx = newExercises.findIndex(e => e.id === data.exerciseId);
        const targetIdx = newExercises.findIndex(e => e.id === data.targetId);

        if (exerciseIdx !== -1 && targetIdx !== -1) {
          // Swap the exercises in the array
          [newExercises[exerciseIdx], newExercises[targetIdx]] =
            [newExercises[targetIdx], newExercises[exerciseIdx]];
          // Swap order_index values
          const tempOrder = newExercises[exerciseIdx].order_index;
          newExercises[exerciseIdx].order_index = newExercises[targetIdx].order_index;
          newExercises[targetIdx].order_index = tempOrder;

          queryClient.setQueryData(queryKey, newExercises);
        }
      }

      return { previousExercises };
    },
    onError: (_err, _data, context) => {
      // Rollback on error
      if (context?.previousExercises) {
        queryClient.setQueryData(queryKey, context.previousExercises);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });
}

// Story 3.8: Delete Exercise from Session
export function useDeleteSessionExercise(sessionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (sessionExerciseId: string) => {
      const { error } = await supabase
        .from('session_exercises')
        .delete()
        .eq('id', sessionExerciseId);

      if (error) throw error;
      return sessionExerciseId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...queryKeys.sessions.detail(sessionId), 'exercises']
      });
    },
  });
}
