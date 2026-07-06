// usePrograms Hook
// Story 3.1: Create New Program
// Fetches and manages coach's workout programs

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { queryKeys } from '@/lib/query-keys';
import { useAuth } from '@/hooks/use-auth';
import type { Program } from '@/types/database';

interface ProgramWithSessionCount extends Program {
  session_count: number;
}

async function fetchPrograms(coachId: string): Promise<ProgramWithSessionCount[]> {
  const { data, error } = await supabase
    .from('programs')
    .select(`
      *,
      workout_sessions(count)
    `)
    .eq('coach_id', coachId)
    .eq('is_deleted', false)
    .order('created_at', { ascending: false });

  if (error) throw error;

  // Transform the response to include session_count
  return (data ?? []).map((program) => ({
    ...program,
    session_count: program.workout_sessions?.[0]?.count ?? 0,
  }));
}

export function usePrograms() {
  const { user } = useAuth();

  const {
    data: programs,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.programs.list(user?.id ?? ''),
    queryFn: () => fetchPrograms(user!.id),
    enabled: !!user?.id,
  });

  return {
    programs: programs ?? [],
    isLoading,
    error,
    refetch,
  };
}

interface CreateProgramInput {
  name: string;
  description?: string;
}

export function useCreateProgram() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: CreateProgramInput) => {
      const { data: program, error } = await supabase
        .from('programs')
        .insert({
          coach_id: user!.id,
          name: data.name,
          description: data.description || null,
        })
        .select()
        .single();

      if (error) throw error;
      return program;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.programs.all });
    },
  });
}

// Read path intentionally has no coach_id filter: clients may read programs
// assigned to them. RLS is the authorization boundary for reads.
async function fetchProgram(id: string): Promise<Program | null> {
  const { data, error } = await supabase
    .from('programs')
    .select('*')
    .eq('id', id)
    .eq('is_deleted', false)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null; // Not found
    throw error;
  }
  return data;
}

export function useProgram(id: string | undefined) {
  const {
    data: program,
    isLoading,
    error,
  } = useQuery({
    queryKey: queryKeys.programs.detail(id ?? ''),
    queryFn: () => fetchProgram(id!),
    enabled: !!id,
  });

  return {
    program: program ?? null,
    isLoading,
    error,
  };
}

// Story 3.8: Edit Existing Program
interface UpdateProgramInput {
  name?: string;
  description?: string | null;
}

// Exported for testing — scoped on coach_id as defense-in-depth on top of RLS.
export async function updateProgramForCoach(
  programId: string,
  coachId: string,
  data: UpdateProgramInput
) {
  const { data: program, error } = await supabase
    .from('programs')
    .update(data)
    .eq('id', programId)
    .eq('coach_id', coachId)
    .select()
    .single();

  if (error) throw error;
  return program;
}

export function useUpdateProgram(programId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: UpdateProgramInput) => {
      if (!user?.id) throw new Error('NOT_AUTHENTICATED');
      return updateProgramForCoach(programId, user.id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.programs.detail(programId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.programs.all });
    },
  });
}

// Story 3.7: Duplicate Program
interface DuplicateProgramInput {
  programId: string;
  copySuffix: string; // Translated "(Copy)" suffix
}

export function useDuplicateProgram() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ programId, copySuffix }: DuplicateProgramInput) => {
      let newProgramId: string | null = null;

      try {
        // Step 1: Fetch the original program
        const { data: originalProgram, error: programError } = await supabase
          .from('programs')
          .select('*')
          .eq('id', programId)
          .single();

        if (programError) throw programError;

        // Step 2: Create a copy of the program with translated suffix
        const { data: newProgram, error: newProgramError } = await supabase
          .from('programs')
          .insert({
            coach_id: user!.id,
            name: `${originalProgram.name} ${copySuffix}`,
            description: originalProgram.description,
          })
          .select()
          .single();

        if (newProgramError) throw newProgramError;
        newProgramId = newProgram.id;

        // Step 3: Fetch all sessions from the original program
        const { data: originalSessions, error: sessionsError } = await supabase
          .from('workout_sessions')
          .select('*')
          .eq('program_id', programId)
          .order('order_index', { ascending: true });

        if (sessionsError) throw sessionsError;

        // Step 4: For each session, create a copy and copy its exercises
        for (const session of originalSessions ?? []) {
          // Create new session
          const { data: newSession, error: newSessionError } = await supabase
            .from('workout_sessions')
            .insert({
              program_id: newProgram.id,
              name: session.name,
              order_index: session.order_index,
            })
            .select()
            .single();

          if (newSessionError) throw newSessionError;

          // Fetch exercises for this session
          const { data: sessionExercises, error: exercisesError } = await supabase
            .from('session_exercises')
            .select('*')
            .eq('session_id', session.id)
            .order('order_index', { ascending: true });

          if (exercisesError) throw exercisesError;

          // Copy exercises to new session
          if (sessionExercises && sessionExercises.length > 0) {
            const exerciseCopies = sessionExercises.map((ex) => ({
              session_id: newSession.id,
              exercise_id: ex.exercise_id,
              order_index: ex.order_index,
              sets: ex.sets,
              target_reps: ex.target_reps,
              rest_seconds: ex.rest_seconds,
              notes: ex.notes,
            }));

            const { error: insertExercisesError } = await supabase
              .from('session_exercises')
              .insert(exerciseCopies);

            if (insertExercisesError) throw insertExercisesError;
          }
        }

        return newProgram;
      } catch (error) {
        // Cleanup: delete partially created program if duplication failed
        if (newProgramId) {
          // Soft delete by setting is_deleted flag (sessions cascade via RLS or will be orphaned but hidden)
          await supabase
            .from('programs')
            .update({ is_deleted: true })
            .eq('id', newProgramId);
        }
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.programs.all });
    },
  });
}

// Story 3.9: Delete Program
export function useDeleteProgram() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (programId: string) => {
      // Soft delete by setting is_deleted = true
      const { error } = await supabase
        .from('programs')
        .update({ is_deleted: true })
        .eq('id', programId);

      if (error) throw error;
      return programId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.programs.all });
    },
  });
}
