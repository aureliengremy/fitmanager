// useTodaysSession Hook
// Story 6.2: View Today's Session (Client Home)
// Calculates and fetches today's scheduled session for the client

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { queryKeys } from '@/lib/query-keys';
import { useMyProfile } from '@/hooks/use-my-profile';
import type { WorkoutSession, SessionExercise, Exercise } from '@/types/database';

interface SessionExerciseWithDetails extends SessionExercise {
  exercise: Exercise;
}

interface TodaysSessionData extends WorkoutSession {
  exercises: SessionExerciseWithDetails[];
}

interface TodaysSessionResult {
  session: TodaysSessionData | null;
  sessionNumber: number;
  totalSessions: number;
  dayOfProgram: number;
}

/**
 * Hook to get today's scheduled session based on program start date
 * Uses a simple cycling schedule: Day N = Session (N % total_sessions)
 */
export function useTodaysSession() {
  const { data: profile, isLoading: profileLoading, error: profileError } = useMyProfile();

  const query = useQuery({
    queryKey: queryKeys.sessions.today(profile?.id ?? ''),
    queryFn: async (): Promise<TodaysSessionResult | null> => {
      if (!profile?.program_id || !profile?.program_started_at) {
        return null;
      }

      // Fetch all sessions for the program
      const { data: sessions, error: sessionsError } = await supabase
        .from('workout_sessions')
        .select('*')
        .eq('program_id', profile.program_id)
        .order('order_index', { ascending: true });

      if (sessionsError) throw sessionsError;
      if (!sessions || sessions.length === 0) return null;

      // Calculate which session is for today
      const programStartDate = new Date(profile.program_started_at);
      const today = new Date();

      // Reset times to midnight for accurate day calculation
      programStartDate.setHours(0, 0, 0, 0);
      today.setHours(0, 0, 0, 0);

      const daysSinceStart = Math.floor(
        (today.getTime() - programStartDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      // Handle case where start date is in the future
      if (daysSinceStart < 0) {
        return {
          session: null,
          sessionNumber: 0,
          totalSessions: sessions.length,
          dayOfProgram: daysSinceStart,
        };
      }

      // Cycle through sessions
      const sessionIndex = daysSinceStart % sessions.length;
      const todaysSession = sessions[sessionIndex];

      // Fetch exercises for today's session
      const { data: exercises, error: exercisesError } = await supabase
        .from('session_exercises')
        .select(`
          *,
          exercise:exercises(*)
        `)
        .eq('session_id', todaysSession.id)
        .order('order_index', { ascending: true });

      if (exercisesError) throw exercisesError;

      return {
        session: {
          ...todaysSession,
          exercises: (exercises ?? []) as SessionExerciseWithDetails[],
        },
        sessionNumber: sessionIndex + 1,
        totalSessions: sessions.length,
        dayOfProgram: daysSinceStart + 1,
      };
    },
    enabled: !!profile?.program_id && !!profile?.program_started_at,
  });

  return {
    ...query,
    isLoading: profileLoading || query.isLoading,
    error: profileError || query.error,
    hasProgram: !!profile?.program_id,
  };
}
