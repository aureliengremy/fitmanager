// Client Settings - Protected route (client only)
// Full implementation in Epic 1

import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { User, Globe, Scale, LogOut, Palette } from 'lucide-react';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { UnitSwitcher } from '@/components/shared/UnitSwitcher';
import { ThemeSwitcher } from '@/components/shared/ThemeSwitcher';
import { useMyProfile } from '@/hooks/use-my-profile';
import type { PreferredUnit } from '@/types/database';

export default function ClientSettings() {
  const { t } = useTranslation();
  const { profile, updateUnitAsync, isUpdatingUnit } = useMyProfile();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('nav.settings')}</h1>
        <p className="text-muted-foreground">{t('account.description')}</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <User className="h-5 w-5" />
            <CardTitle>{t('profile.title')}</CardTitle>
          </div>
          <CardDescription>{t('profile.description')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium">{t('profile.name')}</label>
            <Input id="name" placeholder={t('profile.name')} />
          </div>
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium">{t('profile.email')}</label>
            <Input id="email" type="email" placeholder={t('profile.email')} disabled />
          </div>
          <Button>{t('actions.saveChanges')}</Button>
        </CardContent>
      </Card>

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
            currentUnit={(profile?.preferred_unit as PreferredUnit) ?? 'kg'}
            onUnitChange={updateUnitAsync}
            isUpdating={isUpdatingUnit}
          />
        </CardContent>
      </Card>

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

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <LogOut className="h-5 w-5" />
            <CardTitle>{t('account.title')}</CardTitle>
          </div>
          <CardDescription>{t('account.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive">{t('actions.signOut')}</Button>
        </CardContent>
      </Card>
    </div>
  );
}
