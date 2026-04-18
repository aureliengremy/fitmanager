// Unit Switcher Component
// Toggle between kg and lbs with database persistence
// Story 1.6: Unit System Preference

import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

type UnitType = 'kg' | 'lbs';

const units: UnitType[] = ['kg', 'lbs'];

interface UnitSwitcherProps {
  currentUnit: UnitType;
  onUnitChange: (params: { unit: UnitType }) => Promise<void>;
  isUpdating: boolean;
}

export function UnitSwitcher({ currentUnit, onUnitChange, isUpdating }: UnitSwitcherProps) {
  const { t } = useTranslation();

  const handleUnitChange = async (unit: UnitType) => {
    if (unit === currentUnit || isUpdating) return;

    try {
      await onUnitChange({ unit });
    } catch {
      // Error handling - profile will refetch and show correct state
    }
  };

  return (
    <div className="flex gap-2">
      {units.map((unit) => {
        const isActive = currentUnit === unit;
        const isLoading = isUpdating && !isActive;

        return (
          <Button
            key={unit}
            variant={isActive ? 'default' : 'outline'}
            onClick={() => handleUnitChange(unit)}
            disabled={isUpdating}
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            {t(`units.${unit}`)}
          </Button>
        );
      })}
    </div>
  );
}
