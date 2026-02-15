// Signup page - Coach registration with email/password
// Story 1.1: Coach Registration with Email/Password

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2, Dumbbell } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PUBLIC_ROUTES, COACH_ROUTES } from '@/router/routes';
import { useAuth } from '@/hooks/use-auth';
import { signupSchema, type SignupFormData } from '@/lib/validators/auth';
import type { AuthError } from '@supabase/supabase-js';

/**
 * Maps Supabase auth errors to i18n translation keys
 */
function getErrorMessageKey(error: AuthError): string {
  const message = error.message.toLowerCase();

  if (message.includes('already registered') || message.includes('user already exists')) {
    return 'signup.errors.emailExists';
  }
  if (message.includes('network') || message.includes('fetch')) {
    return 'signup.errors.networkError';
  }

  return 'signup.errors.generic';
}

export default function Signup() {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation('common');
  const navigate = useNavigate();
  const { signUp, isAuthenticating } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const isLoading = isSubmitting || isAuthenticating;

  const onSubmit = async (data: SignupFormData) => {
    setServerError(null);

    const { error } = await signUp(data.email, data.password, 'coach', {
      full_name: data.name,
    });

    if (error) {
      const errorKey = getErrorMessageKey(error);
      setServerError(t(errorKey));
      return;
    }

    toast.success(t('signup.success'));
    navigate(COACH_ROUTES.DASHBOARD);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Dumbbell className="h-6 w-6 text-primary" />
            <CardTitle className="text-2xl">{tCommon('app.name')}</CardTitle>
          </div>
          <CardDescription>{t('signup.subtitle')}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {/* Server error display */}
            {serverError && (
              <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
                {serverError}
              </div>
            )}

            {/* Name field */}
            <div className="space-y-2">
              <Label htmlFor="name">{t('signup.name')}</Label>
              <Input
                id="name"
                type="text"
                autoComplete="name"
                autoFocus
                placeholder={t('signup.namePlaceholder')}
                disabled={isLoading}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'name-error' : undefined}
                {...register('name')}
              />
              {errors.name && (
                <p id="name-error" className="text-sm text-destructive">
                  {t(errors.name.message as string)}
                </p>
              )}
            </div>

            {/* Email field */}
            <div className="space-y-2">
              <Label htmlFor="email">{t('signup.email')}</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder={t('signup.emailPlaceholder')}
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
              <Label htmlFor="password">{t('signup.password')}</Label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                placeholder={t('signup.passwordPlaceholder')}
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

            {/* Confirm Password field */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">{t('signup.confirmPassword')}</Label>
              <Input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                placeholder={t('signup.confirmPasswordPlaceholder')}
                disabled={isLoading}
                aria-invalid={!!errors.confirmPassword}
                aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
                {...register('confirmPassword')}
              />
              {errors.confirmPassword && (
                <p id="confirmPassword-error" className="text-sm text-destructive">
                  {t(errors.confirmPassword.message as string)}
                </p>
              )}
            </div>

            {/* Submit button */}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('signup.submit')}
                </>
              ) : (
                t('signup.submit')
              )}
            </Button>

            {/* Sign in link */}
            <div className="text-center text-sm">
              {t('signup.hasAccount')}{' '}
              <Link to={PUBLIC_ROUTES.LOGIN} className="text-primary hover:underline">
                {t('signup.signIn')}
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
