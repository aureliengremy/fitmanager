// Dashboard Pro - Dark Charcoal Variation
// A dark mode version using neutral charcoal/gray backgrounds with warm orange/amber accents
// Features: Same layout as DashboardPro with a softer, warmer dark feel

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
    active: 'bg-emerald-400',
    recent: 'bg-emerald-500',
    warning: 'bg-amber-400',
    alert: 'bg-red-400',
    never: 'bg-zinc-500',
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
  // Generate consistent warm color based on initials
  const colors = [
    'bg-orange-500',
    'bg-amber-500',
    'bg-yellow-600',
    'bg-orange-600',
    'bg-rose-500',
    'bg-pink-500',
    'bg-amber-600',
    'bg-orange-400',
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
    if (progress >= 80) return 'stroke-emerald-400';
    if (progress >= 50) return 'stroke-orange-400';
    if (progress >= 25) return 'stroke-amber-400';
    return 'stroke-zinc-500';
  };

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle
          className="stroke-zinc-700"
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
      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-zinc-400">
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
    <div className="relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/80 p-6">
      <div className="flex items-center justify-between pb-2">
        <span className="text-sm font-medium text-zinc-400">{title}</span>
        <div className="rounded-lg bg-zinc-800 p-2">
          <Icon className="h-4 w-4 text-orange-400" />
        </div>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold tracking-tight text-zinc-100">{value}</span>
        {trend && (
          <span
            className={cn(
              'text-xs font-medium',
              trendUp ? 'text-emerald-400' : 'text-red-400'
            )}
          >
            {trend}
          </span>
        )}
      </div>
      <p className="text-xs text-zinc-500 mt-1">{description}</p>
    </div>
  );
}

// Client Card Component
function ClientCard({ client }: { client: MockClient }) {
  const activityStatus = getActivityStatus(client.lastActivity);
  const activityDays = getActivityDays(client.lastActivity);

  const getBorderClass = () => {
    if (client.status === 'pending') return 'border-dashed border-zinc-700';
    if (activityStatus === 'alert') return 'border-red-900/50';
    if (activityStatus === 'warning') return 'border-amber-900/50';
    return 'border-zinc-800';
  };

  return (
    <div
      className={cn(
        'group rounded-xl border bg-zinc-900/60 hover:bg-zinc-900 transition-all duration-200 cursor-pointer hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20',
        getBorderClass()
      )}
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Avatar */}
          <Avatar initials={client.initials} className="h-10 w-10 shrink-0" />

          {/* Content */}
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm truncate text-zinc-100">{client.name}</h3>
              <StatusDot status={client.status === 'pending' ? 'never' : activityStatus} />
            </div>

            <p className="text-xs text-zinc-500 truncate">{client.email}</p>

            {client.program && (
              <div className="flex items-center gap-1.5 mt-2">
                <Dumbbell className="h-3 w-3 text-zinc-500" />
                <span className="text-xs text-zinc-400 truncate">{client.program}</span>
              </div>
            )}

            <div className="flex items-center gap-4 mt-2 pt-2 border-t border-zinc-800">
              <div className="flex items-center gap-1.5">
                <Clock className="h-3 w-3 text-zinc-500" />
                <span
                  className={cn(
                    'text-xs',
                    activityStatus === 'alert'
                      ? 'text-red-400 font-medium'
                      : activityStatus === 'warning'
                        ? 'text-amber-400 font-medium'
                        : 'text-zinc-500'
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
              <span className="inline-flex items-center rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-[10px] font-medium text-zinc-300">
                En attente
              </span>
            ) : (
              <ProgressRing progress={client.progress} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Button Component
function Button({
  children,
  variant = 'default',
  size = 'default',
  className,
  ...props
}: {
  children: React.ReactNode;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'icon';
  className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const variants = {
    default: 'bg-orange-500 text-white hover:bg-orange-600 shadow-lg shadow-orange-500/20',
    outline: 'border border-zinc-700 bg-transparent text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100',
    ghost: 'bg-transparent text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100',
  };

  const sizes = {
    default: 'h-10 px-4 py-2',
    sm: 'h-9 px-3',
    icon: 'h-10 w-10',
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export default function DarkCharcoal() {
  // Separate clients by attention needed
  const alertClients = mockClients.filter(
    (c) => c.status !== 'pending' && getActivityStatus(c.lastActivity) === 'alert'
  );
  const otherClients = mockClients.filter(
    (c) => c.status === 'pending' || getActivityStatus(c.lastActivity) !== 'alert'
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-neutral-900 to-zinc-900">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-sm">
        <div className="flex items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-100">Tableau de bord</h1>
            <p className="text-sm text-zinc-500">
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
              <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-orange-500 text-[10px] font-bold text-white flex items-center justify-center">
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
            <h2 className="text-lg font-semibold text-zinc-100">Actions rapides</h2>
          </div>
          <div className="flex gap-3 flex-wrap">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Nouveau client
            </Button>
            <Button variant="outline" className="gap-2">
              <Dumbbell className="h-4 w-4" />
              Creer un programme
            </Button>
            <Button variant="outline" className="gap-2">
              <MessageSquare className="h-4 w-4" />
              Envoyer un message
            </Button>
            <Button variant="outline" className="gap-2">
              <Calendar className="h-4 w-4" />
              Planifier
            </Button>
          </div>
        </section>

        {/* Attention Required Section */}
        {alertClients.length > 0 && (
          <section>
            <div className="rounded-xl border border-red-900/50 bg-red-950/20 overflow-hidden">
              <div className="p-6 pb-4">
                <div className="flex items-center gap-2">
                  <div className="rounded-full bg-red-900/50 p-2">
                    <AlertCircle className="h-4 w-4 text-red-400" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-red-300">
                      Attention requise
                    </h3>
                    <p className="text-sm text-zinc-500">
                      Ces clients sont inactifs depuis plus de 7 jours
                    </p>
                  </div>
                </div>
              </div>
              <div className="px-6 pb-6">
                <div className="grid gap-3 md:grid-cols-2">
                  {alertClients.map((client) => (
                    <ClientCard key={client.id} client={client} />
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* All Clients Section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-zinc-100">Tous les clients</h2>
              <p className="text-sm text-zinc-500">
                {mockClients.length} clients au total
              </p>
            </div>
            <Button variant="ghost" size="sm" className="gap-1">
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
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 overflow-hidden">
            <div className="p-6 pb-4">
              <h3 className="text-base font-semibold text-zinc-100">Performance moyenne</h3>
              <p className="text-sm text-zinc-500">Progression des clients cette semaine</p>
            </div>
            <div className="px-6 pb-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-4xl font-bold text-zinc-100">{mockStats.avgProgress}%</p>
                  <p className="text-xs text-zinc-500">
                    Objectifs atteints en moyenne
                  </p>
                </div>
                <div className="h-24 w-24">
                  <ProgressRing progress={mockStats.avgProgress} size={96} />
                </div>
              </div>
              <div className="mt-6 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-500">Excellent (&gt;80%)</span>
                  <span className="font-medium text-zinc-300">3 clients</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-500">Bon (50-80%)</span>
                  <span className="font-medium text-zinc-300">3 clients</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-500">A ameliorer (&lt;50%)</span>
                  <span className="font-medium text-zinc-300">2 clients</span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 overflow-hidden">
            <div className="p-6 pb-4">
              <h3 className="text-base font-semibold text-zinc-100">Activite recente</h3>
              <p className="text-sm text-zinc-500">Derniers evenements du jour</p>
            </div>
            <div className="px-6 pb-6 space-y-4">
              {[
                {
                  icon: Zap,
                  text: 'Marie Dupont a termine sa seance',
                  time: 'Il y a 2h',
                  color: 'text-emerald-400',
                  bg: 'bg-emerald-900/30',
                },
                {
                  icon: Target,
                  text: 'Nicolas Fournier a atteint son objectif',
                  time: 'Il y a 3h',
                  color: 'text-orange-400',
                  bg: 'bg-orange-900/30',
                },
                {
                  icon: Users,
                  text: 'Nouvelle inscription: Emma Leroy',
                  time: 'Il y a 5h',
                  color: 'text-purple-400',
                  bg: 'bg-purple-900/30',
                },
                {
                  icon: MessageSquare,
                  text: 'Lucas Martin vous a envoye un message',
                  time: 'Hier',
                  color: 'text-amber-400',
                  bg: 'bg-amber-900/30',
                },
              ].map((event, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className={cn('rounded-full p-1.5', event.bg, event.color)}>
                    <event.icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-zinc-300">{event.text}</p>
                    <p className="text-xs text-zinc-500">{event.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
