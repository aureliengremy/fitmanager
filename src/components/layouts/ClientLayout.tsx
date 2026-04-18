// Client Layout - Navigation layout for client routes
// Story 8.1: Offline indicator
// Story 8.3: PWA install prompt
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Dumbbell, Calendar, History, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CLIENT_ROUTES } from '@/router/routes';
import { OfflineIndicator } from '@/components/shared/OfflineIndicator';
import { InstallPrompt } from '@/components/shared/InstallPrompt';
import { ErrorBoundary } from '@/components/errors/ErrorBoundary';

const navItems = [
  { href: CLIENT_ROUTES.TODAY, labelKey: 'nav.today', icon: Calendar },
  { href: CLIENT_ROUTES.PROGRAM, labelKey: 'nav.program', icon: Dumbbell },
  { href: CLIENT_ROUTES.HISTORY, labelKey: 'nav.history', icon: History },
  { href: CLIENT_ROUTES.SETTINGS, labelKey: 'nav.settings', icon: Settings },
];

export default function ClientLayout() {
  const location = useLocation();
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-background pb-16 md:pb-0">
      {/* Offline Indicator */}
      <OfflineIndicator />

      {/* Header (desktop) */}
      <header className="sticky top-0 z-50 hidden md:block w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 flex h-14 items-center">
          <Link to={CLIENT_ROUTES.TODAY} className="flex items-center gap-2 font-bold">
            <Dumbbell className="h-5 w-5 text-primary" />
            <span>{t('app.name')}</span>
          </Link>
          <div className="ml-auto flex items-center gap-4">
            <InstallPrompt />
            <nav className="flex items-center gap-1">
            {navItems.map(({ href, labelKey, icon: Icon }) => (
              <Link
                key={href}
                to={href}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-colors',
                  location.pathname === href || location.pathname.startsWith(href + '/')
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{t(labelKey)}</span>
              </Link>
            ))}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>

      {/* Bottom Navigation (mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t bg-background">
        <div className="flex items-center justify-around py-2">
          {navItems.map(({ href, labelKey, icon: Icon }) => (
            <Link
              key={href}
              to={href}
              className={cn(
                'flex flex-col items-center gap-1 px-3 py-2 text-xs font-medium transition-colors min-w-[60px]',
                location.pathname === href || location.pathname.startsWith(href + '/')
                  ? 'text-primary'
                  : 'text-muted-foreground'
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{t(labelKey)}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
