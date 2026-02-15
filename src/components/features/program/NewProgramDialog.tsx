// NewProgramDialog Component
// Story 3.1: Create New Program
// Dialog form for creating a new workout program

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

const createProgramSchema = z.object({
  name: z.string().min(1, 'programs.errors.nameRequired'),
  description: z.string().optional(),
});

type CreateProgramForm = z.infer<typeof createProgramSchema>;

interface NewProgramDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateProgramForm) => void;
  isLoading?: boolean;
}

export function NewProgramDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
}: NewProgramDialogProps) {
  const { t } = useTranslation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateProgramForm>({
    resolver: zodResolver(createProgramSchema),
    defaultValues: {
      name: '',
      description: '',
    },
  });

  const handleFormSubmit = (data: CreateProgramForm) => {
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
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <DialogHeader>
            <DialogTitle>{t('programs.newProgram')}</DialogTitle>
            <DialogDescription>
              {t('programs.newProgramDescription')}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t('programs.name')}</Label>
              <Input
                id="name"
                {...register('name')}
                placeholder={t('programs.namePlaceholder')}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'name-error' : undefined}
              />
              {errors.name && (
                <p id="name-error" className="text-sm text-destructive">
                  {t(errors.name.message as string)}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">
                {t('programs.description')}
                <span className="text-muted-foreground ml-1">
                  ({t('programs.optional')})
                </span>
              </Label>
              <Input
                id="description"
                {...register('description')}
                placeholder={t('programs.descriptionPlaceholder')}
              />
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
              {isLoading ? t('programs.creating') : t('programs.create')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
