// MuscleGroupFilter Component
// Story 2.4: Filter Exercises by Muscle Group

import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { MuscleGroup } from '@/types/database';

const MUSCLE_GROUPS: MuscleGroup[] = [
  'chest',
  'back',
  'shoulders',
  'arms',
  'core',
  'legs',
  'full_body',
];

interface MuscleGroupFilterProps {
  selectedGroups: MuscleGroup[];
  onToggle: (group: MuscleGroup) => void;
  onClear: () => void;
}

export function MuscleGroupFilter({
  selectedGroups,
  onToggle,
  onClear,
}: MuscleGroupFilterProps) {
  const { t } = useTranslation();
  const hasSelection = selectedGroups.length > 0;

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="group"
      aria-label={t('exercises.filterByMuscle')}
    >
      {MUSCLE_GROUPS.map((group) => {
        const isSelected = selectedGroups.includes(group);
        return (
          <button
            key={group}
            type="button"
            onClick={() => onToggle(group)}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-full"
            aria-pressed={isSelected}
            aria-label={t(`exercises.muscleGroups.${group}`)}
          >
            <Badge
              variant={isSelected ? 'default' : 'outline'}
              className="cursor-pointer select-none px-4 py-2.5 text-sm transition-colors hover:bg-primary/10"
            >
              {t(`exercises.muscleGroups.${group}`)}
            </Badge>
          </button>
        );
      })}

      {hasSelection && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onClear}
          className="h-8 px-2 text-muted-foreground hover:text-foreground"
          aria-label={t('actions.clearFilters')}
        >
          <X className="mr-1 h-3 w-3" />
          {t('actions.clearFilters')}
        </Button>
      )}
    </div>
  );
}
