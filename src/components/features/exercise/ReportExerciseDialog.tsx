// ReportExerciseDialog Component
// Allows users to report problems with an exercise

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, Check, Send } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useExerciseReport } from '@/hooks/use-exercise-report';
import type { ReportCategory } from '@/types/database';

const REPORT_CATEGORIES: ReportCategory[] = [
  'unclear_illustration',
  'wrong_name',
  'wrong_description',
  'wrong_muscle_group',
  'other',
];

interface ReportExerciseDialogProps {
  exerciseId: string;
  exerciseName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ReportExerciseDialog({
  exerciseId,
  exerciseName,
  open,
  onOpenChange,
}: ReportExerciseDialogProps) {
  const { t } = useTranslation();
  const { submitReport, isSubmitting, isSuccess, reset } = useExerciseReport();
  const [category, setCategory] = useState<ReportCategory | null>(null);
  const [description, setDescription] = useState('');

  const handleClose = (isOpen: boolean) => {
    if (!isOpen) {
      // Reset form when closing
      setTimeout(() => {
        setCategory(null);
        setDescription('');
        reset();
      }, 200);
    }
    onOpenChange(isOpen);
  };

  const handleSubmit = async () => {
    if (!category) return;
    try {
      await submitReport({
        exerciseId,
        category,
        description: description || undefined,
      });
    } catch {
      // Error handled by mutation state
    }
  };

  // Success state
  if (isSuccess) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-sm">
          <div className="flex flex-col items-center gap-4 py-6">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-green-100 dark:bg-green-950/30">
              <Check className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div className="text-center">
              <h3 className="font-semibold text-lg">{t('exercises.report.submitted')}</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {t('exercises.report.thankYou')}
              </p>
            </div>
            <Button onClick={() => handleClose(false)} className="mt-2">
              {t('actions.close')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            {t('exercises.report.title')}
          </DialogTitle>
          <DialogDescription>
            {t('exercises.report.description', { name: exerciseName })}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Category selection */}
          <div className="space-y-2">
            <Label>{t('exercises.report.categoryLabel')}</Label>
            <div className="grid grid-cols-1 gap-2">
              {REPORT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={cn(
                    'flex items-center gap-3 rounded-lg border p-3 text-left text-sm transition-colors',
                    category === cat
                      ? 'border-primary bg-primary/5 text-primary'
                      : 'border-border hover:bg-muted'
                  )}
                >
                  <span className="font-medium">{t(`exercises.report.categories.${cat}`)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="report-description">
              {t('exercises.report.detailsLabel')}
              <span className="text-muted-foreground font-normal ml-1">
                ({t('exercises.report.optional')})
              </span>
            </Label>
            <Textarea
              id="report-description"
              placeholder={t('exercises.report.detailsPlaceholder')}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              maxLength={500}
              disabled={isSubmitting}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => handleClose(false)}
            disabled={isSubmitting}
          >
            {t('actions.cancel')}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!category || isSubmitting}
          >
            {isSubmitting ? (
              <span className="animate-pulse">{t('exercises.report.submitting')}</span>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                {t('exercises.report.submit')}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
