// Route constants for FitManager v2
// Centralized route definitions to prevent hardcoding

export const PUBLIC_ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  INVITE: '/invite/:token',
  RESET_PASSWORD: '/reset-password',
} as const;

export const COACH_ROUTES = {
  ROOT: '/coach',
  DASHBOARD: '/coach/dashboard',
  CLIENTS: '/coach/clients',
  CLIENT_DETAIL: '/coach/clients/:id',
  PROGRAMS: '/coach/programs',
  PROGRAM_DETAIL: '/coach/programs/:id',
  EXERCISES: '/coach/exercises',
  SETTINGS: '/coach/settings',
} as const;

export const CLIENT_ROUTES = {
  ROOT: '/client',
  TODAY: '/client/today',
  PROGRAM: '/client/program',
  SESSION: '/client/session/:sessionId',
  WORKOUT: '/client/workout/:sessionId',
  HISTORY: '/client/history',
  SETTINGS: '/client/settings',
} as const;

// Helper to build dynamic routes
export const buildRoute = {
  invite: (token: string) => `/invite/${token}`,
  clientDetail: (id: string) => `/coach/clients/${id}`,
  programDetail: (id: string) => `/coach/programs/${id}`,
  sessionPreview: (sessionId: string) => `/client/session/${sessionId}`,
  activeWorkout: (sessionId: string) => `/client/workout/${sessionId}`,
} as const;

// Default redirects based on role
export const DEFAULT_REDIRECT = {
  coach: COACH_ROUTES.DASHBOARD,
  client: CLIENT_ROUTES.TODAY,
  unauthenticated: PUBLIC_ROUTES.LOGIN,
} as const;
