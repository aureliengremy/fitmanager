// Coach Exercises - Exercise Library Page
// Story 2.2: Browse Exercise Library
// Story 2.3: Search Exercises by Name
// Story 2.4: Filter Exercises by Muscle Group
// Story 2.5: View Exercise Details

import { useState, useMemo, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshCw, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { ExerciseCard, MuscleGroupFilter, ExerciseDetailDialog } from '@/components/features/exercise';
import { useExercises } from '@/hooks/use-exercises';
import { useDebounce } from '@/hooks/use-debounce';
import type { MuscleGroup, Exercise } from '@/types/database';

export default function CoachExercises() {
  const { t } = useTranslation();
  const { exercises, isLoading, error, refetch } = useExercises();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMuscleGroups, setSelectedMuscleGroups] = useState<MuscleGroup[]>([]);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const debouncedSearch = useDebounce(searchQuery, 300);

  // Open exercise detail dialog
  const openExerciseDetail = useCallback((exercise: Exercise) => {
    setSelectedExercise(exercise);
    setIsDetailOpen(true);
  }, []);

  // Toggle muscle group selection
  const toggleMuscleGroup = useCallback((group: MuscleGroup) => {
    setSelectedMuscleGroups((prev) =>
      prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group]
    );
  }, []);

  // Clear all muscle group filters
  const clearMuscleGroupFilters = useCallback(() => {
    setSelectedMuscleGroups([]);
  }, []);

  // Filter exercises based on muscle groups and search term
  const filteredExercises = useMemo(() => {
    let result = exercises;

    // Apply muscle group filter (OR logic)
    if (selectedMuscleGroups.length > 0) {
      result = result.filter((ex) =>
        selectedMuscleGroups.includes(ex.muscle_group as MuscleGroup)
      );
    }

    // Apply search filter
    if (debouncedSearch.trim()) {
      const searchLower = debouncedSearch.toLowerCase().trim();
      result = result.filter(
        (ex) =>
          ex.name_en.toLowerCase().includes(searchLower) ||
          ex.name_fr.toLowerCase().includes(searchLower)
      );
    }

    return result;
  }, [exercises, selectedMuscleGroups, debouncedSearch]);

  const hasSearchQuery = debouncedSearch.trim().length > 0;
  const hasFilters = hasSearchQuery || selectedMuscleGroups.length > 0;
  const showNoResults = !isLoading && !error && hasFilters && filteredExercises.length === 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('exercises.title')}</h1>
        {!isLoading && !error && (
          <p className="text-muted-foreground">
            {hasFilters
              ? t('exercises.countFiltered', {
                  count: filteredExercises.length,
                  total: exercises.length,
                })
              : t('exercises.count', { count: exercises.length })}
          </p>
        )}
      </div>

      {/* Search and Filters */}
      {!error && (
        <div className="space-y-4">
          {/* Search Field */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              ref={searchInputRef}
              type="text"
              placeholder={t('exercises.search')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-10"
              aria-label={t('exercises.search')}
            />
            {searchQuery && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 p-0"
                onClick={() => {
                  setSearchQuery('');
                  searchInputRef.current?.focus();
                }}
                aria-label={t('actions.clear')}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Muscle Group Filters */}
          <MuscleGroupFilter
            selectedGroups={selectedMuscleGroups}
            onToggle={toggleMuscleGroup}
            onClear={clearMuscleGroupFilters}
          />
        </div>
      )}

      {/* Error State */}
      {error && (
        <Card role="alert" aria-live="polite">
          <CardContent className="p-6 text-center">
            <p className="text-destructive mb-4">{t('exercises.errors.loadFailed')}</p>
            <Button onClick={() => refetch()} variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              {t('actions.retry')}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <Skeleton className="h-5 w-3/4 mb-2" />
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-5 w-20" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* No Results State */}
      {showNoResults && (
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground">
              {hasSearchQuery
                ? t('exercises.noResults', { query: debouncedSearch })
                : t('exercises.noResultsFiltered')}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Exercise Grid */}
      {!isLoading && !error && filteredExercises.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredExercises.map((exercise) => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              onClick={() => openExerciseDetail(exercise)}
            />
          ))}
        </div>
      )}

      {/* Exercise Detail Dialog */}
      <ExerciseDetailDialog
        exercise={selectedExercise}
        open={isDetailOpen}
        onOpenChange={setIsDetailOpen}
      />

      {/* Empty State (no exercises in database) */}
      {!isLoading && !error && exercises.length === 0 && (
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground">{t('exercises.empty')}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
