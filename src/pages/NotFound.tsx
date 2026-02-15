// 404 Not Found page

import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Home } from 'lucide-react';
import { PUBLIC_ROUTES } from '@/router/routes';

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4 text-center">
      <h1 className="text-6xl font-bold text-primary">404</h1>
      <h2 className="mt-4 text-2xl font-semibold">{t('errors.notFound')}</h2>
      <p className="mt-2 text-muted-foreground">
        {t('errors.pageNotFoundDesc')}
      </p>
      <Button asChild className="mt-6">
        <Link to={PUBLIC_ROUTES.HOME}>
          <Home className="h-4 w-4 mr-2" />
          {t('errors.backToHome')}
        </Link>
      </Button>
    </div>
  );
}
