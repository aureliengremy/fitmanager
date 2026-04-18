// SessionSummary Component
// Story 6.6: Complete Workout Session
// Displays workout completion summary with stats and motivational message

import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Trophy, Clock, Dumbbell, Target, Weight } from 'lucide-react';
import type { PreferredUnit } from '@/types/database';
import { toDisplayWeight } from '@/lib/weight-converter';

interface SessionSummaryProps {
  sessionName: string;
  duration: number; // in seconds
  exercisesCompleted: number;
  totalExercises: number;
  setsLogged: number;
  totalVolumeKg?: number; // total volume in kg (weight * reps)
  unit?: PreferredUnit;
  onFinish: () => void;
}

export function SessionSummary({
  sessionName,
  duration,
  exercisesCompleted,
  totalExercises,
  setsLogged,
  totalVolumeKg = 0,
  unit = 'kg',
  onFinish,
}: SessionSummaryProps) {
  const { t } = useTranslation();
  const displayVolume = toDisplayWeight(totalVolumeKg, unit) ?? 0;

  // Format duration as mm:ss or h:mm:ss
  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const completionPercentage = Math.round((exercisesCompleted / totalExercises) * 100);

  return (
    <div className="space-y-6">
      {/* Trophy and congrats */}
      <div className="text-center py-4">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-yellow-100 dark:bg-yellow-900/30 mb-4">
          <Trophy className="h-10 w-10 text-yellow-500" />
        </div>
        <h1 className="text-2xl font-bold text-green-600 dark:text-green-400">
          {t('sessionSummary.greatWorkout')}
        </h1>
        <p className="text-muted-foreground mt-1">{sessionName}</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 gap-3">
        {/* Duration */}
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
              <Clock className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{formatDuration(duration)}</p>
              <p className="text-xs text-muted-foreground">{t('sessionSummary.duration')}</p>
            </div>
          </CardContent>
        </Card>

        {/* Exercises */}
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
              <Dumbbell className="h-5 w-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{exercisesCompleted}/{totalExercises}</p>
              <p className="text-xs text-muted-foreground">{t('sessionSummary.exercises')}</p>
            </div>
          </CardContent>
        </Card>

        {/* Sets */}
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
              <Target className="h-5 w-5 text-purple-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{setsLogged}</p>
              <p className="text-xs text-muted-foreground">{t('sessionSummary.setsLogged')}</p>
            </div>
          </CardContent>
        </Card>

        {/* Total Volume */}
        {totalVolumeKg > 0 && (
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30">
                <Weight className="h-5 w-5 text-red-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {Math.round(displayVolume).toLocaleString()} <span className="text-sm font-normal">{t(`units.${unit}`)}</span>
                </p>
                <p className="text-xs text-muted-foreground">{t('sessionSummary.totalVolume')}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Completion */}
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-900/30">
              <Trophy className="h-5 w-5 text-orange-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{completionPercentage}%</p>
              <p className="text-xs text-muted-foreground">{t('sessionSummary.completion')}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Motivational message */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950/20 dark:to-blue-950/20 border-green-200 dark:border-green-800">
        <CardContent className="p-4 text-center">
          <p className="text-sm text-muted-foreground">
            {completionPercentage === 100
              ? t('sessionSummary.perfectSession')
              : t('sessionSummary.goodEffort')}
          </p>
        </CardContent>
      </Card>

      {/* Finish button */}
      <Button size="lg" className="w-full h-14 text-lg" onClick={onFinish}>
        {t('sessionSummary.backToHome')}
      </Button>
    </div>
  );
}
