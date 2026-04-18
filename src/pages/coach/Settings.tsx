// Coach Settings - Protected route (coach only)
// Story 1.4: Coach Profile Management

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Loader2, User, Globe, Scale, LogOut, Palette } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { UnitSwitcher } from '@/components/shared/UnitSwitcher';
import { ThemeSwitcher } from '@/components/shared/ThemeSwitcher';
import { useAuth } from '@/hooks/use-auth';
import { useCoachProfile } from '@/hooks/use-coach-profile';
import { profileSchema, type ProfileFormData } from '@/lib/validators/profile';

export default function CoachSettings() {
  const { t } = useTranslation();
  const { signOut } = useAuth();
  const {
    profile,
    isLoading,
    error: profileError,
    updateNameAsync,
    updateEmailAsync,
    updateUnitAsync,
    isUpdatingName,
    isUpdatingEmail,
    isUpdatingUnit,
  } = useCoachProfile();
  // Note: Language sync moved to CoachLayout (Story 1.5)

  const isUpdating = isUpdatingName || isUpdatingEmail;
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: '',
      email: '',
    },
  });

  // Populate form when profile loads
  useEffect(() => {
    if (profile) {
      form.reset({
        name: profile.name,
        email: profile.email,
      });
    }
  }, [profile, form]);

  const onSubmit = async (data: ProfileFormData) => {
    if (!profile) return;

    const nameChanged = data.name !== profile.name;
    const emailChanged = data.email !== profile.email;

    try {
      // Update name if changed
      if (nameChanged) {
        await updateNameAsync({ name: data.name });
      }

      // Update email if changed (triggers verification)
      if (emailChanged) {
        await updateEmailAsync({ email: data.email });
        toast.info(t('profile.emailVerificationSent', { email: data.email }));
        // Reset email field to original since change is pending verification
        form.setValue('email', profile.email);
      }

      // Show success if name was updated (or both if name changed too)
      if (nameChanged && !emailChanged) {
        toast.success(t('profile.updated'));
      } else if (nameChanged && emailChanged) {
        toast.success(t('profile.updated'));
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'unknown';

      if (errorMessage === 'email_exists') {
        form.setError('email', { message: t('profile.errors.emailExists') });
      } else {
        toast.error(t('errors.generic'));
      }
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      const { error } = await signOut();
      if (error) {
        toast.error(t('errors.generic'));
      }
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('nav.settings')}</h1>
        <p className="text-muted-foreground">{t('account.description')}</p>
      </div>

      {/* Profile Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <User className="h-5 w-5" />
            <CardTitle>{t('profile.title')}</CardTitle>
          </div>
          <CardDescription>{t('profile.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          {profileError ? (
            // Error state
            <div className="p-4 text-sm text-destructive bg-destructive/10 rounded-md">
              {t('errors.generic')}
            </div>
          ) : isLoading ? (
            // Loading skeleton
            <div className="space-y-4">
              <div className="space-y-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-10 w-full" />
              </div>
              <Skeleton className="h-10 w-32" />
            </div>
          ) : (
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
              {/* Name field */}
              <div className="space-y-2">
                <Label htmlFor="name">{t('profile.name')}</Label>
                <Input
                  id="name"
                  autoComplete="name"
                  placeholder={t('profile.name')}
                  disabled={isUpdating}
                  aria-invalid={!!form.formState.errors.name}
                  aria-describedby={form.formState.errors.name ? 'name-error' : undefined}
                  {...form.register('name')}
                />
                {form.formState.errors.name && (
                  <p id="name-error" className="text-sm text-destructive">
                    {t(form.formState.errors.name.message as string)}
                  </p>
                )}
              </div>

              {/* Email field */}
              <div className="space-y-2">
                <Label htmlFor="email">{t('profile.email')}</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder={t('profile.email')}
                  disabled={isUpdating}
                  aria-invalid={!!form.formState.errors.email}
                  aria-describedby={form.formState.errors.email ? 'email-error' : undefined}
                  {...form.register('email')}
                />
                {form.formState.errors.email && (
                  <p id="email-error" className="text-sm text-destructive">
                    {t(form.formState.errors.email.message as string)}
                  </p>
                )}
              </div>

              {/* Submit button */}
              <Button type="submit" disabled={isUpdating || !form.formState.isDirty}>
                {isUpdating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t('actions.saveChanges')}
                  </>
                ) : (
                  t('actions.saveChanges')
                )}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      {/* Language Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            <CardTitle>{t('language.title')}</CardTitle>
          </div>
          <CardDescription>{t('language.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <LanguageSwitcher />
        </CardContent>
      </Card>

      {/* Units Section (Story 1.6) */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5" />
            <CardTitle>{t('units.title')}</CardTitle>
          </div>
          <CardDescription>{t('units.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <UnitSwitcher
            currentUnit={profile?.preferred_unit ?? 'kg'}
            onUnitChange={updateUnitAsync}
            isUpdating={isUpdatingUnit}
          />
        </CardContent>
      </Card>

      {/* Theme Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            <CardTitle>{t('theme.title')}</CardTitle>
          </div>
          <CardDescription>{t('theme.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <ThemeSwitcher />
        </CardContent>
      </Card>

      {/* Account Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <LogOut className="h-5 w-5" />
            <CardTitle>{t('account.title')}</CardTitle>
          </div>
          <CardDescription>{t('account.signOutDescription')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={handleLogout} disabled={isLoggingOut}>
            {isLoggingOut ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t('actions.signOut')}
              </>
            ) : (
              t('actions.signOut')
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
