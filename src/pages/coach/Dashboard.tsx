// Coach Dashboard - Protected route (coach only)
// Story 7.6: Coach Dashboard Overview
// Story 7.7: Dashboard Shows Active Programs
// Story 7.8: Dashboard Shows Last Activity
// Story 7.9: Dashboard Highlights Inactive Clients

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Dumbbell, TrendingUp, AlertCircle, Loader2 } from 'lucide-react';
import { useClients } from '@/hooks/use-clients';
import { usePrograms } from '@/hooks/use-programs';
import { ClientCard } from '@/components/features/client/ClientCard';

// Activity status type
type ActivityStatus = 'active' | 'recent' | 'warning' | 'alert' | 'never';

// Helper to get activity status
function getActivityStatus(lastActivityAt: string | null): ActivityStatus {
  if (!lastActivityAt) return 'never';

  const daysSince = Math.floor(
    (Date.now() - new Date(lastActivityAt).getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysSince === 0) return 'active';
  if (daysSince < 3) return 'recent';
  if (daysSince < 7) return 'warning';
  return 'alert';
}

// Sort priority for activity status (lower = higher priority)
function getActivitySortPriority(status: ActivityStatus): number {
  switch (status) {
    case 'alert': return 0;
    case 'warning': return 1;
    case 'never': return 2;
    case 'recent': return 3;
    case 'active': return 4;
  }
}

export default function CoachDashboard() {
  const { t } = useTranslation();
  const { clients, isLoading: clientsLoading, error: clientsError } = useClients();
  const { programs, isLoading: programsLoading, error: programsError } = usePrograms();

  // Create program lookup map
  const programMap = useMemo(() => {
    const map = new Map<string, string>();
    programs.forEach((program) => {
      map.set(program.id, program.name);
    });
    return map;
  }, [programs]);

  // Memoize enriched clients to avoid creating new objects on every render
  const enrichedClients = useMemo(() => {
    return clients.map((client) => ({
      ...client,
      programName: client.program_id ? programMap.get(client.program_id) : null,
    }));
  }, [clients, programMap]);

  // Calculate dashboard stats
  const stats = useMemo(() => {
    // Only count active/inactive clients (not pending)
    const activeClients = enrichedClients.filter((c) => c.status !== 'pending');

    const totalClients = enrichedClients.length;
    const activeToday = activeClients.filter(
      (c) => getActivityStatus(c.last_activity_at) === 'active'
    ).length;
    const needsAttention = activeClients.filter((c) => {
      const status = getActivityStatus(c.last_activity_at);
      return status === 'warning' || status === 'alert';
    }).length;
    const totalPrograms = programs.length;

    return { totalClients, activeToday, needsAttention, totalPrograms };
  }, [enrichedClients, programs]);

  // Sort clients: needs attention first, then by status
  const sortedClients = useMemo(() => {
    return [...enrichedClients].sort((a, b) => {
      // Pending clients always last
      if (a.status === 'pending' && b.status !== 'pending') return 1;
      if (b.status === 'pending' && a.status !== 'pending') return -1;

      // Sort by activity status priority
      const aStatus = getActivityStatus(a.last_activity_at);
      const bStatus = getActivityStatus(b.last_activity_at);
      return getActivitySortPriority(aStatus) - getActivitySortPriority(bStatus);
    });
  }, [enrichedClients]);

  // Filter clients that need attention (7+ days)
  const alertClients = useMemo(() => {
    return sortedClients.filter(
      (c) => c.status !== 'pending' && getActivityStatus(c.last_activity_at) === 'alert'
    );
  }, [sortedClients]);

  // Filter other active clients
  const otherClients = useMemo(() => {
    return sortedClients.filter(
      (c) => c.status === 'pending' || getActivityStatus(c.last_activity_at) !== 'alert'
    );
  }, [sortedClients]);

  const isLoading = clientsLoading || programsLoading;
  const hasError = clientsError || programsError;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('dashboard.title')}</h1>
        <p className="text-muted-foreground">{t('dashboard.welcome')}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.stats.totalClients')}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats.totalClients}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats.totalClients === 0
                ? t('dashboard.stats.noClients')
                : t('clients.count', { count: stats.totalClients })}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.stats.totalPrograms')}</CardTitle>
            <Dumbbell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats.totalPrograms}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats.totalPrograms === 0
                ? t('dashboard.stats.createProgram')
                : t('dashboard.stats.programCount', { count: stats.totalPrograms })}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.stats.activeToday')}</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats.activeToday}
            </div>
            <p className="text-xs text-muted-foreground">
              {t('dashboard.stats.trainingToday')}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.stats.needsAttention')}</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats.needsAttention}
            </div>
            <p className="text-xs text-muted-foreground">
              {t('dashboard.stats.inactiveDays')}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Needs Attention Section */}
      {alertClients.length > 0 && (
        <Card className="border-red-300 dark:border-red-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertCircle className="h-5 w-5" />
              {t('dashboard.needsAttention.title')}
            </CardTitle>
            <CardDescription>{t('dashboard.needsAttention.description')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              {alertClients.map((client) => (
                <ClientCard key={client.id} client={client} />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* All Clients Section */}
      <Card>
        <CardHeader>
          <CardTitle>{t('dashboard.recentActivity.title')}</CardTitle>
          <CardDescription>{t('dashboard.recentActivity.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : hasError ? (
            <p className="text-sm text-destructive text-center py-8">
              {t('dashboard.error')}
            </p>
          ) : otherClients.length === 0 && alertClients.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              {t('dashboard.empty')}
            </p>
          ) : otherClients.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              {t('dashboard.allNeedAttention')}
            </p>
          ) : (
            <div className="grid gap-3">
              {otherClients.map((client) => (
                <ClientCard key={client.id} client={client} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
