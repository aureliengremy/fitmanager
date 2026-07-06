// Client Active Workout
// Story 6.5: Log Set Performance (SetLogger)
// Story 6.6: Complete Workout Session
// Active workout session with set logging and completion

import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, ChevronLeft, ChevronRight, Dumbbell, AlertCircle, Trash2 } from 'lucide-react';
import { useClientSession } from '@/hooks/use-client-session';
import { useLogSet, useWorkoutSessionLogs, useUpdateLog, useDeleteLog } from '@/hooks/use-performance-logs';
import { useMyProfile } from '@/hooks/use-my-profile';
import { SetLogger, CompletedSet } from '@/components/features/workout/SetLogger';
import { SessionSummary } from '@/components/features/workout/SessionSummary';
import { CLIENT_ROUTES } from '@/router/routes';
import { cn } from '@/lib/utils';
import type { PerformanceLog, PreferredUnit } from '@/types/database';
import { toDisplayWeight, toStorageWeight } from '@/lib/weight-converter';

// Helper to calculate duration - defined outside component for purity
const calculateDuration = (startTime: number): number => {
  return Math.floor((Date.now() - startTime) / 1000);
};

export default function ActiveWorkout() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  // Track workout start time - initialized in effect to avoid impure function during render
  const startTimeRef = useRef<number>(0);
  useEffect(() => {
    if (startTimeRef.current === 0) {
      startTimeRef.current = Date.now();
    }
  }, []);

  // Fetch session data
  const { data: session, isLoading: sessionLoading, error: sessionError } = useClientSession(sessionId);
  const { profile } = useMyProfile();
  const unit: PreferredUnit = (profile?.preferred_unit as PreferredUnit) ?? 'kg';

  // Fetch existing logs
  const { data: logs } = useWorkoutSessionLogs(sessionId, profile?.id);

  // Mutations
  const logSet = useLogSet();
  const updateLog = useUpdateLog();
  const deleteLog = useDeleteLog();

  // Current exercise index
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);

  // Edit dialog state
  const [editingLog, setEditingLog] = useState<PerformanceLog | null>(null);
  const [editWeight, setEditWeight] = useState('');
  const [editReps, setEditReps] = useState('');

  // Completion state
  const [showIncompleteWarning, setShowIncompleteWarning] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  // Get current exercise
  const currentExercise = session?.exercises[currentExerciseIndex];

  // Get logs for current exercise
  const currentExerciseLogs = useMemo(() => {
    if (!currentExercise || !logs) return [];
    return logs[currentExercise.id] ?? [];
  }, [currentExercise, logs]);

  // Calculate next set number
  const nextSetNumber = currentExerciseLogs.length + 1;

  // Get previous set weight for default (converted to display unit)
  const previousWeight = currentExerciseLogs.length > 0
    ? toDisplayWeight(currentExerciseLogs[currentExerciseLogs.length - 1].weight_kg, unit)
    : null;

  // Check if all sets for current exercise are complete
  const allSetsComplete = currentExercise
    ? currentExerciseLogs.length >= currentExercise.sets
    : false;

  // Calculate workout-wide stats
  const workoutStats = useMemo(() => {
    if (!session || !logs) {
      return { exercisesCompleted: 0, totalSets: 0, totalVolumeKg: 0, isComplete: false };
    }

    let exercisesCompleted = 0;
    let totalSetsLogged = 0;
    let totalVolumeKg = 0;

    for (const exercise of session.exercises) {
      const exerciseLogs = logs[exercise.id] ?? [];
      totalSetsLogged += exerciseLogs.length;
      if (exerciseLogs.length >= exercise.sets) {
        exercisesCompleted++;
      }
      for (const log of exerciseLogs) {
        if (log.weight_kg != null) {
          totalVolumeKg += log.weight_kg * log.reps_completed;
        }
      }
    }

    return {
      exercisesCompleted,
      totalSets: totalSetsLogged,
      totalVolumeKg,
      isComplete: exercisesCompleted === session.exercises.length,
    };
  }, [session, logs]);

  // Navigation
  const canGoPrev = currentExerciseIndex > 0;
  const canGoNext = session ? currentExerciseIndex < session.exercises.length - 1 : false;

  const goToPrevExercise = () => {
    if (canGoPrev) setCurrentExerciseIndex(i => i - 1);
  };

  const goToNextExercise = () => {
    if (canGoNext) setCurrentExerciseIndex(i => i + 1);
  };

  // Handle log set
  const handleLogSet = async (weight: number | null, reps: number) => {
    if (!currentExercise) return;

    try {
      await logSet.mutateAsync({
        sessionExerciseId: currentExercise.id,
        setNumber: nextSetNumber,
        weightKg: toStorageWeight(weight, unit),
        repsCompleted: reps,
      });

      // Auto-advance to next exercise if all sets complete
      if (nextSetNumber >= currentExercise.sets && canGoNext) {
        setTimeout(() => goToNextExercise(), 500);
      }
    } catch (error) {
      console.error('Failed to log set:', error);
      toast.error(t('activeWorkout.errors.logFailed'));
    }
  };

  // Open edit dialog
  const openEditDialog = (log: PerformanceLog) => {
    setEditingLog(log);
    setEditWeight(log.weight_kg != null ? String(toDisplayWeight(log.weight_kg, unit)) : '');
    setEditReps(String(log.reps_completed));
  };

  // Handle edit save
  const handleEditSave = async () => {
    if (!editingLog) return;

    try {
      await updateLog.mutateAsync({
        id: editingLog.id,
        weightKg: toStorageWeight(editWeight === '' ? null : parseFloat(editWeight), unit),
        repsCompleted: parseInt(editReps) || editingLog.reps_completed,
      });
      setEditingLog(null);
    } catch (error) {
      console.error('Failed to update log:', error);
      toast.error(t('activeWorkout.errors.updateFailed'));
    }
  };

  // Handle delete
  const handleDelete = async () => {
    if (!editingLog) return;

    try {
      await deleteLog.mutateAsync(editingLog.id);
      setEditingLog(null);
    } catch (error) {
      console.error('Failed to delete log:', error);
      toast.error(t('activeWorkout.errors.deleteFailed'));
    }
  };

  // Track final duration when completing
  const [workoutDuration, setWorkoutDuration] = useState(0);

  // Handle finish workout - useCallback to avoid purity issues
  const handleFinishWorkout = useCallback(() => {
    if (!workoutStats.isComplete) {
      setShowIncompleteWarning(true);
    } else {
      setWorkoutDuration(calculateDuration(startTimeRef.current));
      setShowSummary(true);
    }
  }, [workoutStats.isComplete]);

  // Confirm finish despite incomplete
  const handleConfirmFinish = useCallback(() => {
    setShowIncompleteWarning(false);
    setWorkoutDuration(calculateDuration(startTimeRef.current));
    setShowSummary(true);
  }, []);

  if (sessionLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <div>
            <Skeleton className="h-7 w-48 mb-2" />
            <Skeleton className="h-5 w-32" />
          </div>
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (sessionError || !session) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold">{t('activeWorkout.title')}</h1>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mb-4" />
            <p className="text-destructive">{t('activeWorkout.errors.loadFailed')}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!currentExercise) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(CLIENT_ROUTES.TODAY)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold">{session.name}</h1>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Dumbbell className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">{t('activeWorkout.noExercises')}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show summary after workout completion
  if (showSummary) {
    return (
      <SessionSummary
        sessionName={session.name}
        duration={workoutDuration}
        exercisesCompleted={workoutStats.exercisesCompleted}
        totalExercises={session.exercises.length}
        setsLogged={workoutStats.totalSets}
        totalVolumeKg={workoutStats.totalVolumeKg}
        unit={unit}
        onFinish={() => navigate(CLIENT_ROUTES.TODAY)}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold truncate">{session.name}</h1>
          <p className="text-sm text-muted-foreground">
            {t('activeWorkout.exerciseOf', {
              current: currentExerciseIndex + 1,
              total: session.exercises.length,
            })}
          </p>
        </div>
      </div>

      {/* Exercise navigation */}
      <div className="flex items-center justify-between gap-2">
        <Button
          variant="outline"
          size="icon"
          className="h-11 w-11 shrink-0"
          onClick={goToPrevExercise}
          disabled={!canGoPrev}
        >
          <ChevronLeft className="h-5 w-5" />
          <span className="sr-only">{t('actions.back')}</span>
        </Button>

        <Card className="flex-1">
          <CardHeader className="pb-2 pt-3 px-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">
                {i18n.language === 'fr' ? currentExercise.exercise.name_fr : currentExercise.exercise.name_en}
              </CardTitle>
              {allSetsComplete && (
                <Badge variant="default" className="bg-green-500">
                  {t('activeWorkout.complete')}
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              {t('activeWorkout.setsReps', {
                sets: currentExercise.sets,
                reps: currentExercise.target_reps,
              })}
              {currentExercise.rest_seconds > 0 && ` • ${currentExercise.rest_seconds}s ${t('activeWorkout.rest')}`}
            </p>
          </CardHeader>
        </Card>

        <Button
          variant="outline"
          size="icon"
          className="h-11 w-11 shrink-0"
          onClick={goToNextExercise}
          disabled={!canGoNext}
        >
          <ChevronRight className="h-5 w-5" />
          <span className="sr-only">{t('actions.continue')}</span>
        </Button>
      </div>

      {/* Coach notes */}
      {currentExercise.notes && (
        <div className="text-sm bg-muted/50 rounded-lg p-3">
          <span className="font-medium">{t('activeWorkout.coachNotes')}: </span>
          {currentExercise.notes}
        </div>
      )}

      {/* Completed sets */}
      {currentExerciseLogs.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">
            {t('activeWorkout.completedSets')}
          </p>
          <div className="space-y-2">
            {currentExerciseLogs.map((log) => (
              <CompletedSet
                key={log.id}
                setNumber={log.set_number}
                weight={toDisplayWeight(log.weight_kg, unit)}
                reps={log.reps_completed}
                unit={unit}
                onEdit={() => openEditDialog(log)}
              />
            ))}
          </div>
        </div>
      )}

      {/* SetLogger for next set */}
      {!allSetsComplete && (
        <SetLogger
          key={`${currentExercise.id}-${nextSetNumber}`}
          setNumber={nextSetNumber}
          totalSets={currentExercise.sets}
          targetReps={currentExercise.target_reps}
          previousWeight={previousWeight}
          unit={unit}
          onLog={handleLogSet}
          isLogging={logSet.isPending}
        />
      )}

      {/* All sets complete message */}
      {allSetsComplete && (
        <div className={cn(
          "text-center p-6 rounded-lg",
          "bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800"
        )}>
          <p className="text-lg font-medium text-green-700 dark:text-green-300">
            {t('activeWorkout.exerciseComplete')}
          </p>
          {canGoNext ? (
            <Button className="mt-4" onClick={goToNextExercise}>
              {t('activeWorkout.nextExercise')}
            </Button>
          ) : (
            <Button className="mt-4" onClick={handleFinishWorkout}>
              {t('activeWorkout.finishWorkout')}
            </Button>
          )}
        </div>
      )}

      {/* Edit dialog */}
      <Dialog open={!!editingLog} onOpenChange={() => setEditingLog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('activeWorkout.editSet')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>{t('setLogger.weight')}</Label>
              <div className="relative">
                <Input
                  type="number"
                  inputMode="decimal"
                  value={editWeight}
                  onChange={(e) => setEditWeight(e.target.value)}
                  placeholder="0"
                  className="pr-10"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                  {t(`units.${unit}`)}
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <Label>{t('setLogger.reps')}</Label>
              <Input
                type="number"
                inputMode="numeric"
                value={editReps}
                onChange={(e) => setEditReps(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteLog.isPending}
              className="sm:mr-auto"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              {t('actions.delete')}
            </Button>
            <Button variant="outline" onClick={() => setEditingLog(null)}>
              {t('actions.cancel')}
            </Button>
            <Button onClick={handleEditSave} disabled={updateLog.isPending}>
              {t('actions.save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Incomplete workout warning dialog */}
      <Dialog open={showIncompleteWarning} onOpenChange={setShowIncompleteWarning}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('activeWorkout.incompleteWarning')}</DialogTitle>
            <DialogDescription>
              {t('activeWorkout.incompleteWarningDesc')}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setShowIncompleteWarning(false)}>
              {t('activeWorkout.goBack')}
            </Button>
            <Button onClick={handleConfirmFinish}>
              {t('activeWorkout.completeAnyway')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
