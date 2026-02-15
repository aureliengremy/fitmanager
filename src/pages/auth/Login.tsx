// Login page - Coach authentication
// Story 1.2: Coach Login/Logout

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Dumbbell } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PUBLIC_ROUTES } from '@/router/routes';
import { useAuth } from '@/hooks/use-auth';
import { loginSchema, type LoginFormData } from '@/lib/validators/auth';
import type { AuthError } from '@supabase/supabase-js';

/**
 * Maps Supabase auth errors to i18n translation keys
 */
function getErrorMessageKey(error: AuthError): string {
  const message = error.message.toLowerCase();

  if (message.includes('invalid') || message.includes('credentials') || message.includes('user not found')) {
    return 'login.errors.invalidCredentials';
  }
  if (message.includes('network') || message.includes('fetch')) {
    return 'login.errors.generic';
  }

  // Unknown errors should show generic message, not assume invalid credentials
  return 'login.errors.generic';
}

export default function Login() {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation('common');
  const { signIn, isAuthenticating } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const isLoading = isSubmitting || isAuthenticating;

  const onSubmit = async (data: LoginFormData) => {
    setServerError(null);

    const { error } = await signIn(data.email, data.password);

    if (error) {
      const errorKey = getErrorMessageKey(error);
      setServerError(t(errorKey));
      return;
    }

    // After successful signIn, the auth state updates automatically.
    // RedirectIfAuthenticated guard will redirect based on user role.
    // The guard handles role-based redirection, so we don't need explicit navigate here.
    // The component will re-render and RedirectIfAuthenticated will take over.
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Dumbbell className="h-6 w-6 text-primary" />
            <CardTitle className="text-2xl">{tCommon('app.name')}</CardTitle>
          </div>
          <CardDescription>{t('login.subtitle')}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {/* Server error display */}
            {serverError && (
              <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
                {serverError}
              </div>
            )}

            {/* Email field */}
            <div className="space-y-2">
              <Label htmlFor="email">{t('login.email')}</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                autoFocus
                placeholder={t('login.emailPlaceholder')}
                disabled={isLoading}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'email-error' : undefined}
                {...register('email')}
              />
              {errors.email && (
                <p id="email-error" className="text-sm text-destructive">
                  {t(errors.email.message as string)}
                </p>
              )}
            </div>

            {/* Password field */}
            <div className="space-y-2">
              <Label htmlFor="password">{t('login.password')}</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder={t('login.passwordPlaceholder')}
                disabled={isLoading}
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? 'password-error' : undefined}
                {...register('password')}
              />
              {errors.password && (
                <p id="password-error" className="text-sm text-destructive">
                  {t(errors.password.message as string)}
                </p>
              )}
            </div>

            {/* Submit button */}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('login.submit')}
                </>
              ) : (
                t('login.submit')
              )}
            </Button>

            {/* Forgot password link */}
            <div className="text-center text-sm">
              <Link
                to={PUBLIC_ROUTES.RESET_PASSWORD}
                className="text-muted-foreground hover:text-primary hover:underline"
              >
                {t('login.forgotPassword')}
              </Link>
            </div>

            {/* Sign up link */}
            <div className="text-center text-sm">
              {t('login.noAccount')}{' '}
              <Link to={PUBLIC_ROUTES.SIGNUP} className="text-primary hover:underline">
                {t('login.signUp')}
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
