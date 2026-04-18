// EquipmentFilter Component
// Filter exercises by equipment type

import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Equipment } from '@/types/database';

const EQUIPMENT_TYPES: Equipment[] = [
  'body_only',
  'kettlebell',
  'pull_up_bar',
  'resistance_band',
  'dumbbell',
  'barbell',
  'bench',
  'rings',
  'parallettes',
  'jump_rope',
  'medicine_ball',
  'trx',
];

interface EquipmentFilterProps {
  selectedEquipment: Equipment[];
  onToggle: (equipment: Equipment) => void;
  onClear: () => void;
}

export function EquipmentFilter({
  selectedEquipment,
  onToggle,
  onClear,
}: EquipmentFilterProps) {
  const { t } = useTranslation();
  const hasSelection = selectedEquipment.length > 0;

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="group"
      aria-label={t('exercises.filterByEquipment')}
    >
      {EQUIPMENT_TYPES.map((equipment) => {
        const isSelected = selectedEquipment.includes(equipment);
        return (
          <button
            key={equipment}
            type="button"
            onClick={() => onToggle(equipment)}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-full"
            aria-pressed={isSelected}
            aria-label={t(`exercises.equipment.${equipment}`)}
          >
            <Badge
              variant={isSelected ? 'default' : 'outline'}
              className="cursor-pointer select-none px-4 py-2.5 text-sm transition-colors hover:bg-primary/10"
            >
              {t(`exercises.equipment.${equipment}`)}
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
