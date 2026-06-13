// Coach Exercises - Exercise Library Page
// Story 2.2: Browse Exercise Library
// Story 2.3: Search Exercises by Name
// Story 2.4: Filter Exercises by Muscle Group
// Story 2.5: View Exercise Details
// Coach Exercise CRUD: Create, Edit, Delete custom exercises

import { useState, useMemo, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, RefreshCw, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { ExerciseCard, MuscleGroupFilter, EquipmentFilter, ExerciseDetailDialog, ExerciseFormDialog } from '@/components/features/exercise';
import type { ExerciseFormData } from '@/components/features/exercise';
import { useExercises } from '@/hooks/use-exercises';
import { useExerciseCrud } from '@/hooks/use-exercise-crud';
import { useAuth } from '@/hooks/use-auth';
import { useDebounce } from '@/hooks/use-debounce';
import type { MuscleGroup, Equipment, Exercise } from '@/types/database';

export default function CoachExercises() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { exercises, isLoading, error, refetch } = useExercises();
  const { createExercise, isCreating, updateExercise, isUpdating, deleteExercise, isDeleting } = useExerciseCrud();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMuscleGroups, setSelectedMuscleGroups] = useState<MuscleGroup[]>([]);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment[]>([]);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const debouncedSearch = useDebounce(searchQuery, 300);

  // Check if the current user owns an exercise
  const userId = user?.id;
  const isExerciseOwner = useCallback(
    (exercise: Exercise) => !!userId && exercise.coach_id === userId,
    [userId]
  );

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

  // Toggle equipment selection
  const toggleEquipment = useCallback((eq: Equipment) => {
    setSelectedEquipment((prev) =>
      prev.includes(eq) ? prev.filter((e) => e !== eq) : [...prev, eq]
    );
  }, []);

  // Clear all equipment filters
  const clearEquipmentFilters = useCallback(() => {
    setSelectedEquipment([]);
  }, []);

  // Open form dialog for creating
  const handleNewExercise = useCallback(() => {
    setEditingExercise(null);
    setIsFormOpen(true);
  }, []);

  // Open form dialog for editing (from detail dialog)
  const handleEditExercise = useCallback((exercise: Exercise) => {
    setIsDetailOpen(false);
    setEditingExercise(exercise);
    setIsFormOpen(true);
  }, []);

  // Handle form submission (create or update)
  const handleFormSubmit = useCallback(
    async (data: ExerciseFormData) => {
      try {
        if (editingExercise) {
          await updateExercise({
            id: editingExercise.id,
            data: {
              name_en: data.name_en,
              name_fr: data.name_fr,
              description_en: data.description_en || null,
              description_fr: data.description_fr || null,
              muscle_group: data.muscle_group,
              difficulty: data.difficulty,
            },
          });
        } else {
          await createExercise({
            name_en: data.name_en,
            name_fr: data.name_fr,
            description_en: data.description_en || null,
            description_fr: data.description_fr || null,
            muscle_group: data.muscle_group,
            difficulty: data.difficulty,
          });
        }
        setIsFormOpen(false);
        setEditingExercise(null);
      } catch {
        // Error is handled by TanStack Query - mutation state shows error
      }
    },
    [editingExercise, createExercise, updateExercise]
  );

  // Handle delete (from detail dialog)
  const handleDeleteExercise = useCallback(
    async (exercise: Exercise) => {
      try {
        await deleteExercise(exercise.id);
        setIsDetailOpen(false);
        setSelectedExercise(null);
      } catch {
        // Error is handled by TanStack Query
      }
    },
    [deleteExercise]
  );

  // Filter exercises based on muscle groups, equipment and search term
  const filteredExercises = useMemo(() => {
    let result = exercises;

    // Apply muscle group filter (OR logic)
    if (selectedMuscleGroups.length > 0) {
      result = result.filter((ex) =>
        selectedMuscleGroups.includes(ex.muscle_group as MuscleGroup)
      );
    }

    // Apply equipment filter (OR logic)
    if (selectedEquipment.length > 0) {
      result = result.filter((ex) =>
        selectedEquipment.includes(ex.equipment as Equipment)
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
  }, [exercises, selectedMuscleGroups, selectedEquipment, debouncedSearch]);

  const hasSearchQuery = debouncedSearch.trim().length > 0;
  const hasFilters = hasSearchQuery || selectedMuscleGroups.length > 0 || selectedEquipment.length > 0;
  const showNoResults = !isLoading && !error && hasFilters && filteredExercises.length === 0;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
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
        <Button onClick={handleNewExercise}>
          <Plus className="mr-2 h-4 w-4" />
          {t('exercises.form.newExercise')}
        </Button>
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

          {/* Equipment Filters */}
          <EquipmentFilter
            selectedEquipment={selectedEquipment}
            onToggle={toggleEquipment}
            onClear={clearEquipmentFilters}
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
            <Card key={i} className="overflow-hidden">
              <Skeleton className="aspect-[4/3] w-full" />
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
        isOwner={selectedExercise ? isExerciseOwner(selectedExercise) : false}
        onEdit={handleEditExercise}
        onDelete={handleDeleteExercise}
        isDeleting={isDeleting}
      />

      {/* Exercise Form Dialog (Create/Edit) */}
      <ExerciseFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleFormSubmit}
        exercise={editingExercise}
        isLoading={isCreating || isUpdating}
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
