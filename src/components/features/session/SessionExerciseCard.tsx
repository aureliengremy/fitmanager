// SessionExerciseCard Component
// Story 3.3: Add Exercises to Session
// Story 3.4: Configure Exercise Parameters (editable)
// Story 3.5: Add Notes to Exercise
// Story 3.6: Reorder Exercises in Session
// Story 3.8: Delete Exercise from Session
// Displays an exercise in a session with editable parameters, notes, and reorder controls

import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Loader2, StickyNote, ChevronDown, ChevronRight, ChevronUp, Trash2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  type SessionExerciseWithDetails,
  useUpdateSessionExercise,
  EXERCISE_CONSTRAINTS,
} from '@/hooks/use-session-exercises';

interface SessionExerciseCardProps {
  sessionExercise: SessionExerciseWithDetails;
  sessionId: string;
  canReorder?: boolean;
  isFirst?: boolean;
  isLast?: boolean;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  isReordering?: boolean;
  onDelete?: () => void;
  isDeleting?: boolean;
}

export function SessionExerciseCard({
  sessionExercise,
  sessionId,
  canReorder = false,
  isFirst = false,
  isLast = false,
  onMoveUp,
  onMoveDown,
  isReordering = false,
  onDelete,
  isDeleting = false,
}: SessionExerciseCardProps) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage || 'en';
  const updateExercise = useUpdateSessionExercise(sessionId);

  // Track which field is being edited to show local value during edit
  const [editingField, setEditingField] = useState<string | null>(null);
  const [localValue, setLocalValue] = useState<number>(0);

  // Notes state
  const [isNotesExpanded, setIsNotesExpanded] = useState(false);
  const [localNotes, setLocalNotes] = useState<string>('');

  const exerciseName = language === 'fr'
    ? sessionExercise.exercise.name_fr
    : sessionExercise.exercise.name_en;

  const hasNotes = !!sessionExercise.notes;
  const isPending = updateExercise.isPending || isReordering;

  const handleFocus = useCallback((field: string, currentValue: number) => {
    setEditingField(field);
    setLocalValue(currentValue);
  }, []);

  const handleChange = useCallback((value: number) => {
    setLocalValue(value);
  }, []);

  const handleBlur = useCallback(
    async (field: 'sets' | 'target_reps' | 'rest_seconds', originalValue: number) => {
      setEditingField(null);

      // Only save if value changed
      if (localValue === originalValue) return;

      try {
        await updateExercise.mutateAsync({
          id: sessionExercise.id,
          [field]: localValue,
        });
      } catch {
        toast.error(t('errors.generic'));
      }
    },
    [localValue, sessionExercise.id, updateExercise, t]
  );

  const getDisplayValue = (field: string, serverValue: number) => {
    return editingField === field ? localValue : serverValue;
  };

  // Notes handlers
  const handleNotesToggle = useCallback(() => {
    if (!isNotesExpanded) {
      setLocalNotes(sessionExercise.notes || '');
    }
    setIsNotesExpanded((prev) => !prev);
  }, [isNotesExpanded, sessionExercise.notes]);

  const handleNotesSave = useCallback(async () => {
    const trimmedNotes = localNotes.trim();
    const currentNotes = sessionExercise.notes || '';

    // Only save if changed
    if (trimmedNotes === currentNotes) return;

    try {
      await updateExercise.mutateAsync({
        id: sessionExercise.id,
        notes: trimmedNotes || null,
      });
    } catch {
      toast.error(t('errors.generic'));
      setLocalNotes(sessionExercise.notes || '');
    }
  }, [localNotes, sessionExercise.id, sessionExercise.notes, updateExercise, t]);

  return (
    <Card>
      <CardContent className="p-3">
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-medium text-sm">{exerciseName}</h4>
          <div className="flex items-center gap-1">
            {/* Reorder buttons - min 44px touch targets per NFR-A3 */}
            {canReorder && (
              <div className="flex items-center mr-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11 min-h-[44px] min-w-[44px]"
                  onClick={onMoveUp}
                  disabled={isFirst || isReordering}
                  aria-label={t('sessionExercises.moveUp')}
                >
                  <ChevronUp className="h-5 w-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11 min-h-[44px] min-w-[44px]"
                  onClick={onMoveDown}
                  disabled={isLast || isReordering}
                  aria-label={t('sessionExercises.moveDown')}
                >
                  <ChevronDown className="h-5 w-5" />
                </Button>
              </div>
            )}
            {hasNotes && !isNotesExpanded && (
              <StickyNote className="h-3 w-3 text-amber-500" aria-label={t('sessionExercises.hasNotes')} />
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                onClick={onDelete}
                disabled={isDeleting}
                aria-label={t('sessionExercises.deleteExercise')}
              >
                {isDeleting ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Trash2 className="h-3 w-3" />
                )}
              </Button>
            )}
            {isPending && !isDeleting && (
              <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
            )}
          </div>
        </div>

        {/* Parameters */}
        <div className="grid grid-cols-3 gap-2">
          {/* Sets */}
          <div className="space-y-1">
            <Label htmlFor={`sets-${sessionExercise.id}`} className="text-xs text-muted-foreground">
              {t('sessionExercises.sets')}
            </Label>
            <Input
              id={`sets-${sessionExercise.id}`}
              type="number"
              min={EXERCISE_CONSTRAINTS.sets.min}
              max={EXERCISE_CONSTRAINTS.sets.max}
              value={getDisplayValue('sets', sessionExercise.sets)}
              onFocus={() => handleFocus('sets', sessionExercise.sets)}
              onChange={(e) => handleChange(parseInt(e.target.value) || EXERCISE_CONSTRAINTS.sets.default)}
              onBlur={() => handleBlur('sets', sessionExercise.sets)}
              className="h-8 text-sm"
            />
          </div>

          {/* Reps */}
          <div className="space-y-1">
            <Label htmlFor={`reps-${sessionExercise.id}`} className="text-xs text-muted-foreground">
              {t('sessionExercises.reps')}
            </Label>
            <Input
              id={`reps-${sessionExercise.id}`}
              type="number"
              min={EXERCISE_CONSTRAINTS.reps.min}
              max={EXERCISE_CONSTRAINTS.reps.max}
              value={getDisplayValue('reps', sessionExercise.target_reps)}
              onFocus={() => handleFocus('reps', sessionExercise.target_reps)}
              onChange={(e) => handleChange(parseInt(e.target.value) || EXERCISE_CONSTRAINTS.reps.default)}
              onBlur={() => handleBlur('target_reps', sessionExercise.target_reps)}
              className="h-8 text-sm"
            />
          </div>

          {/* Rest */}
          <div className="space-y-1">
            <Label htmlFor={`rest-${sessionExercise.id}`} className="text-xs text-muted-foreground">
              {t('sessionExercises.restSeconds')}
            </Label>
            <Input
              id={`rest-${sessionExercise.id}`}
              type="number"
              min={EXERCISE_CONSTRAINTS.rest.min}
              max={EXERCISE_CONSTRAINTS.rest.max}
              value={getDisplayValue('rest', sessionExercise.rest_seconds)}
              onFocus={() => handleFocus('rest', sessionExercise.rest_seconds)}
              onChange={(e) => handleChange(parseInt(e.target.value) ?? EXERCISE_CONSTRAINTS.rest.default)}
              onBlur={() => handleBlur('rest_seconds', sessionExercise.rest_seconds)}
              className="h-8 text-sm"
            />
          </div>
        </div>

        {/* Notes Section */}
        <div className="mt-3 pt-2 border-t">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start h-7 px-1 text-xs text-muted-foreground hover:text-foreground"
            onClick={handleNotesToggle}
            aria-expanded={isNotesExpanded}
            aria-controls={`notes-${sessionExercise.id}`}
          >
            {isNotesExpanded ? (
              <ChevronDown className="h-3 w-3 mr-1" />
            ) : (
              <ChevronRight className="h-3 w-3 mr-1" />
            )}
            <StickyNote className="h-3 w-3 mr-1" />
            {hasNotes ? t('sessionExercises.editNote') : t('sessionExercises.addNote')}
          </Button>

          {isNotesExpanded && (
            <div id={`notes-${sessionExercise.id}`} className="mt-2">
              <Textarea
                value={localNotes}
                onChange={(e) => setLocalNotes(e.target.value)}
                onBlur={handleNotesSave}
                placeholder={t('sessionExercises.notePlaceholder')}
                className="text-sm min-h-[60px]"
                aria-label={t('sessionExercises.note')}
              />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
