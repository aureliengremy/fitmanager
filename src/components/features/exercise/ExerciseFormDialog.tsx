// ExerciseFormDialog Component
// Coach Exercise CRUD: Create and Edit custom exercises
// Dialog form with bilingual name/description fields, muscle group, and difficulty

import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Exercise } from '@/types/database';

const MUSCLE_GROUPS = ['chest', 'back', 'shoulders', 'arms', 'core', 'legs', 'full_body'] as const;
const DIFFICULTIES = ['beginner', 'intermediate', 'advanced'] as const;

const exerciseFormSchema = z.object({
  name_en: z.string().min(1, 'exercises.form.errors.nameEnRequired'),
  name_fr: z.string().min(1, 'exercises.form.errors.nameFrRequired'),
  description_en: z.string().optional(),
  description_fr: z.string().optional(),
  muscle_group: z.enum(MUSCLE_GROUPS, {
    errorMap: () => ({ message: 'exercises.form.errors.muscleGroupRequired' }),
  }),
  difficulty: z.enum(DIFFICULTIES, {
    errorMap: () => ({ message: 'exercises.form.errors.difficultyRequired' }),
  }),
});

export type ExerciseFormData = z.infer<typeof exerciseFormSchema>;

interface ExerciseFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: ExerciseFormData) => void;
  exercise?: Exercise | null;
  isLoading?: boolean;
}

export function ExerciseFormDialog({
  open,
  onOpenChange,
  onSubmit,
  exercise,
  isLoading = false,
}: ExerciseFormDialogProps) {
  const { t } = useTranslation();
  const isEditMode = !!exercise;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ExerciseFormData>({
    resolver: zodResolver(exerciseFormSchema),
    defaultValues: {
      name_en: '',
      name_fr: '',
      description_en: '',
      description_fr: '',
      muscle_group: 'chest',
      difficulty: 'beginner',
    },
  });

  // Reset form when exercise changes or dialog opens
  useEffect(() => {
    if (open) {
      if (exercise) {
        reset({
          name_en: exercise.name_en,
          name_fr: exercise.name_fr,
          description_en: exercise.description_en ?? '',
          description_fr: exercise.description_fr ?? '',
          muscle_group: exercise.muscle_group as typeof MUSCLE_GROUPS[number],
          difficulty: exercise.difficulty as typeof DIFFICULTIES[number],
        });
      } else {
        reset({
          name_en: '',
          name_fr: '',
          description_en: '',
          description_fr: '',
          muscle_group: 'chest',
          difficulty: 'beginner',
        });
      }
    }
  }, [open, exercise, reset]);

  const handleFormSubmit = (data: ExerciseFormData) => {
    onSubmit(data);
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      reset();
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <DialogHeader>
            <DialogTitle>
              {isEditMode
                ? t('exercises.form.editTitle')
                : t('exercises.form.createTitle')}
            </DialogTitle>
            <DialogDescription>
              {isEditMode
                ? t('exercises.form.editDescription')
                : t('exercises.form.createDescription')}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Name EN */}
            <div className="space-y-2">
              <Label htmlFor="name_en">{t('exercises.form.nameEn')}</Label>
              <Input
                id="name_en"
                {...register('name_en')}
                placeholder={t('exercises.form.nameEnPlaceholder')}
                aria-invalid={!!errors.name_en}
                aria-describedby={errors.name_en ? 'name-en-error' : undefined}
              />
              {errors.name_en && (
                <p id="name-en-error" className="text-sm text-destructive">
                  {t(errors.name_en.message as string)}
                </p>
              )}
            </div>

            {/* Name FR */}
            <div className="space-y-2">
              <Label htmlFor="name_fr">{t('exercises.form.nameFr')}</Label>
              <Input
                id="name_fr"
                {...register('name_fr')}
                placeholder={t('exercises.form.nameFrPlaceholder')}
                aria-invalid={!!errors.name_fr}
                aria-describedby={errors.name_fr ? 'name-fr-error' : undefined}
              />
              {errors.name_fr && (
                <p id="name-fr-error" className="text-sm text-destructive">
                  {t(errors.name_fr.message as string)}
                </p>
              )}
            </div>

            {/* Description EN */}
            <div className="space-y-2">
              <Label htmlFor="description_en">
                {t('exercises.form.descriptionEn')}
                <span className="text-muted-foreground ml-1">
                  ({t('exercises.form.optional')})
                </span>
              </Label>
              <Input
                id="description_en"
                {...register('description_en')}
                placeholder={t('exercises.form.descriptionEnPlaceholder')}
              />
            </div>

            {/* Description FR */}
            <div className="space-y-2">
              <Label htmlFor="description_fr">
                {t('exercises.form.descriptionFr')}
                <span className="text-muted-foreground ml-1">
                  ({t('exercises.form.optional')})
                </span>
              </Label>
              <Input
                id="description_fr"
                {...register('description_fr')}
                placeholder={t('exercises.form.descriptionFrPlaceholder')}
              />
            </div>

            {/* Muscle Group */}
            <div className="space-y-2">
              <Label htmlFor="muscle_group">{t('exercises.form.muscleGroup')}</Label>
              <select
                id="muscle_group"
                {...register('muscle_group')}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                aria-invalid={!!errors.muscle_group}
              >
                {MUSCLE_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {t(`exercises.muscleGroups.${group}`)}
                  </option>
                ))}
              </select>
              {errors.muscle_group && (
                <p className="text-sm text-destructive">
                  {t(errors.muscle_group.message as string)}
                </p>
              )}
            </div>

            {/* Difficulty */}
            <div className="space-y-2">
              <Label htmlFor="difficulty">{t('exercises.form.difficulty')}</Label>
              <select
                id="difficulty"
                {...register('difficulty')}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                aria-invalid={!!errors.difficulty}
              >
                {DIFFICULTIES.map((level) => (
                  <option key={level} value={level}>
                    {t(`exercises.difficulties.${level}`)}
                  </option>
                ))}
              </select>
              {errors.difficulty && (
                <p className="text-sm text-destructive">
                  {t(errors.difficulty.message as string)}
                </p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isLoading}
            >
              {t('actions.cancel')}
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading
                ? (isEditMode ? t('exercises.form.saving') : t('exercises.form.creating'))
                : (isEditMode ? t('actions.saveChanges') : t('exercises.form.create'))}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
