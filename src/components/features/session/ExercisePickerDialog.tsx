// ExercisePickerDialog Component
// Story 3.3: Add Exercises to Session
// Modal for selecting an exercise from the library

import { useState, useMemo, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ExerciseCard, MuscleGroupFilter } from '@/components/features/exercise';
import { useExercises } from '@/hooks/use-exercises';
import { useDebounce } from '@/hooks/use-debounce';
import type { MuscleGroup, Exercise } from '@/types/database';

interface ExercisePickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (exercise: Exercise) => void;
  isLoading?: boolean;
}

export function ExercisePickerDialog({
  open,
  onOpenChange,
  onSelect,
  isLoading = false,
}: ExercisePickerDialogProps) {
  const { t } = useTranslation();
  const { exercises, isLoading: exercisesLoading, error } = useExercises();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMuscleGroups, setSelectedMuscleGroups] = useState<MuscleGroup[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const debouncedSearch = useDebounce(searchQuery, 300);

  // Reset state when dialog closes
  const handleOpenChange = useCallback((newOpen: boolean) => {
    if (!newOpen) {
      setSearchQuery('');
      setSelectedMuscleGroups([]);
    }
    onOpenChange(newOpen);
  }, [onOpenChange]);

  // Toggle muscle group selection
  const toggleMuscleGroup = useCallback((group: MuscleGroup) => {
    setSelectedMuscleGroups((prev) =>
      prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group]
    );
  }, []);

  // Clear all filters
  const clearFilters = useCallback(() => {
    setSelectedMuscleGroups([]);
  }, []);

  // Filter exercises
  const filteredExercises = useMemo(() => {
    let result = exercises;

    if (selectedMuscleGroups.length > 0) {
      result = result.filter((ex) =>
        selectedMuscleGroups.includes(ex.muscle_group as MuscleGroup)
      );
    }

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
  const showNoResults = !exercisesLoading && !error && hasFilters && filteredExercises.length === 0;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{t('sessionExercises.pickExercise')}</DialogTitle>
          <DialogDescription>
            {t('sessionExercises.pickExerciseDescription')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
          {/* Search */}
          <div className="relative">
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
            onClear={clearFilters}
          />

          {/* Exercise Grid */}
          <div className="flex-1 overflow-y-auto">
            {exercisesLoading && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Card key={i}>
                    <CardContent className="p-3">
                      <Skeleton className="h-4 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-1/2" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {showNoResults && (
              <div className="text-center py-8 text-muted-foreground">
                {hasSearchQuery
                  ? t('exercises.noResults', { query: debouncedSearch })
                  : t('exercises.noResultsFiltered')}
              </div>
            )}

            {!exercisesLoading && !error && filteredExercises.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {filteredExercises.map((exercise) => (
                  <div
                    key={exercise.id}
                    className={isLoading ? 'opacity-50 pointer-events-none' : ''}
                  >
                    <ExerciseCard
                      exercise={exercise}
                      onClick={() => onSelect(exercise)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
