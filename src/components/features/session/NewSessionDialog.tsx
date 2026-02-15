// NewSessionDialog Component
// Story 3.2: Add Sessions to Program
// Dialog form for creating a new workout session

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

const createSessionSchema = z.object({
  name: z.string().min(1, 'sessions.errors.nameRequired'),
});

type CreateSessionForm = z.infer<typeof createSessionSchema>;

interface NewSessionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateSessionForm) => void;
  isLoading?: boolean;
}

export function NewSessionDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
}: NewSessionDialogProps) {
  const { t } = useTranslation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateSessionForm>({
    resolver: zodResolver(createSessionSchema),
    defaultValues: {
      name: '',
    },
  });

  const handleFormSubmit = (data: CreateSessionForm) => {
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
            <DialogTitle>{t('sessions.addSession')}</DialogTitle>
            <DialogDescription>
              {t('sessions.addSessionDescription')}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="session-name">{t('sessions.name')}</Label>
              <Input
                id="session-name"
                {...register('name')}
                placeholder={t('sessions.namePlaceholder')}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'session-name-error' : undefined}
              />
              {errors.name && (
                <p id="session-name-error" className="text-sm text-destructive">
                  {t(errors.name.message as string)}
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
              {isLoading ? t('sessions.creating') : t('sessions.create')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
