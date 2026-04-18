// Coach Layout - Navigation layout for coach routes
// Story 1.2: Added logout functionality
// Story 1.5: Added language sync on profile load
// Story 2.2: Added exercises navigation item
// Story 8.1: Offline indicator

import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Dumbbell, LayoutDashboard, Users, Calendar, Settings, LogOut, Loader2, Library } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { COACH_ROUTES, PUBLIC_ROUTES } from '@/router/routes';
import { useAuth } from '@/hooks/use-auth';
import { useCoachProfile } from '@/hooks/use-coach-profile';
import { Button } from '@/components/ui/button';
import { OfflineIndicator } from '@/components/shared/OfflineIndicator';
import { ErrorBoundary } from '@/components/errors/ErrorBoundary';

const navItems = [
  { href: COACH_ROUTES.DASHBOARD, labelKey: 'nav.dashboard', icon: LayoutDashboard },
  { href: COACH_ROUTES.CLIENTS, labelKey: 'nav.clients', icon: Users },
  { href: COACH_ROUTES.PROGRAMS, labelKey: 'nav.programs', icon: Calendar },
  { href: COACH_ROUTES.EXERCISES, labelKey: 'nav.exercises', icon: Library },
  { href: COACH_ROUTES.SETTINGS, labelKey: 'nav.settings', icon: Settings },
];

export default function CoachLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { signOut } = useAuth();
  const { profile } = useCoachProfile();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Sync language from database on profile load (Story 1.5)
  useEffect(() => {
    if (profile && profile.preferred_language !== i18n.resolvedLanguage) {
      i18n.changeLanguage(profile.preferred_language);
    }
  }, [profile, i18n]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      const { error } = await signOut();
      if (error) {
        toast.error(t('errors.generic'));
      } else {
        navigate(PUBLIC_ROUTES.LOGIN);
      }
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Offline Indicator */}
      <OfflineIndicator />

      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 flex h-14 items-center">
          <Link to={COACH_ROUTES.DASHBOARD} className="flex items-center gap-2 font-bold">
            <Dumbbell className="h-5 w-5 text-primary" />
            <span>{t('app.name')}</span>
          </Link>
          <nav className="ml-auto flex items-center gap-1">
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
                <span className="hidden md:inline">{t(labelKey)}</span>
              </Link>
            ))}
            {/* Logout button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="ml-2 text-muted-foreground hover:text-foreground"
              aria-label={t('nav.logout')}
            >
              {isLoggingOut ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}
              <span className="hidden md:inline ml-2">{t('nav.logout')}</span>
            </Button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>
    </div>
  );
}
