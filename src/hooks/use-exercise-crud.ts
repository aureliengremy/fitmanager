// useExerciseCrud Hook
// Coach Exercise CRUD: Create, Update, Delete custom exercises
// Coaches can only manage exercises they created (coach_id = current user)

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { queryKeys } from '@/lib/query-keys';
import { useAuth } from '@/hooks/use-auth';
import type { Insertable, Updatable } from '@/types/database';

type ExerciseInsert = Omit<Insertable<'exercises'>, 'id' | 'coach_id' | 'created_at'>;
type ExerciseUpdate = Omit<Updatable<'exercises'>, 'id' | 'coach_id' | 'created_at'>;

interface UpdateExerciseParams {
  id: string;
  data: ExerciseUpdate;
}

/**
 * Hook for coach exercise CRUD operations
 * All mutations invalidate exercise list queries on success
 */
export function useExerciseCrud() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const invalidateExercises = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.exercises.all });
  };

  // Create exercise mutation
  const createMutation = useMutation({
    mutationFn: async (data: ExerciseInsert) => {
      if (!user?.id) throw new Error('User not authenticated');

      const { data: exercise, error } = await supabase
        .from('exercises')
        .insert({
          ...data,
          coach_id: user.id,
        })
        .select()
        .single();

      if (error) throw new Error(error.message);
      return exercise;
    },
    onSuccess: invalidateExercises,
  });

  // Update exercise mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: UpdateExerciseParams) => {
      if (!user?.id) throw new Error('User not authenticated');

      const { data: exercise, error } = await supabase
        .from('exercises')
        .update(data)
        .eq('id', id)
        .eq('coach_id', user.id)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return exercise;
    },
    onSuccess: invalidateExercises,
  });

  // Delete exercise mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!user?.id) throw new Error('User not authenticated');

      const { error } = await supabase
        .from('exercises')
        .delete()
        .eq('id', id)
        .eq('coach_id', user.id);

      if (error) throw new Error(error.message);
    },
    onSuccess: invalidateExercises,
  });

  return {
    createExercise: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    updateExercise: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    deleteExercise: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
}
