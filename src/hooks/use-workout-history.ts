// useWorkoutHistory Hook
// Story 7.1: Client View Workout History
// Story 7.3: Coach View Client Workout History
// Fetches workout history from performance_logs

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { queryKeys } from '@/lib/query-keys';
import { useAuth } from '@/hooks/use-auth';

export interface WorkoutHistoryEntry {
  date: string; // ISO date string
  sessionId: string;
  sessionName: string;
  exercisesCompleted: number;
  totalExercises: number;
  setsLogged: number;
  totalVolumeKg: number; // total volume in kg (sum of weight_kg * reps)
  isComplete: boolean;
}

interface RawLogEntry {
  completed_at: string;
  weight_kg: number | null;
  reps_completed: number;
  session_exercise_id: string;
  session_exercises: {
    id: string;
    sets: number;
    session_id: string;
    workout_sessions: {
      id: string;
      name: string;
    };
  };
}

/**
 * Process raw logs into workout history entries
 */
function processLogsToHistory(logs: RawLogEntry[]): WorkoutHistoryEntry[] {
  // Group logs by date and session
  const sessionMap = new Map<string, {
    date: string;
    sessionId: string;
    sessionName: string;
    totalVolumeKg: number;
    exerciseSets: Map<string, { logged: number; target: number }>;
  }>();

  for (const log of logs) {
    const date = log.completed_at.split('T')[0]; // Extract YYYY-MM-DD
    const sessionId = log.session_exercises.workout_sessions.id;
    const sessionName = log.session_exercises.workout_sessions.name;
    const exerciseId = log.session_exercises.id;
    const targetSets = log.session_exercises.sets;

    const key = `${date}-${sessionId}`;

    if (!sessionMap.has(key)) {
      sessionMap.set(key, {
        date,
        sessionId,
        sessionName,
        totalVolumeKg: 0,
        exerciseSets: new Map(),
      });
    }

    const session = sessionMap.get(key)!;
    if (!session.exerciseSets.has(exerciseId)) {
      session.exerciseSets.set(exerciseId, { logged: 0, target: targetSets });
    }
    session.exerciseSets.get(exerciseId)!.logged++;

    // Accumulate volume (weight * reps)
    if (log.weight_kg != null) {
      session.totalVolumeKg += log.weight_kg * log.reps_completed;
    }
  }

  // Convert to array and calculate stats
  const history: WorkoutHistoryEntry[] = [];

  for (const session of sessionMap.values()) {
    let exercisesCompleted = 0;
    let totalSetsLogged = 0;

    for (const { logged, target } of session.exerciseSets.values()) {
      totalSetsLogged += logged;
      if (logged >= target) {
        exercisesCompleted++;
      }
    }

    history.push({
      date: session.date,
      sessionId: session.sessionId,
      sessionName: session.sessionName,
      exercisesCompleted,
      totalExercises: session.exerciseSets.size,
      setsLogged: totalSetsLogged,
      totalVolumeKg: Math.round(session.totalVolumeKg),
      isComplete: exercisesCompleted === session.exerciseSets.size,
    });
  }

  // Sort by date (newest first)
  history.sort((a, b) => b.date.localeCompare(a.date));

  return history;
}

/**
 * Fetch current user's workout history (for client view)
 */
export function useWorkoutHistory() {
  const { user } = useAuth();

  return useQuery({
    queryKey: [...queryKeys.performance.all, 'history', user?.id],
    queryFn: async (): Promise<WorkoutHistoryEntry[]> => {
      // First get the client ID
      const { data: client, error: clientError } = await supabase
        .from('clients')
        .select('id')
        .eq('user_id', user!.id)
        .single();

      if (clientError) throw clientError;

      // Fetch all performance logs with session info
      const { data: logs, error: logsError } = await supabase
        .from('performance_logs')
        .select(`
          completed_at,
          weight_kg,
          reps_completed,
          session_exercise_id,
          session_exercises!inner (
            id,
            sets,
            session_id,
            workout_sessions!inner (
              id,
              name
            )
          )
        `)
        .eq('client_id', client.id)
        .order('completed_at', { ascending: false });

      if (logsError) throw logsError;
      if (!logs || logs.length === 0) return [];

      return processLogsToHistory(logs as unknown as RawLogEntry[]);
    },
    enabled: !!user,
  });
}

/**
 * Fetch specific client's workout history (for coach view)
 * @param clientId - The client's ID to fetch history for
 */
export function useClientWorkoutHistory(clientId: string | undefined) {
  return useQuery({
    queryKey: [...queryKeys.performance.all, 'history', 'client', clientId],
    queryFn: async (): Promise<WorkoutHistoryEntry[]> => {
      // Fetch all performance logs with session info for this client
      const { data: logs, error: logsError } = await supabase
        .from('performance_logs')
        .select(`
          completed_at,
          weight_kg,
          reps_completed,
          session_exercise_id,
          session_exercises!inner (
            id,
            sets,
            session_id,
            workout_sessions!inner (
              id,
              name
            )
          )
        `)
        .eq('client_id', clientId!)
        .order('completed_at', { ascending: false });

      if (logsError) throw logsError;
      if (!logs || logs.length === 0) return [];

      return processLogsToHistory(logs as unknown as RawLogEntry[]);
    },
    enabled: !!clientId,
  });
}
