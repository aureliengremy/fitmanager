// Client Today (Home)
// Story 6.2: View Today's Session (Client Home)
// Story 6.3: View Upcoming Sessions
// Story 6.6: Complete Workout Session (completion status)
// Shows today's scheduled workout session and upcoming sessions

import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Dumbbell, Calendar, PlayCircle, AlertCircle, Clock, Target, FileText, ChevronRight, CheckCircle2 } from 'lucide-react';
import { useTodaysSession } from '@/hooks/use-todays-session';
import { useUpcomingSessions, type UpcomingSession } from '@/hooks/use-upcoming-sessions';
import { useWorkoutSessionLogs } from '@/hooks/use-performance-logs';
import { useMyProfile } from '@/hooks/use-my-profile';
import { buildRoute } from '@/router/routes';

// Upcoming Sessions Section Component
function UpcomingSessionsSection({
  sessions,
  isLoading,
  error,
  language,
  t,
}: {
  sessions: UpcomingSession[] | undefined;
  isLoading: boolean;
  error: Error | null;
  language: string;
  t: (key: string, params?: Record<string, unknown>) => string;
}) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-40" />
        </CardHeader>
        <CardContent className="space-y-2">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            <CardTitle>{t('clientToday.upcoming.title')}</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <AlertCircle className="h-4 w-4" />
            <span>{t('clientToday.upcoming.loadFailed')}</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!sessions || sessions.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          <CardTitle>{t('clientToday.upcoming.title')}</CardTitle>
        </div>
        <CardDescription>{t('clientToday.upcoming.description')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {sessions.map((upcoming) => (
          <Link
            key={upcoming.date.toISOString()}
            to={buildRoute.sessionPreview(upcoming.session.id)}
            className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted/70 transition-colors"
          >
            <div className="flex flex-col items-center justify-center min-w-[50px] text-center">
              <span className="text-xs text-muted-foreground uppercase">
                {upcoming.date.toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', { weekday: 'short' })}
              </span>
              <span className="text-lg font-bold">
                {upcoming.date.getDate()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{upcoming.session.name}</p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Target className="h-3 w-3" />
                  {t('clientToday.exerciseCount', { count: upcoming.exerciseCount })}
                </span>
                <span>•</span>
                <span>{t('clientToday.dayNumber', { day: upcoming.dayOfProgram })}</span>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}

export default function ClientToday() {
  const { t, i18n } = useTranslation();
  const { data, isLoading, error, hasProgram } = useTodaysSession();
  const { data: upcomingSessions, isLoading: upcomingLoading, error: upcomingError } = useUpcomingSessions();
  const { data: profile } = useMyProfile();

  // Fetch logs to check if today's session is completed
  const sessionId = data?.session?.id;
  const { data: sessionLogs } = useWorkoutSessionLogs(sessionId, profile?.id);

  // Calculate if session is completed
  const isSessionCompleted = useMemo(() => {
    const session = data?.session;
    if (!session || !sessionLogs) return false;

    // Check if all exercises have all their sets logged
    for (const exercise of session.exercises) {
      const exerciseLogs = sessionLogs[exercise.id] ?? [];
      if (exerciseLogs.length < exercise.sets) {
        return false;
      }
    }
    return session.exercises.length > 0;
  }, [data, sessionLogs]);

  // Format date for display
  const formatTodaysDate = () => {
    return new Date().toLocaleDateString(i18n.language === 'fr' ? 'fr-FR' : 'en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
  };

  // Shared upcoming section props
  const upcomingProps = {
    sessions: upcomingSessions,
    isLoading: upcomingLoading,
    error: upcomingError,
    language: i18n.language,
    t,
  };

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
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">{t('clientToday.title')}</h1>
          <p className="text-muted-foreground">{formatTodaysDate()}</p>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mb-4" />
            <p className="text-destructive">{t('clientToday.errors.loadFailed')}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // No program assigned
  if (!hasProgram) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">{t('clientToday.title')}</h1>
          <p className="text-muted-foreground">{formatTodaysDate()}</p>
        </div>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              <CardTitle>{t('clientToday.todaysSession')}</CardTitle>
            </div>
            <CardDescription>{t('clientToday.scheduledWorkout')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Dumbbell className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">{t('clientToday.noProgram')}</h3>
              <p className="text-sm text-muted-foreground">
                {t('clientToday.contactCoach')}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Program starts in the future
  if (data && data.dayOfProgram < 1) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">{t('clientToday.title')}</h1>
          <p className="text-muted-foreground">{formatTodaysDate()}</p>
        </div>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              <CardTitle>{t('clientToday.programStartsSoon')}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">{t('clientToday.startsInDays', { count: Math.abs(data.dayOfProgram) })}</h3>
              <p className="text-sm text-muted-foreground">
                {t('clientToday.getReady')}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Show upcoming sessions even when program hasn't started */}
        <UpcomingSessionsSection {...upcomingProps} />
      </div>
    );
  }

  // No session for today (shouldn't happen with our cycling logic, but handle gracefully)
  if (!data?.session) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">{t('clientToday.title')}</h1>
          <p className="text-muted-foreground">{formatTodaysDate()}</p>
        </div>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              <CardTitle>{t('clientToday.restDay')}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <span className="text-6xl mb-4">😴</span>
              <h3 className="text-lg font-medium">{t('clientToday.restDayTitle')}</h3>
              <p className="text-sm text-muted-foreground">
                {t('clientToday.restDayDescription')}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Show upcoming sessions on rest days */}
        <UpcomingSessionsSection {...upcomingProps} />
      </div>
    );
  }

  // Has today's session
  const { session, sessionNumber, totalSessions, dayOfProgram } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('clientToday.title')}</h1>
        <p className="text-muted-foreground">{formatTodaysDate()}</p>
      </div>

      {/* Today's Session Card */}
      <Card className={isSessionCompleted ? 'border-green-200 dark:border-green-800' : ''}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isSessionCompleted ? (
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              ) : (
                <Calendar className="h-5 w-5 text-primary" />
              )}
              <CardTitle>{t('clientToday.todaysSession')}</CardTitle>
            </div>
            <div className="flex items-center gap-2">
              {isSessionCompleted && (
                <Badge variant="default" className="bg-green-500">
                  {t('clientToday.completed')}
                </Badge>
              )}
              <Badge variant="secondary">
                {t('clientToday.dayNumber', { day: dayOfProgram })}
              </Badge>
            </div>
          </div>
          <CardDescription>
            {t('clientToday.sessionOf', { current: sessionNumber, total: totalSessions })}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Session Name */}
          <div>
            <h3 className="text-xl font-semibold">{session.name}</h3>
            <p className="text-sm text-muted-foreground">
              {t('clientToday.exerciseCount', { count: session.exercises.length })}
            </p>
          </div>

          {/* Exercise Preview */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">
              {t('clientToday.exercises')}
            </h4>
            <div className="space-y-2">
              {session.exercises.slice(0, 5).map((ex, index) => (
                <div
                  key={ex.id}
                  className="flex items-center gap-3 p-2 rounded-lg bg-muted/50"
                >
                  <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-medium">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">
                      {i18n.language === 'fr' ? ex.exercise.name_fr : ex.exercise.name_en}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Target className="h-3 w-3" />
                        {t('clientToday.setsReps', { sets: ex.sets, reps: ex.target_reps })}
                      </span>
                      {ex.rest_seconds > 0 && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {ex.rest_seconds}s
                        </span>
                      )}
                      {ex.notes && (
                        <span title={t('sessionExercises.hasNotes')}>
                          <FileText className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {session.exercises.length > 5 && (
                <p className="text-sm text-muted-foreground text-center pt-2">
                  {t('clientToday.moreExercises', { count: session.exercises.length - 5 })}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Start/Resume Workout Button or Completed Message */}
      <Card>
        <CardContent className="p-4">
          {isSessionCompleted ? (
            <div className="text-center space-y-3">
              <div className="flex items-center justify-center gap-2 text-green-600 dark:text-green-400">
                <CheckCircle2 className="h-6 w-6" />
                <span className="text-lg font-semibold">{t('clientToday.greatWorkout')}</span>
              </div>
              <Button
                variant="outline"
                className="w-full h-12"
                asChild
              >
                <Link to={buildRoute.activeWorkout(session.id)}>
                  {t('clientToday.reviewWorkout')}
                </Link>
              </Button>
            </div>
          ) : (
            <Button
              className="w-full h-14 text-lg"
              asChild
            >
              <Link to={buildRoute.activeWorkout(session.id)}>
                <PlayCircle className="h-5 w-5 mr-2" />
                {t('clientToday.startWorkout')}
              </Link>
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Upcoming Sessions */}
      <UpcomingSessionsSection {...upcomingProps} />
    </div>
  );
}
