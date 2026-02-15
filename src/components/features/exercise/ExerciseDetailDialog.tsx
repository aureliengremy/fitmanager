// ExerciseDetailDialog Component
// Story 2.5: View Exercise Details
// Displays full exercise details in a modal dialog

import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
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

// Valid muscle groups from database schema
const VALID_MUSCLE_GROUPS = ['chest', 'back', 'shoulders', 'arms', 'core', 'legs', 'full_body'] as const;
const VALID_DIFFICULTIES = ['beginner', 'intermediate', 'advanced'] as const;

interface ExerciseDetailDialogProps {
  exercise: Exercise | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ExerciseDetailDialog({
  exercise,
  open,
  onOpenChange,
}: ExerciseDetailDialogProps) {
  const { t, i18n } = useTranslation();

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
          </DialogDescription>
        </DialogHeader>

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

        <DialogFooter>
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
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
