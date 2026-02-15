// Reset Password page - Password reset request and update
// Story 1.3: Password Reset via Email

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Dumbbell, KeyRound, Mail, CheckCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PUBLIC_ROUTES } from '@/router/routes';
import { useAuth } from '@/hooks/use-auth';
import { supabase } from '@/lib/supabase';
import {
  resetRequestSchema,
  resetPasswordSchema,
  type ResetRequestFormData,
  type ResetPasswordFormData,
} from '@/lib/validators/auth';
import type { AuthError } from '@supabase/supabase-js';

type ResetMode = 'request' | 'update' | 'success';

/**
 * Maps Supabase auth errors to i18n translation keys
 */
function getErrorMessageKey(error: AuthError): string {
  const message = error.message.toLowerCase();

  if (message.includes('expired') || message.includes('invalid')) {
    return 'resetPassword.errors.expiredLink';
  }

  return 'resetPassword.errors.generic';
}

export default function ResetPassword() {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation('common');
  const navigate = useNavigate();
  const { resetPassword } = useAuth();

  const [mode, setMode] = useState<ResetMode>('request');
  const [serverError, setServerError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Request form (email)
  const requestForm = useForm<ResetRequestFormData>({
    resolver: zodResolver(resetRequestSchema),
    defaultValues: { email: '' },
  });

  // Update form (new password)
  const updateForm = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  // Check if user arrived via password reset link (recovery mode)
  useEffect(() => {
    const checkRecoveryMode = async () => {
      // If user has a session on the reset page, they came from a recovery link
      // Note: We don't check URL hash as Supabase may have already cleared it
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setMode('update');
      }
    };

    checkRecoveryMode();

    // Listen for auth state changes (e.g., when recovery link is clicked)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setMode('update');
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Handle password reset request (send email)
  const onRequestSubmit = async (data: ResetRequestFormData) => {
    setServerError(null);

    const { error } = await resetPassword(data.email);

    if (error) {
      // For security, don't reveal if email exists or not
      // Still show success message
    }

    // Always show success to prevent email enumeration attacks
    setMode('success');
  };

  // Handle new password submission
  const onUpdateSubmit = async (data: ResetPasswordFormData) => {
    setServerError(null);
    setIsUpdating(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: data.password,
      });

      if (error) {
        const errorKey = getErrorMessageKey(error);
        setServerError(t(errorKey));
        return;
      }

      // Sign out after password change and redirect to login
      await supabase.auth.signOut();
      navigate(PUBLIC_ROUTES.LOGIN, {
        state: { message: t('resetPassword.success') },
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const isRequestLoading = requestForm.formState.isSubmitting;
  const isUpdateLoading = updateForm.formState.isSubmitting || isUpdating;

  // Success state after sending reset email
  if (mode === 'success') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Dumbbell className="h-6 w-6 text-primary" />
              <CardTitle className="text-2xl">{tCommon('app.name')}</CardTitle>
            </div>
            <div className="flex items-center justify-center gap-2 text-green-600">
              <CheckCircle className="h-5 w-5" />
              <CardDescription className="text-green-600">
                {t('resetPassword.emailSent')}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-center text-sm text-muted-foreground">
              {t('resetPassword.checkInbox')}
            </p>
            <div className="text-center">
              <Link
                to={PUBLIC_ROUTES.LOGIN}
                className="text-primary hover:underline text-sm"
              >
                {t('resetPassword.backToLogin')}
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Update password form (after clicking reset link)
  if (mode === 'update') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Dumbbell className="h-6 w-6 text-primary" />
              <CardTitle className="text-2xl">{tCommon('app.name')}</CardTitle>
            </div>
            <div className="flex items-center justify-center gap-2">
              <KeyRound className="h-5 w-5 text-primary" />
              <CardDescription>{t('resetPassword.updateSubtitle')}</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={updateForm.handleSubmit(onUpdateSubmit)} className="space-y-4" noValidate>
              {/* Server error display with option to request new link */}
              {serverError && (
                <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md space-y-2">
                  <p>{serverError}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('request');
                      setServerError(null);
                    }}
                    className="text-primary hover:underline text-sm"
                  >
                    {t('resetPassword.sendLink')}
                  </button>
                </div>
              )}

              {/* New password field */}
              <div className="space-y-2">
                <Label htmlFor="password">{t('resetPassword.newPassword')}</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  autoFocus
                  placeholder={t('resetPassword.newPasswordPlaceholder')}
                  disabled={isUpdateLoading}
                  aria-invalid={!!updateForm.formState.errors.password}
                  aria-describedby={updateForm.formState.errors.password ? 'password-error' : undefined}
                  {...updateForm.register('password')}
                />
                {updateForm.formState.errors.password && (
                  <p id="password-error" className="text-sm text-destructive">
                    {t(updateForm.formState.errors.password.message as string)}
                  </p>
                )}
              </div>

              {/* Confirm password field */}
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">{t('resetPassword.confirmPassword')}</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  placeholder={t('resetPassword.confirmPasswordPlaceholder')}
                  disabled={isUpdateLoading}
                  aria-invalid={!!updateForm.formState.errors.confirmPassword}
                  aria-describedby={updateForm.formState.errors.confirmPassword ? 'confirm-error' : undefined}
                  {...updateForm.register('confirmPassword')}
                />
                {updateForm.formState.errors.confirmPassword && (
                  <p id="confirm-error" className="text-sm text-destructive">
                    {t(updateForm.formState.errors.confirmPassword.message as string)}
                  </p>
                )}
              </div>

              {/* Submit button */}
              <Button type="submit" className="w-full" disabled={isUpdateLoading}>
                {isUpdateLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t('resetPassword.updatePassword')}
                  </>
                ) : (
                  t('resetPassword.updatePassword')
                )}
              </Button>

              {/* Back to login link */}
              <div className="text-center text-sm">
                <Link
                  to={PUBLIC_ROUTES.LOGIN}
                  className="text-muted-foreground hover:text-primary hover:underline"
                >
                  {t('resetPassword.backToLogin')}
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Request password reset form (default)
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Dumbbell className="h-6 w-6 text-primary" />
            <CardTitle className="text-2xl">{tCommon('app.name')}</CardTitle>
          </div>
          <div className="flex items-center justify-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            <CardDescription>{t('resetPassword.requestSubtitle')}</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={requestForm.handleSubmit(onRequestSubmit)} className="space-y-4" noValidate>
            {/* Note: No server error display here - we always show success for security */}

            {/* Email field */}
            <div className="space-y-2">
              <Label htmlFor="email">{t('resetPassword.email')}</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                autoFocus
                placeholder={t('resetPassword.emailPlaceholder')}
                disabled={isRequestLoading}
                aria-invalid={!!requestForm.formState.errors.email}
                aria-describedby={requestForm.formState.errors.email ? 'email-error' : undefined}
                {...requestForm.register('email')}
              />
              {requestForm.formState.errors.email && (
                <p id="email-error" className="text-sm text-destructive">
                  {t(requestForm.formState.errors.email.message as string)}
                </p>
              )}
            </div>

            {/* Submit button */}
            <Button type="submit" className="w-full" disabled={isRequestLoading}>
              {isRequestLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('resetPassword.sendLink')}
                </>
              ) : (
                t('resetPassword.sendLink')
              )}
            </Button>

            {/* Back to login link */}
            <div className="text-center text-sm">
              <Link
                to={PUBLIC_ROUTES.LOGIN}
                className="text-muted-foreground hover:text-primary hover:underline"
              >
                {t('resetPassword.backToLogin')}
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
