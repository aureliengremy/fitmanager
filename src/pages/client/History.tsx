// Client Workout History
// Story 7.1: Client View Workout History
// Shows list of completed workout sessions

import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { History, Calendar, AlertCircle, CheckCircle2, ChevronRight, Target } from 'lucide-react';
import { useWorkoutHistory } from '@/hooks/use-workout-history';
import { useMyProfile } from '@/hooks/use-my-profile';
import { toDisplayWeight } from '@/lib/weight-converter';
import { buildRoute } from '@/router/routes';
import type { PreferredUnit } from '@/types/database';

export default function ClientHistory() {
  const { t, i18n } = useTranslation();
  const { data: history, isLoading, error } = useWorkoutHistory();
  const { data: profile } = useMyProfile();
  const unit: PreferredUnit = (profile?.preferred_unit as PreferredUnit) ?? 'kg';

  // Format date for display
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + 'T12:00:00'); // Add time to avoid timezone issues
    return date.toLocaleDateString(i18n.language === 'fr' ? 'fr-FR' : 'en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  // Check if date is today
  const isToday = (dateStr: string) => {
    const today = new Date().toISOString().split('T')[0];
    return dateStr === today;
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
          </CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">{t('history.title')}</h1>
          <p className="text-muted-foreground">{t('history.subtitle')}</p>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mb-4" />
            <p className="text-destructive">{t('history.errors.loadFailed')}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('history.title')}</h1>
        <p className="text-muted-foreground">{t('history.subtitle')}</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            <CardTitle>{t('history.pastWorkouts')}</CardTitle>
          </div>
          <CardDescription>
            {history && history.length > 0
              ? t('history.workoutCount', { count: history.length })
              : t('history.noWorkouts')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!history || history.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">{t('history.empty')}</h3>
              <p className="text-sm text-muted-foreground">
                {t('history.emptyDescription')}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((entry, index) => (
                <Link
                  key={`${entry.date}-${entry.sessionId}-${index}`}
                  to={buildRoute.activeWorkout(entry.sessionId)}
                  className="flex items-center gap-4 p-4 rounded-lg bg-muted/50 hover:bg-muted/70 transition-colors"
                >
                  {/* Date */}
                  <div className="flex flex-col items-center justify-center min-w-[60px] text-center">
                    <span className="text-xs text-muted-foreground uppercase">
                      {isToday(entry.date) ? t('history.today') : formatDate(entry.date).split(' ')[0]}
                    </span>
                    <span className="text-lg font-bold">
                      {new Date(entry.date + 'T12:00:00').getDate()}
                    </span>
                  </div>

                  {/* Session info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium truncate">{entry.sessionName}</p>
                      {entry.isComplete && (
                        <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Target className="h-3 w-3" />
                        {t('history.exercisesCompleted', {
                          completed: entry.exercisesCompleted,
                          total: entry.totalExercises,
                        })}
                      </span>
                      <span>•</span>
                      <span>{t('history.setsLogged', { count: entry.setsLogged })}</span>
                      {entry.totalVolumeKg > 0 && (
                        <>
                          <span>•</span>
                          <span>{Math.round(toDisplayWeight(entry.totalVolumeKg, unit) ?? 0).toLocaleString()} {t(`units.${unit}`)}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Completion badge */}
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge
                      variant={entry.isComplete ? 'default' : 'secondary'}
                      className={entry.isComplete ? 'bg-green-500' : ''}
                    >
                      {Math.round((entry.exercisesCompleted / entry.totalExercises) * 100)}%
                    </Badge>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
