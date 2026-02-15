// useMyProgram Hook
// Story 6.1: View Assigned Program
// Fetches the current client's assigned program with sessions

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { queryKeys } from '@/lib/query-keys';
import type { Program, WorkoutSession } from '@/types/database';

interface SessionWithExerciseCount extends WorkoutSession {
  exercise_count: number;
}

interface ProgramWithSessions extends Program {
  sessions: SessionWithExerciseCount[];
}

/**
 * Hook for client users to fetch their assigned program with sessions
 * Uses RLS policy: Client can read programs from their coach
 */
export function useMyProgram(programId: string | null | undefined) {
  return useQuery({
    queryKey: queryKeys.myProgram(programId ?? ''),
    queryFn: async (): Promise<ProgramWithSessions | null> => {
      if (!programId) return null;

      // Fetch program
      const { data: program, error: programError } = await supabase
        .from('programs')
        .select('*')
        .eq('id', programId)
        .eq('is_deleted', false)
        .single();

      if (programError) {
        if (programError.code === 'PGRST116') return null;
        throw programError;
      }

      // Fetch sessions with exercise counts
      const { data: sessions, error: sessionsError } = await supabase
        .from('workout_sessions')
        .select(`
          *,
          session_exercises(count)
        `)
        .eq('program_id', programId)
        .order('order_index', { ascending: true });

      if (sessionsError) throw sessionsError;

      // Transform sessions to include exercise_count
      const sessionsWithCounts: SessionWithExerciseCount[] = (sessions ?? []).map((session) => ({
        ...session,
        exercise_count: session.session_exercises?.[0]?.count ?? 0,
      }));

      return {
        ...program,
        sessions: sessionsWithCounts,
      };
    },
    enabled: !!programId,
  });
}
