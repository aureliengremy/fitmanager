// Query Keys Factory
// Centralized query key definitions for TanStack Query
// Pattern: [entity, action, ...params]

export const queryKeys = {
  // Client queries (coach's clients)
  clients: {
    all: ['clients'] as const,
    lists: () => [...queryKeys.clients.all, 'list'] as const,
    list: (coachId: string) => [...queryKeys.clients.lists(), coachId] as const,
    detail: (id: string) => [...queryKeys.clients.all, 'detail', id] as const,
    history: (clientId: string) => [...queryKeys.clients.all, 'history', clientId] as const,
  },

  // Program queries
  programs: {
    all: ['programs'] as const,
    lists: () => [...queryKeys.programs.all, 'list'] as const,
    list: (coachId: string) => [...queryKeys.programs.lists(), coachId] as const,
    detail: (id: string) => [...queryKeys.programs.all, 'detail', id] as const,
    assigned: (clientId: string) => [...queryKeys.programs.all, 'assigned', clientId] as const,
  },

  // Workout session queries
  sessions: {
    all: ['sessions'] as const,
    byProgram: (programId: string) => [...queryKeys.sessions.all, 'program', programId] as const,
    detail: (id: string) => [...queryKeys.sessions.all, 'detail', id] as const,
    today: (clientId: string) => [...queryKeys.sessions.all, 'today', clientId] as const,
    upcoming: (clientId: string) => [...queryKeys.sessions.all, 'upcoming', clientId] as const,
  },

  // Exercise library queries
  exercises: {
    all: ['exercises'] as const,
    list: () => [...queryKeys.exercises.all, 'list'] as const,
    search: (query: string) => [...queryKeys.exercises.all, 'search', query] as const,
    byMuscle: (muscle: string) => [...queryKeys.exercises.all, 'muscle', muscle] as const,
    detail: (id: string) => [...queryKeys.exercises.all, 'detail', id] as const,
  },

  // Performance/workout logs queries
  performance: {
    all: ['performance'] as const,
    byClient: (clientId: string) => [...queryKeys.performance.all, 'client', clientId] as const,
    bySession: (sessionId: string) => [...queryKeys.performance.all, 'session', sessionId] as const,
    recent: (clientId: string) => [...queryKeys.performance.all, 'recent', clientId] as const,
  },

  // Coach profile/dashboard queries
  coach: {
    all: ['coach'] as const,
    profile: (coachId: string) => [...queryKeys.coach.all, 'profile', coachId] as const,
    dashboard: (coachId: string) => [...queryKeys.coach.all, 'dashboard', coachId] as const,
    stats: (coachId: string) => [...queryKeys.coach.all, 'stats', coachId] as const,
  },

  // Client's own profile (for client user)
  myProfile: (userId: string) => ['myProfile', userId] as const,

  // Client's assigned program
  myProgram: (programId: string) => ['myProgram', programId] as const,
} as const;
