// ExerciseDetailDialog Component
// Story 2.5: View Exercise Details
// Displays full exercise details in a modal dialog
// Coach Exercise CRUD: Edit/Delete actions for coach's own exercises

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Exercise } from '@/types/database';
import { ExerciseAnimation } from './ExerciseAnimation';
import { ReportExerciseDialog } from './ReportExerciseDialog';

// Valid muscle groups from database schema
const VALID_MUSCLE_GROUPS = ['chest', 'back', 'shoulders', 'arms', 'core', 'legs', 'full_body'] as const;
const VALID_DIFFICULTIES = ['beginner', 'intermediate', 'advanced'] as const;
const VALID_EQUIPMENT = ['body_only', 'kettlebell', 'pull_up_bar', 'resistance_band', 'dumbbell', 'barbell', 'bench', 'rings', 'parallettes', 'jump_rope', 'medicine_ball', 'trx'] as const;

interface ExerciseDetailDialogProps {
  exercise: Exercise | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Whether the current user owns this exercise (can edit/delete) */
  isOwner?: boolean;
  /** Called when user clicks edit */
  onEdit?: (exercise: Exercise) => void;
  /** Called when user confirms delete */
  onDelete?: (exercise: Exercise) => void;
  /** Whether a delete operation is in progress */
  isDeleting?: boolean;
}

export function ExerciseDetailDialog({
  exercise,
  open,
  onOpenChange,
  isOwner = false,
  onEdit,
  onDelete,
  isDeleting = false,
}: ExerciseDetailDialogProps) {
  const { t, i18n } = useTranslation();
  const [isReportOpen, setIsReportOpen] = useState(false);

  if (!exercise) return null;

  const language = i18n.resolvedLanguage || 'en';

  // Get localized content
  const name = language === 'fr' ? exercise.name_fr : exercise.name_en;
  const description = language === 'fr' ? exercise.description_fr : exercise.description_en;

  // Validate muscle group with fallback
  const muscleGroup = VALID_MUSCLE_GROUPS.includes(exercise.muscle_group as typeof VALID_MUSCLE_GROUPS[number])
    ? exercise.muscle_group
    : 'full_body';

  // Validate difficulty with fallback
  const difficulty = VALID_DIFFICULTIES.includes(exercise.difficulty as typeof VALID_DIFFICULTIES[number])
    ? exercise.difficulty
    : 'beginner';

  // Validate equipment with fallback
  const equipment = VALID_EQUIPMENT.includes(exercise.equipment as typeof VALID_EQUIPMENT[number])
    ? exercise.equipment
    : 'body_only';

  const handleDelete = () => {
    if (exercise && window.confirm(t('exercises.form.confirmDelete'))) {
      onDelete?.(exercise);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{name}</DialogTitle>
          <DialogDescription className="flex flex-wrap gap-2 pt-2">
            <Badge variant="outline">
              {t(`exercises.muscleGroups.${muscleGroup}`)}
            </Badge>
            <Badge variant="secondary">
              {t(`exercises.difficulties.${difficulty}`)}
            </Badge>
            {equipment !== 'body_only' && (
              <Badge variant="default">
                {t(`exercises.equipment.${equipment}`)}
              </Badge>
            )}
            {isOwner && (
              <Badge variant="secondary" className="text-xs">
                {t('exercises.form.custom')}
              </Badge>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="py-2">
          <ExerciseAnimation
            exerciseDbId={exercise.exercise_db_id}
            exerciseName={name}
          />
        </div>

        <div className="py-4">
          <h4 className="text-sm font-medium mb-2">{t('exercises.description')}</h4>
          {description ? (
            <p className="text-sm text-muted-foreground leading-relaxed">
              {description}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground italic">
              {t('exercises.noDescription')}
            </p>
          )}
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Tooltip delayDuration={300}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground sm:mr-auto h-8 w-8"
                onClick={() => setIsReportOpen(true)}
                tabIndex={-1}
              >
                <AlertTriangle className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t('exercises.report.button')}</p>
            </TooltipContent>
          </Tooltip>
          {isOwner && (
            <>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                {isDeleting ? t('exercises.form.deleting') : t('actions.delete')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit?.(exercise)}
              >
                <Pencil className="mr-2 h-4 w-4" />
                {t('actions.edit')}
              </Button>
            </>
          )}
          {!isOwner && (
            <Tooltip>
              <TooltipTrigger asChild>
                <span tabIndex={0} className="w-full sm:w-auto">
                  <Button disabled className="w-full pointer-events-none">
                    <Plus className="mr-2 h-4 w-4" />
                    {t('exercises.addToSession')}
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent>
                <p>{t('exercises.addToSessionDisabled')}</p>
              </TooltipContent>
            </Tooltip>
          )}
        </DialogFooter>
      </DialogContent>

      <ReportExerciseDialog
        exerciseId={exercise.id}
        exerciseName={name}
        open={isReportOpen}
        onOpenChange={setIsReportOpen}
      />
    </Dialog>
  );
}
