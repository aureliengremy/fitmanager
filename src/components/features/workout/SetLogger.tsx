// SetLogger Component
// Story 6.5: Log Set Performance
// Core set logging component with large touch targets (44x44px per NFR-A3)
// Designed for one-handed, quick logging (< 3 seconds)

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Check, Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PreferredUnit } from '@/types/database';
import { weightStep } from '@/lib/weight-converter';

interface SetLoggerProps {
  setNumber: number;
  totalSets: number;
  targetReps: number;
  previousWeight?: number | null;
  unit?: PreferredUnit;
  onLog: (weight: number | null, reps: number) => void;
  isLogging?: boolean;
}

export function SetLogger({
  setNumber,
  totalSets,
  targetReps,
  previousWeight,
  unit = 'kg',
  onLog,
  isLogging = false,
}: SetLoggerProps) {
  const step = weightStep(unit);
  const { t } = useTranslation();

  // State for input values - initialize with previousWeight
  // Parent should use key prop to remount when previousWeight changes between sets
  const [weight, setWeight] = useState<string>(
    previousWeight != null ? String(previousWeight) : ''
  );
  const [reps, setReps] = useState<string>(String(targetReps));

  // Weight quick adjust (+/- step)
  const adjustWeight = (direction: 1 | -1) => {
    const currentWeight = parseFloat(weight) || 0;
    const newWeight = Math.max(0, currentWeight + direction * step);
    setWeight(String(newWeight));
  };

  // Reps quick adjust (+/- 1)
  const adjustReps = (delta: number) => {
    const currentReps = parseInt(reps) || 0;
    const newReps = Math.max(1, currentReps + delta);
    setReps(String(newReps));
  };

  // Handle log submission
  const handleLog = () => {
    const weightValue = weight === '' ? null : parseFloat(weight);
    const repsValue = parseInt(reps) || targetReps;
    onLog(weightValue, repsValue);
  };

  return (
    <Card className="border-2 border-primary/20">
      <CardContent className="p-4 space-y-4">
        {/* Set indicator */}
        <div className="text-center">
          <span className="text-lg font-bold text-primary">
            {t('setLogger.setOf', { current: setNumber, total: totalSets })}
          </span>
          <p className="text-sm text-muted-foreground">
            {t('setLogger.targetReps', { reps: targetReps })}
          </p>
        </div>

        {/* Weight input with quick adjust */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">
            {t('setLogger.weight')}
          </label>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-11 w-11 shrink-0"
              onClick={() => adjustWeight(-1)}
              disabled={isLogging}
            >
              <Minus className="h-5 w-5" />
              <span className="sr-only">-{step}</span>
            </Button>
            <div className="relative flex-1">
              <Input
                type="number"
                inputMode="decimal"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="h-14 text-center text-xl font-bold pr-10"
                placeholder="0"
                disabled={isLogging}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                {t(`units.${unit}`)}
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-11 w-11 shrink-0"
              onClick={() => adjustWeight(1)}
              disabled={isLogging}
            >
              <Plus className="h-5 w-5" />
              <span className="sr-only">+{step}</span>
            </Button>
          </div>
        </div>

        {/* Reps input with quick adjust */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">
            {t('setLogger.reps')}
          </label>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-11 w-11 shrink-0"
              onClick={() => adjustReps(-1)}
              disabled={isLogging}
            >
              <Minus className="h-5 w-5" />
              <span className="sr-only">-1</span>
            </Button>
            <Input
              type="number"
              inputMode="numeric"
              value={reps}
              onChange={(e) => setReps(e.target.value)}
              className="h-14 text-center text-xl font-bold flex-1"
              placeholder={String(targetReps)}
              disabled={isLogging}
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-11 w-11 shrink-0"
              onClick={() => adjustReps(1)}
              disabled={isLogging}
            >
              <Plus className="h-5 w-5" />
              <span className="sr-only">+1</span>
            </Button>
          </div>
        </div>

        {/* Log button - large touch target */}
        <Button
          size="lg"
          className={cn(
            "w-full h-14 text-lg font-semibold",
            "transition-all duration-200"
          )}
          onClick={handleLog}
          disabled={isLogging}
        >
          {isLogging ? (
            <span className="animate-pulse">{t('setLogger.logging')}</span>
          ) : (
            <>
              <Check className="h-5 w-5 mr-2" />
              {t('setLogger.logSet')}
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

// Completed set display
interface CompletedSetProps {
  setNumber: number;
  weight: number | null;
  reps: number;
  unit?: PreferredUnit;
  onEdit: () => void;
}

export function CompletedSet({ setNumber, weight, reps, unit = 'kg', onEdit }: CompletedSetProps) {
  const { t } = useTranslation();

  return (
    <button
      type="button"
      onClick={onEdit}
      className={cn(
        "flex items-center justify-between w-full p-3 rounded-lg",
        "bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800",
        "hover:bg-green-100 dark:hover:bg-green-950/30 transition-colors",
        "text-left"
      )}
    >
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-green-500 text-white">
          <Check className="h-4 w-4" />
        </div>
        <span className="font-medium">
          {t('setLogger.setNumber', { number: setNumber })}
        </span>
      </div>
      <div className="text-sm text-muted-foreground">
        {weight != null ? `${weight} ${t(`units.${unit}`)} × ${reps}` : `${reps} ${t('setLogger.repsOnly')}`}
      </div>
    </button>
  );
}
