// InstallPrompt Component
// Story 8.3: Install App on Home Screen
// Shows install button when PWA can be installed

import { useTranslation } from 'react-i18next';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePWAInstall } from '@/hooks/use-pwa-install';

export function InstallPrompt() {
  const { t } = useTranslation();
  const { canInstall, promptInstall } = usePWAInstall();

  if (!canInstall) return null;

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={promptInstall}
      className="h-9 gap-2"
      aria-label={t('pwa.install')}
    >
      <Download className="h-4 w-4" aria-hidden="true" />
      <span className="hidden sm:inline">{t('pwa.install')}</span>
    </Button>
  );
}
