// useUpcomingSessions Hook
// Story 6.3: View Upcoming Sessions
// Calculates the next 7 days of scheduled sessions for the client

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { queryKeys } from '@/lib/query-keys';
import { useMyProfile } from '@/hooks/use-my-profile';
import type { WorkoutSession } from '@/types/database';

export interface UpcomingSession {
  date: Date;
  session: WorkoutSession;
  sessionNumber: number;
  dayOfProgram: number;
  exerciseCount: number;
}

/**
 * Hook to get the next 7 days of scheduled sessions
 * Uses the same cycling schedule as useTodaysSession
 */
export function useUpcomingSessions() {
  const { data: profile, isLoading: profileLoading, error: profileError } = useMyProfile();

  const query = useQuery({
    queryKey: queryKeys.sessions.upcoming(profile?.id ?? ''),
    queryFn: async (): Promise<UpcomingSession[]> => {
      if (!profile?.program_id || !profile?.program_started_at) {
        return [];
      }

      // Fetch all sessions for the program with exercise counts
      const { data: sessions, error: sessionsError } = await supabase
        .from('workout_sessions')
        .select(`
          *,
          session_exercises(count)
        `)
        .eq('program_id', profile.program_id)
        .order('order_index', { ascending: true });

      if (sessionsError) throw sessionsError;
      if (!sessions || sessions.length === 0) return [];

      // Calculate days since program start
      const programStartDate = new Date(profile.program_started_at);
      const today = new Date();

      // Reset times to midnight for accurate day calculation
      programStartDate.setHours(0, 0, 0, 0);
      today.setHours(0, 0, 0, 0);

      const daysSinceStart = Math.floor(
        (today.getTime() - programStartDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      // Build upcoming sessions for the next 7 days
      const upcomingSessions: UpcomingSession[] = [];

      for (let i = 1; i <= 7; i++) {
        const futureDay = daysSinceStart + i;

        // Skip if program hasn't started yet for this day
        if (futureDay < 0) continue;

        const sessionIndex = futureDay % sessions.length;
        const session = sessions[sessionIndex];

        const futureDate = new Date(today);
        futureDate.setDate(today.getDate() + i);

        upcomingSessions.push({
          date: futureDate,
          session,
          sessionNumber: sessionIndex + 1,
          dayOfProgram: futureDay + 1,
          exerciseCount: (session.session_exercises as { count: number }[])?.[0]?.count ?? 0,
        });
      }

      return upcomingSessions;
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
