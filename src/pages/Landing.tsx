// Landing page - Public route

import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dumbbell, Users, Calendar } from 'lucide-react';
import { PUBLIC_ROUTES } from '@/router/routes';

export default function Landing() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-4xl space-y-8">
        <header className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <Dumbbell className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold text-foreground">{t('app.name')}</h1>
          </div>
          <p className="text-muted-foreground">
            {t('app.tagline')}
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <CardTitle>{t('features.clientManagement.title')}</CardTitle>
              </div>
              <CardDescription>
                {t('features.clientManagement.description')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {t('features.clientManagement.details')}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Dumbbell className="h-5 w-5 text-primary" />
                <CardTitle>{t('features.workoutPrograms.title')}</CardTitle>
              </div>
              <CardDescription>
                {t('features.workoutPrograms.description')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {t('features.workoutPrograms.details')}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                <CardTitle>{t('features.progressTracking.title')}</CardTitle>
              </div>
              <CardDescription>
                {t('features.progressTracking.description')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {t('features.progressTracking.details')}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-center gap-4">
          <Button asChild size="lg">
            <Link to={PUBLIC_ROUTES.SIGNUP}>{t('actions.getStarted')}</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link to={PUBLIC_ROUTES.LOGIN}>{t('actions.signIn')}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
