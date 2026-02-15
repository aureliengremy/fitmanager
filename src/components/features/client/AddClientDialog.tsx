// AddClientDialog Component
// Story 4.1: Add Client Manually
// Dialog form for adding a new client

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { addClientSchema, type AddClientInput } from '@/lib/validators/client';

interface AddClientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: AddClientInput) => Promise<void>;
  isLoading?: boolean;
}

export function AddClientDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
}: AddClientDialogProps) {
  const { t } = useTranslation();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<AddClientInput>({
    resolver: zodResolver(addClientSchema),
    defaultValues: {
      name: '',
      email: '',
    },
  });

  const handleFormSubmit = async (data: AddClientInput) => {
    await onSubmit(data);
    reset();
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
        <DialogHeader>
          <DialogTitle>{t('clients.addClient')}</DialogTitle>
          <DialogDescription>{t('clients.addClientDescription')}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="client-name">{t('clients.name')}</Label>
            <Input
              id="client-name"
              {...register('name')}
              placeholder={t('clients.namePlaceholder')}
              aria-describedby={errors.name ? 'name-error' : undefined}
            />
            {errors.name && (
              <p id="name-error" className="text-sm text-destructive">
                {t(errors.name.message ?? 'errors.generic')}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="client-email">{t('clients.email')}</Label>
            <Input
              id="client-email"
              type="email"
              {...register('email')}
              placeholder={t('clients.emailPlaceholder')}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
            {errors.email && (
              <p id="email-error" className="text-sm text-destructive">
                {t(errors.email.message ?? 'errors.generic')}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isLoading}
            >
              {t('actions.cancel')}
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('clients.adding')}
                </>
              ) : (
                t('clients.add')
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
