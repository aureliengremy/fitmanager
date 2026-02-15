// SessionCard Component
// Story 3.2: Add Sessions to Program
// Story 3.3: Add Exercises to Session (expandable)
// Story 3.6: Reorder Exercises in Session
// Story 3.8: Edit Existing Program (delete session)
// Displays a session in the program editor with expandable exercise list

import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ChevronDown, ChevronRight, Dumbbell, Plus, Trash2, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExerciseCard } from './SessionExerciseCard';
import { ExercisePickerDialog } from './ExercisePickerDialog';
import {
  useSessionExercises,
  useAddExerciseToSession,
  useReorderExercises,
  useDeleteSessionExercise,
} from '@/hooks/use-session-exercises';
import type { Exercise } from '@/types/database';

interface SessionCardProps {
  id: string;
  name: string;
  onDelete?: () => void;
  isDeleting?: boolean;
}

export function SessionCard({ id, name, onDelete, isDeleting = false }: SessionCardProps) {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const { sessionExercises, isLoading } = useSessionExercises(isExpanded ? id : undefined);
  const addExercise = useAddExerciseToSession(id);
  const reorderExercises = useReorderExercises(id);
  const deleteExercise = useDeleteSessionExercise(id);

  const handleDeleteExercise = useCallback(
    async (sessionExerciseId: string) => {
      try {
        await deleteExercise.mutateAsync(sessionExerciseId);
        toast.success(t('sessionExercises.deleted'));
      } catch {
        toast.error(t('sessionExercises.errors.deleteFailed'));
      }
    },
    [deleteExercise, t]
  );

  const handleDeleteSession = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (onDelete && window.confirm(t('sessions.confirmDelete'))) {
        onDelete();
      }
    },
    [onDelete, t]
  );

  const handleAddExercise = useCallback(
    async (exercise: Exercise) => {
      try {
        await addExercise.mutateAsync({ exerciseId: exercise.id });
        setIsPickerOpen(false);
        toast.success(t('sessionExercises.added'));
      } catch {
        toast.error(t('sessionExercises.errors.addFailed'));
      }
    },
    [addExercise, t]
  );

  const handleMoveUp = useCallback(
    async (index: number) => {
      if (index <= 0) return;
      const current = sessionExercises[index];
      const target = sessionExercises[index - 1];

      try {
        await reorderExercises.mutateAsync({
          exerciseId: current.id,
          targetId: target.id,
          exerciseOrderIndex: current.order_index,
          targetOrderIndex: target.order_index,
        });
      } catch {
        toast.error(t('sessionExercises.errors.reorderFailed'));
      }
    },
    [sessionExercises, reorderExercises, t]
  );

  const handleMoveDown = useCallback(
    async (index: number) => {
      if (index >= sessionExercises.length - 1) return;
      const current = sessionExercises[index];
      const target = sessionExercises[index + 1];

      try {
        await reorderExercises.mutateAsync({
          exerciseId: current.id,
          targetId: target.id,
          exerciseOrderIndex: current.order_index,
          targetOrderIndex: target.order_index,
        });
      } catch {
        toast.error(t('sessionExercises.errors.reorderFailed'));
      }
    },
    [sessionExercises, reorderExercises, t]
  );

  const toggleExpand = useCallback(() => {
    setIsExpanded((prev) => !prev);
  }, []);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleExpand();
    }
  }, [toggleExpand]);

  const canReorder = sessionExercises.length > 1;

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader
        className="pb-2 cursor-pointer"
        onClick={toggleExpand}
        onKeyDown={handleKeyDown}
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
        aria-controls={`session-${id}-content`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )}
            <CardTitle className="text-base">{name}</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            {isExpanded && (
              <div className="flex items-center text-sm text-muted-foreground">
                <Dumbbell className="h-4 w-4 mr-1" />
                {t('sessions.exerciseCount', { count: sessionExercises.length })}
              </div>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                onClick={handleDeleteSession}
                disabled={isDeleting}
                aria-label={t('sessions.deleteSession')}
              >
                {isDeleting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent id={`session-${id}-content`} className="pt-2">
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : (
            <>
              {sessionExercises.length > 0 ? (
                <div className="space-y-2 mb-4">
                  {sessionExercises.map((se, index) => (
                    <SessionExerciseCard
                      key={se.id}
                      sessionExercise={se}
                      sessionId={id}
                      canReorder={canReorder}
                      isFirst={index === 0}
                      isLast={index === sessionExercises.length - 1}
                      onMoveUp={() => handleMoveUp(index)}
                      onMoveDown={() => handleMoveDown(index)}
                      isReordering={reorderExercises.isPending}
                      onDelete={() => handleDeleteExercise(se.id)}
                      isDeleting={deleteExercise.isPending}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  {t('sessionExercises.empty')}
                </p>
              )}

              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsPickerOpen(true);
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                {t('sessionExercises.addExercise')}
              </Button>
            </>
          )}

          <ExercisePickerDialog
            open={isPickerOpen}
            onOpenChange={setIsPickerOpen}
            onSelect={handleAddExercise}
            isLoading={addExercise.isPending}
          />
        </CardContent>
      )}
    </Card>
  );
}
