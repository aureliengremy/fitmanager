// useExerciseReport Hook
// Submit exercise problem reports

import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/use-auth';
import type { ReportCategory } from '@/types/database';

interface CreateReportParams {
  exerciseId: string;
  category: ReportCategory;
  description?: string;
}

export function useExerciseReport() {
  const { user } = useAuth();

  const mutation = useMutation({
    mutationFn: async ({ exerciseId, category, description }: CreateReportParams) => {
      if (!user?.id) throw new Error('User not authenticated');

      const { error } = await supabase
        .from('exercise_reports')
        .insert({
          exercise_id: exerciseId,
          reporter_id: user.id,
          category,
          description: description?.trim() || null,
        });

      if (error) throw new Error(error.message);
    },
  });

  return {
    submitReport: mutation.mutateAsync,
    isSubmitting: mutation.isPending,
    isSuccess: mutation.isSuccess,
    reset: mutation.reset,
  };
}
