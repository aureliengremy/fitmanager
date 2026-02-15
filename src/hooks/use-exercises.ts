// useExercises Hook
// Story 2.2: Browse Exercise Library
// Fetches all exercises from Supabase with TanStack Query

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { queryKeys } from '@/lib/query-keys';
import type { Exercise } from '@/types/database';

async function fetchExercises(): Promise<Exercise[]> {
  const { data, error } = await supabase
    .from('exercises')
    .select('*')
    .order('muscle_group', { ascending: true })
    .order('name_en', { ascending: true });

  if (error) throw error;
  return data as Exercise[];
}

export function useExercises() {
  const {
    data: exercises,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.exercises.list(),
    queryFn: fetchExercises,
    staleTime: 5 * 60 * 1000, // 5 minutes - exercises don't change often
  });

  return {
    exercises: exercises ?? [],
    isLoading,
    error,
    refetch,
  };
}
