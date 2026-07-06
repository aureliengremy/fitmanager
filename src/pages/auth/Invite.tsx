// Client invitation page
// Story 4.3: Client Accepts Invitation
// Handles invitation token verification and account creation

import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Dumbbell, UserPlus, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { useInvitation, useAcceptInvitation } from '@/hooks/use-invitation';
import { acceptInvitationSchema, type AcceptInvitationInput } from '@/lib/validators/invitation';
import { CLIENT_ROUTES } from '@/router';

export default function Invite() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation('common');

  const { data: invitation, isLoading, error } = useInvitation(token);
  const acceptInvitation = useAcceptInvitation();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<AcceptInvitationInput>({
    resolver: zodResolver(acceptInvitationSchema),
    defaultValues: {
      name: '',
      password: '',
      confirmPassword: '',
    },
  });

  // Pre-populate form with invitation data when it loads
  useEffect(() => {
    if (invitation?.name) {
      reset({
        name: invitation.name,
        password: '',
        confirmPassword: '',
      });
    }
  }, [invitation?.name, reset]);

  const onSubmit = async (data: AcceptInvitationInput) => {
    if (!invitation || !token) return;

    try {
      await acceptInvitation.mutateAsync({
        token,
        clientId: invitation.id,
        email: invitation.email,
        data: {
          ...data,
          name: data.name || invitation.name,
        },
      });

      toast.success(t('invite.success'));
      navigate(CLIENT_ROUTES.TODAY);
    } catch (err) {
      if (err instanceof Error) {
        if (err.message === 'EMAIL_EXISTS') {
          toast.error(t('errors.emailExists'));
        } else if (err.message === 'ACCOUNT_LINK_FAILED') {
          toast.error(t('invite.errors.linkFailed'));
        } else if (err.message === 'INVITATION_EXPIRED') {
          toast.error(t('errors.invitationExpired'));
        } else {
          toast.error(t('invite.errors.generic'));
        }
      }
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <Skeleton className="h-8 w-48 mx-auto mb-2" />
            <Skeleton className="h-5 w-36 mx-auto" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  // Error or expired state
  if (error || !invitation || invitation.isExpired) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <AlertCircle className="h-6 w-6 text-destructive" />
              <CardTitle className="text-2xl">{t('invite.expiredTitle')}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 text-center">
            <p className="text-muted-foreground">
              {t('errors.invitationExpired')}
            </p>
            <Button variant="outline" onClick={() => navigate('/login')}>
              {t('invite.backToLogin')}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Dumbbell className="h-6 w-6 text-primary" />
            <CardTitle className="text-2xl">{tCommon('app.name')}</CardTitle>
          </div>
          <div className="flex items-center justify-center gap-2 text-primary">
            <UserPlus className="h-5 w-5" />
            <CardDescription className="text-primary font-medium">
              {t('invite.title')}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-center text-sm text-muted-foreground">
            {t('invite.invitedBy', { coach: invitation.coachName })}
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">{t('invite.emailLabel')}</Label>
              <Input
                id="email"
                type="email"
                value={invitation.email}
                disabled
                className="bg-muted"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">{t('invite.nameLabel')}</Label>
              <Input
                id="name"
                {...register('name')}
                defaultValue={invitation.name}
                placeholder={t('invite.namePlaceholder')}
                aria-describedby={errors.name ? 'name-error' : undefined}
              />
              {errors.name && (
                <p id="name-error" className="text-sm text-destructive">
                  {t(errors.name.message ?? 'errors.generic')}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">{t('invite.createPassword')}</Label>
              <Input
                id="password"
                type="password"
                {...register('password')}
                placeholder={t('invite.passwordPlaceholder')}
                aria-describedby={errors.password ? 'password-error' : undefined}
              />
              {errors.password && (
                <p id="password-error" className="text-sm text-destructive">
                  {t(errors.password.message ?? 'errors.generic')}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">{t('invite.confirmPassword')}</Label>
              <Input
                id="confirmPassword"
                type="password"
                {...register('confirmPassword')}
                placeholder={t('invite.confirmPasswordPlaceholder')}
                aria-describedby={errors.confirmPassword ? 'confirm-password-error' : undefined}
              />
              {errors.confirmPassword && (
                <p id="confirm-password-error" className="text-sm text-destructive">
                  {t(errors.confirmPassword.message ?? 'errors.generic')}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={acceptInvitation.isPending}
            >
              {acceptInvitation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('invite.joining')}
                </>
              ) : (
                t('invite.submit')
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
