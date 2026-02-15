// useClientSession Hook
// Story 6.4: View Exercise Details During Workout
// Fetches session details with exercises for client (read-only)

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { queryKeys } from '@/lib/query-keys';
import type { WorkoutSession, SessionExercise, Exercise } from '@/types/database';

interface SessionExerciseWithDetails extends SessionExercise {
  exercise: Exercise;
}

interface SessionWithExercises extends WorkoutSession {
  exercises: SessionExerciseWithDetails[];
}

async function fetchClientSession(sessionId: string): Promise<SessionWithExercises | null> {
  // Fetch session with exercises
  const { data: session, error: sessionError } = await supabase
    .from('workout_sessions')
    .select('*')
    .eq('id', sessionId)
    .single();

  if (sessionError) throw sessionError;
  if (!session) return null;

  // Fetch exercises for this session
  const { data: exercises, error: exercisesError } = await supabase
    .from('session_exercises')
    .select(`
      *,
      exercise:exercises(*)
    `)
    .eq('session_id', sessionId)
    .order('order_index', { ascending: true });

  if (exercisesError) throw exercisesError;

  return {
    ...session,
    exercises: (exercises ?? []) as SessionExerciseWithDetails[],
  };
}

/**
 * Hook for clients to fetch session details with exercises (read-only)
 */
export function useClientSession(sessionId: string | undefined) {
  return useQuery({
    queryKey: [...queryKeys.sessions.detail(sessionId ?? ''), 'client'],
    queryFn: () => fetchClientSession(sessionId!),
    enabled: !!sessionId,
  });
}
