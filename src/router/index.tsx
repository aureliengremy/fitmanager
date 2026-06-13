// Main Router Configuration
// React Router v7 with lazy loading and role-based guards

import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { RequireAuth, RequireRole, RedirectIfAuthenticated } from './guards';
import { PUBLIC_ROUTES, COACH_ROUTES, CLIENT_ROUTES } from './routes';

// Re-export routes for external use
export { PUBLIC_ROUTES, COACH_ROUTES, CLIENT_ROUTES, buildRoute, DEFAULT_REDIRECT } from './routes';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

// Layouts
import RootLayout from '@/components/layouts/RootLayout';
import AuthLayout from '@/components/layouts/AuthLayout';
import CoachLayout from '@/components/layouts/CoachLayout';
import ClientLayout from '@/components/layouts/ClientLayout';


// Lazy-loaded pages for code splitting
const Landing = lazy(() => import('@/pages/Landing'));
const Login = lazy(() => import('@/pages/auth/Login'));
const Signup = lazy(() => import('@/pages/auth/Signup'));
const Invite = lazy(() => import('@/pages/auth/Invite'));
const ResetPassword = lazy(() => import('@/pages/auth/ResetPassword'));
const NotFound = lazy(() => import('@/pages/NotFound'));
const Prototypes = lazy(() => import('@/pages/Prototypes'));
// POC (throwaway, feature/musclewiki-poc) — isolated, no DB dependency.
const MuscleWikiPoc = lazy(() => import('@/poc/musclewiki/MuscleWikiPoc'));

// Coach pages
const CoachDashboard = lazy(() => import('@/pages/coach/Dashboard'));
const CoachClients = lazy(() => import('@/pages/coach/Clients'));
const CoachClientDetail = lazy(() => import('@/pages/coach/ClientDetail'));
const CoachPrograms = lazy(() => import('@/pages/coach/Programs'));
const CoachProgramEditor = lazy(() => import('@/pages/coach/ProgramEditor'));
const CoachExercises = lazy(() => import('@/pages/coach/Exercises'));
const CoachSettings = lazy(() => import('@/pages/coach/Settings'));

// Client pages
const ClientToday = lazy(() => import('@/pages/client/Today'));
const ClientProgram = lazy(() => import('@/pages/client/Program'));
const ClientSessionPreview = lazy(() => import('@/pages/client/SessionPreview'));
const ClientActiveWorkout = lazy(() => import('@/pages/client/ActiveWorkout'));
const ClientHistory = lazy(() => import('@/pages/client/History'));
const ClientSettings = lazy(() => import('@/pages/client/Settings'));

// Suspense wrapper for lazy components
function LazyPage({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<LoadingSpinner />}>{children}</Suspense>;
}

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      // Public routes
      {
        path: PUBLIC_ROUTES.HOME,
        element: (
          <LazyPage>
            <Landing />
          </LazyPage>
        ),
      },
      {
        path: '/prototypes',
        element: (
          <LazyPage>
            <Prototypes />
          </LazyPage>
        ),
      },
      {
        path: '/poc/musclewiki',
        element: (
          <LazyPage>
            <MuscleWikiPoc />
          </LazyPage>
        ),
      },

      // Auth routes (redirect if already authenticated)
      {
        element: <AuthLayout />,
        children: [
          {
            path: PUBLIC_ROUTES.LOGIN,
            element: (
              <RedirectIfAuthenticated>
                <LazyPage>
                  <Login />
                </LazyPage>
              </RedirectIfAuthenticated>
            ),
          },
          {
            path: PUBLIC_ROUTES.SIGNUP,
            element: (
              <RedirectIfAuthenticated>
                <LazyPage>
                  <Signup />
                </LazyPage>
              </RedirectIfAuthenticated>
            ),
          },
          {
            path: PUBLIC_ROUTES.INVITE,
            element: (
              <LazyPage>
                <Invite />
              </LazyPage>
            ),
          },
          {
            path: PUBLIC_ROUTES.RESET_PASSWORD,
            element: (
              <LazyPage>
                <ResetPassword />
              </LazyPage>
            ),
          },
        ],
      },

      // Coach routes (protected, coach role only)
      {
        path: COACH_ROUTES.ROOT,
        element: (
          <RequireAuth>
            <RequireRole role="coach">
              <CoachLayout />
            </RequireRole>
          </RequireAuth>
        ),
        children: [
          {
            index: true,
            element: <Navigate to={COACH_ROUTES.DASHBOARD} replace />,
          },
          {
            path: 'dashboard',
            element: (
              <LazyPage>
                <CoachDashboard />
              </LazyPage>
            ),
          },
          {
            path: 'clients',
            element: (
              <LazyPage>
                <CoachClients />
              </LazyPage>
            ),
          },
          {
            path: 'clients/:id',
            element: (
              <LazyPage>
                <CoachClientDetail />
              </LazyPage>
            ),
          },
          {
            path: 'programs',
            element: (
              <LazyPage>
                <CoachPrograms />
              </LazyPage>
            ),
          },
          {
            path: 'programs/:id',
            element: (
              <LazyPage>
                <CoachProgramEditor />
              </LazyPage>
            ),
          },
          {
            path: 'exercises',
            element: (
              <LazyPage>
                <CoachExercises />
              </LazyPage>
            ),
          },
          {
            path: 'settings',
            element: (
              <LazyPage>
                <CoachSettings />
              </LazyPage>
            ),
          },
        ],
      },

      // Client routes (protected, client role only)
      {
        path: CLIENT_ROUTES.ROOT,
        element: (
          <RequireAuth>
            <RequireRole role="client">
              <ClientLayout />
            </RequireRole>
          </RequireAuth>
        ),
        children: [
          {
            index: true,
            element: <Navigate to={CLIENT_ROUTES.TODAY} replace />,
          },
          {
            path: 'today',
            element: (
              <LazyPage>
                <ClientToday />
              </LazyPage>
            ),
          },
          {
            path: 'program',
            element: (
              <LazyPage>
                <ClientProgram />
              </LazyPage>
            ),
          },
          {
            path: 'session/:sessionId',
            element: (
              <LazyPage>
                <ClientSessionPreview />
              </LazyPage>
            ),
          },
          {
            path: 'workout/:sessionId',
            element: (
              <LazyPage>
                <ClientActiveWorkout />
              </LazyPage>
            ),
          },
          {
            path: 'history',
            element: (
              <LazyPage>
                <ClientHistory />
              </LazyPage>
            ),
          },
          {
            path: 'settings',
            element: (
              <LazyPage>
                <ClientSettings />
              </LazyPage>
            ),
          },
        ],
      },

      // 404 catch-all
      {
        path: '*',
        element: (
          <LazyPage>
            <NotFound />
          </LazyPage>
        ),
      },
    ],
  },
]);
