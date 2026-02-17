// Dashboard Pro Prototype
// A modern, professional coach dashboard design inspired by shadcn/ui dashboard templates
// Features: Stats cards, client grid with activity status, quick actions, clean typography

import {
  Users,
  Dumbbell,
  AlertCircle,
  Plus,
  MessageSquare,
  Calendar,
  Search,
  Bell,
  ChevronRight,
  Activity,
  Target,
  Clock,
  Zap,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

// =============================================================================
// MOCK DATA
// =============================================================================

interface MockClient {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  initials: string;
  program: string | null;
  lastActivity: string | null; // ISO date or null
  status: 'active' | 'pending' | 'inactive';
  progress: number; // 0-100
}

const mockClients: MockClient[] = [
  {
    id: '1',
    name: 'Marie Dupont',
    email: 'marie.dupont@email.com',
    initials: 'MD',
    program: 'Force & Cardio',
    lastActivity: new Date().toISOString(),
    status: 'active',
    progress: 85,
  },
  {
    id: '2',
    name: 'Lucas Martin',
    email: 'lucas.martin@email.com',
    initials: 'LM',
    program: 'Perte de poids',
    lastActivity: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'active',
    progress: 72,
  },
  {
    id: '3',
    name: 'Sophie Bernard',
    email: 'sophie.bernard@email.com',
    initials: 'SB',
    program: 'Renforcement musculaire',
    lastActivity: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'active',
    progress: 45,
  },
  {
    id: '4',
    name: 'Thomas Petit',
    email: 'thomas.petit@email.com',
    initials: 'TP',
    program: 'HIIT Debutant',
    lastActivity: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'active',
    progress: 30,
  },
  {
    id: '5',
    name: 'Emma Leroy',
    email: 'emma.leroy@email.com',
    initials: 'EL',
    program: null,
    lastActivity: null,
    status: 'pending',
    progress: 0,
  },
  {
    id: '6',
    name: 'Antoine Moreau',
    email: 'antoine.moreau@email.com',
    initials: 'AM',
    program: 'Force & Cardio',
    lastActivity: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'active',
    progress: 90,
  },
  {
    id: '7',
    name: 'Julie Roux',
    email: 'julie.roux@email.com',
    initials: 'JR',
    program: 'Yoga & Flexibilite',
    lastActivity: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'inactive',
    progress: 15,
  },
  {
    id: '8',
    name: 'Nicolas Fournier',
    email: 'nicolas.fournier@email.com',
    initials: 'NF',
    program: 'Prise de masse',
    lastActivity: new Date().toISOString(),
    status: 'active',
    progress: 60,
  },
];

const mockStats = {
  totalClients: 8,
  activeToday: 3,
  needsAttention: 2,
  totalPrograms: 6,
  weeklyGrowth: '+12%',
  avgProgress: 68,
};

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

type ActivityStatus = 'active' | 'recent' | 'warning' | 'alert' | 'never';

function getActivityStatus(lastActivity: string | null): ActivityStatus {
  if (!lastActivity) return 'never';
  const daysSince = Math.floor(
    (Date.now() - new Date(lastActivity).getTime()) / (1000 * 60 * 60 * 24)
  );
  if (daysSince === 0) return 'active';
  if (daysSince < 3) return 'recent';
  if (daysSince < 7) return 'warning';
  return 'alert';
}

function getActivityDays(lastActivity: string | null): number | null {
  if (!lastActivity) return null;
  return Math.floor(
    (Date.now() - new Date(lastActivity).getTime()) / (1000 * 60 * 60 * 24)
  );
}

function formatActivityText(days: number | null): string {
  if (days === null) return 'Jamais';
  if (days === 0) return "Aujourd'hui";
  if (days === 1) return 'Hier';
  return `Il y a ${days} jours`;
}

// =============================================================================
// COMPONENTS
// =============================================================================

// Activity Status Dot
function StatusDot({ status }: { status: ActivityStatus }) {
  const colors = {
    active: 'bg-emerald-500',
    recent: 'bg-emerald-400',
    warning: 'bg-amber-500',
    alert: 'bg-red-500',
    never: 'bg-gray-400',
  };

  return (
    <span className="relative flex h-2.5 w-2.5">
      {status === 'active' && (
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
      )}
      <span className={cn('relative inline-flex rounded-full h-2.5 w-2.5', colors[status])} />
    </span>
  );
}

// Avatar Component
function Avatar({ initials, className }: { initials: string; className?: string }) {
  // Generate consistent color based on initials
  const colors = [
    'bg-blue-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-indigo-500',
    'bg-cyan-500',
    'bg-teal-500',
    'bg-emerald-500',
    'bg-orange-500',
  ];
  const colorIndex = initials.charCodeAt(0) % colors.length;

  return (
    <div
      className={cn(
        'flex items-center justify-center rounded-full text-white font-medium text-sm',
        colors[colorIndex],
        className
      )}
    >
      {initials}
    </div>
  );
}

// Progress Ring
function ProgressRing({ progress, size = 36 }: { progress: number; size?: number }) {
  const strokeWidth = 3;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;

  const getColor = () => {
    if (progress >= 80) return 'stroke-emerald-500';
    if (progress >= 50) return 'stroke-orange-500';
    if (progress >= 25) return 'stroke-amber-500';
    return 'stroke-gray-400';
  };

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle
          className="stroke-muted"
          strokeWidth={strokeWidth}
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        <circle
          className={cn('transition-all duration-500', getColor())}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-muted-foreground">
        {progress}%
      </span>
    </div>
  );
}

// Stats Card Component
function StatsCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  trendUp,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: React.ElementType;
  trend?: string;
  trendUp?: boolean;
}) {
  return (
    <Card className="relative overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="rounded-md bg-orange-100 p-2">
          <Icon className="h-4 w-4 text-orange-500" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold tracking-tight">{value}</span>
          {trend && (
            <span
              className={cn(
                'text-xs font-medium',
                trendUp ? 'text-emerald-600' : 'text-red-600'
              )}
            >
              {trend}
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      </CardContent>
    </Card>
  );
}

// Client Card Component
function ClientCard({ client }: { client: MockClient }) {
  const activityStatus = getActivityStatus(client.lastActivity);
  const activityDays = getActivityDays(client.lastActivity);

  const getBorderClass = () => {
    if (client.status === 'pending') return 'border-dashed';
    if (activityStatus === 'alert') return 'border-red-200 dark:border-red-900';
    if (activityStatus === 'warning') return 'border-amber-200 dark:border-amber-900';
    return '';
  };

  return (
    <Card
      className={cn(
        'group hover:shadow-lg transition-all duration-200 cursor-pointer hover:-translate-y-0.5',
        getBorderClass()
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          {/* Avatar */}
          <Avatar initials={client.initials} className="h-10 w-10 shrink-0" />

          {/* Content */}
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm truncate">{client.name}</h3>
              <StatusDot status={client.status === 'pending' ? 'never' : activityStatus} />
            </div>

            <p className="text-xs text-muted-foreground truncate">{client.email}</p>

            {client.program && (
              <div className="flex items-center gap-1.5 mt-2">
                <Dumbbell className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground truncate">{client.program}</span>
              </div>
            )}

            <div className="flex items-center gap-4 mt-2 pt-2 border-t">
              <div className="flex items-center gap-1.5">
                <Clock className="h-3 w-3 text-muted-foreground" />
                <span
                  className={cn(
                    'text-xs',
                    activityStatus === 'alert'
                      ? 'text-red-600 font-medium'
                      : activityStatus === 'warning'
                        ? 'text-amber-600 font-medium'
                        : 'text-muted-foreground'
                  )}
                >
                  {formatActivityText(activityDays)}
                </span>
              </div>
            </div>
          </div>

          {/* Progress Ring */}
          <div className="shrink-0 flex flex-col items-end gap-2">
            {client.status === 'pending' ? (
              <Badge variant="secondary" className="text-[10px]">
                En attente
              </Badge>
            ) : (
              <ProgressRing progress={client.progress} />
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}


// =============================================================================
// MAIN COMPONENT
// =============================================================================

export default function DashboardPro() {
  // Separate clients by attention needed
  const alertClients = mockClients.filter(
    (c) => c.status !== 'pending' && getActivityStatus(c.lastActivity) === 'alert'
  );
  const otherClients = mockClients.filter(
    (c) => c.status === 'pending' || getActivityStatus(c.lastActivity) !== 'alert'
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-sm">
        <div className="flex items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Tableau de bord</h1>
            <p className="text-sm text-muted-foreground">
              Bienvenue, Coach ! Voici votre apercu du jour.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Search */}
            <Button variant="outline" size="icon" className="rounded-full">
              <Search className="h-4 w-4" />
            </Button>

            {/* Notifications */}
            <Button variant="outline" size="icon" className="rounded-full relative">
              <Bell className="h-4 w-4" />
              <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 text-[10px] font-bold text-white flex items-center justify-center">
                3
              </span>
            </Button>

            {/* Profile */}
            <Avatar initials="JD" className="h-9 w-9 cursor-pointer" />
          </div>
        </div>
      </header>

      <main className="p-6 space-y-6 max-w-7xl mx-auto">
        {/* Stats Grid */}
        <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Total Clients"
            value={mockStats.totalClients}
            description="Clients actifs et en attente"
            icon={Users}
            trend={mockStats.weeklyGrowth}
            trendUp
          />
          <StatsCard
            title="Actifs aujourd'hui"
            value={mockStats.activeToday}
            description="Seances completees"
            icon={Activity}
          />
          <StatsCard
            title="Attention requise"
            value={mockStats.needsAttention}
            description="Inactifs depuis 7+ jours"
            icon={AlertCircle}
          />
          <StatsCard
            title="Programmes"
            value={mockStats.totalPrograms}
            description="Programmes personnalises"
            icon={Target}
          />
        </section>

        {/* Quick Actions */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Actions rapides</h2>
          </div>
          <div className="flex gap-3 flex-wrap">
            <Button className="gap-2 bg-orange-500 hover:bg-orange-600 text-white">
              <Plus className="h-4 w-4" />
              Nouveau client
            </Button>
            <Button variant="outline" className="gap-2 border-orange-200 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-300">
              <Dumbbell className="h-4 w-4" />
              Creer un programme
            </Button>
            <Button variant="outline" className="gap-2 border-orange-200 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-300">
              <MessageSquare className="h-4 w-4" />
              Envoyer un message
            </Button>
            <Button variant="outline" className="gap-2 border-orange-200 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-300">
              <Calendar className="h-4 w-4" />
              Planifier
            </Button>
          </div>
        </section>

        {/* Attention Required Section */}
        {alertClients.length > 0 && (
          <section>
            <Card className="border-red-200 dark:border-red-900 bg-red-50/50 dark:bg-red-950/20">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="rounded-full bg-red-100 dark:bg-red-900/50 p-2">
                    <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <CardTitle className="text-base text-red-700 dark:text-red-300">
                      Attention requise
                    </CardTitle>
                    <CardDescription>
                      Ces clients sont inactifs depuis plus de 7 jours
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 md:grid-cols-2">
                  {alertClients.map((client) => (
                    <ClientCard key={client.id} client={client} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>
        )}

        {/* All Clients Section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold">Tous les clients</h2>
              <p className="text-sm text-muted-foreground">
                {mockClients.length} clients au total
              </p>
            </div>
            <Button variant="ghost" size="sm" className="gap-1 text-orange-600 hover:text-orange-700 hover:bg-orange-50">
              Voir tout
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {otherClients.map((client) => (
              <ClientCard key={client.id} client={client} />
            ))}
          </div>
        </section>

        {/* Performance Overview */}
        <section className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Performance moyenne</CardTitle>
              <CardDescription>Progression des clients cette semaine</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-4xl font-bold">{mockStats.avgProgress}%</p>
                  <p className="text-xs text-muted-foreground">
                    Objectifs atteints en moyenne
                  </p>
                </div>
                <div className="h-24 w-24">
                  <ProgressRing progress={mockStats.avgProgress} size={96} />
                </div>
              </div>
              <div className="mt-6 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Excellent (&gt;80%)</span>
                  <span className="font-medium">3 clients</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Bon (50-80%)</span>
                  <span className="font-medium">3 clients</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">A ameliorer (&lt;50%)</span>
                  <span className="font-medium">2 clients</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Activite recente</CardTitle>
              <CardDescription>Derniers evenements du jour</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                {
                  icon: Zap,
                  text: 'Marie Dupont a termine sa seance',
                  time: 'Il y a 2h',
                  color: 'text-emerald-500',
                },
                {
                  icon: Target,
                  text: 'Nicolas Fournier a atteint son objectif',
                  time: 'Il y a 3h',
                  color: 'text-orange-500',
                },
                {
                  icon: Users,
                  text: 'Nouvelle inscription: Emma Leroy',
                  time: 'Il y a 5h',
                  color: 'text-purple-500',
                },
                {
                  icon: MessageSquare,
                  text: 'Lucas Martin vous a envoye un message',
                  time: 'Hier',
                  color: 'text-amber-500',
                },
              ].map((event, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className={cn('rounded-full p-1.5 bg-muted', event.color)}>
                    <event.icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">{event.text}</p>
                    <p className="text-xs text-muted-foreground">{event.time}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
