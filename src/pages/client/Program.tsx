// Client Program View
// Story 6.1: View Assigned Program
// Shows the client's assigned workout program with sessions

import { useTranslation } from 'react-i18next';
import { Dumbbell, Calendar, AlertCircle, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useMyProfile } from '@/hooks/use-my-profile';
import { useMyProgram } from '@/hooks/use-my-program';

export default function ClientProgram() {
  const { t } = useTranslation();
  const { data: profile, isLoading: profileLoading, error: profileError } = useMyProfile();
  const { data: program, isLoading: programLoading, error: programError } = useMyProgram(profile?.program_id);

  const isLoading = profileLoading || (profile?.program_id && programLoading);
  const error = profileError || programError;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-9 w-48 mb-2" />
          <Skeleton className="h-5 w-64" />
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-56" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">{t('clientProgram.title')}</h1>
          <p className="text-muted-foreground">{t('clientProgram.subtitle')}</p>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mb-4" />
            <p className="text-destructive">{t('clientProgram.errors.loadFailed')}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // No program assigned
  if (!profile?.program_id || !program) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">{t('clientProgram.title')}</h1>
          <p className="text-muted-foreground">{t('clientProgram.subtitle')}</p>
        </div>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Dumbbell className="h-5 w-5 text-primary" />
              <CardTitle>{t('clientProgram.assignedProgram')}</CardTitle>
            </div>
            <CardDescription>{t('clientProgram.yourTrainingPlan')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">{t('clientProgram.noProgram')}</h3>
              <p className="text-sm text-muted-foreground">
                {t('clientProgram.contactCoach')}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Has assigned program
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('clientProgram.title')}</h1>
        <p className="text-muted-foreground">{t('clientProgram.subtitle')}</p>
      </div>

      {/* Program Info Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Dumbbell className="h-5 w-5 text-primary" />
            <CardTitle>{program.name}</CardTitle>
          </div>
          {program.description && (
            <CardDescription>{program.description}</CardDescription>
          )}
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {t('clientProgram.sessionCount', { count: program.sessions.length })}
          </p>
        </CardContent>
      </Card>

      {/* Sessions List */}
      <div className="space-y-3">
        <h2 className="text-xl font-semibold">{t('clientProgram.sessions')}</h2>

        {program.sessions.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              {t('clientProgram.noSessions')}
            </CardContent>
          </Card>
        ) : (
          program.sessions.map((session, index) => (
            <Card
              key={session.id}
              className="hover:shadow-md transition-shadow cursor-pointer"
              role="button"
              tabIndex={0}
            >
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary font-semibold">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium">{session.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {t('clientProgram.exerciseCount', { count: session.exercise_count })}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
