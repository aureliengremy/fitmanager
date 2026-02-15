// Unit Switcher Component
// Toggle between kg and lbs with database persistence
// Story 1.6: Unit System Preference

import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCoachProfile } from '@/hooks/use-coach-profile';

type UnitType = 'kg' | 'lbs';

const units: UnitType[] = ['kg', 'lbs'];

export function UnitSwitcher() {
  const { t } = useTranslation();
  const { profile, updateUnitAsync, isUpdatingUnit } = useCoachProfile();

  const currentUnit = profile?.preferred_unit ?? 'kg';

  const handleUnitChange = async (unit: UnitType) => {
    if (unit === currentUnit || isUpdatingUnit) return;

    try {
      await updateUnitAsync({ unit });
    } catch {
      // Error handling - profile will refetch and show correct state
    }
  };

  return (
    <div className="flex gap-2">
      {units.map((unit) => {
        const isActive = currentUnit === unit;
        const isLoading = isUpdatingUnit && !isActive;

        return (
          <Button
            key={unit}
            variant={isActive ? 'default' : 'outline'}
            onClick={() => handleUnitChange(unit)}
            disabled={isUpdatingUnit}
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
