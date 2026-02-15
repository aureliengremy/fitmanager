// OfflineIndicator Component
// Story 8.1: Access Today's Workout Offline
// Shows offline status in the UI

import { useTranslation } from 'react-i18next';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/hooks/use-online-status';
import { cn } from '@/lib/utils';

interface OfflineIndicatorProps {
  className?: string;
}

export function OfflineIndicator({ className }: OfflineIndicatorProps) {
  const { t } = useTranslation();
  const { isOffline } = useOnlineStatus();

  if (!isOffline) return null;

  return (
    <div
      className={cn(
        'flex items-center gap-2 px-3 py-1.5 text-sm font-medium',
        'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200',
        'border-b border-yellow-200 dark:border-yellow-800',
        className
      )}
      role="status"
      aria-live="polite"
    >
      <WifiOff className="h-4 w-4" />
      <span>{t('offline.indicator')}</span>
    </div>
  );
}
