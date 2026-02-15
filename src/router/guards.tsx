// Auth guard components for protected routes
// Uses real AuthContext from Story 0.6

import { Navigate, useLocation } from 'react-router-dom';
import { DEFAULT_REDIRECT } from './routes';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useAuth } from '@/hooks/use-auth';

interface RequireAuthProps {
  children: React.ReactNode;
}

/**
 * RequireAuth - Redirects to login if user is not authenticated
 * Preserves the original URL for post-login redirect
 */
export function RequireAuth({ children }: RequireAuthProps) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    // Redirect to login, preserving the attempted URL
    return <Navigate to={DEFAULT_REDIRECT.unauthenticated} state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

interface RequireRoleProps {
  role: 'coach' | 'client';
  children: React.ReactNode;
}

/**
 * RequireRole - Redirects users to their appropriate area based on role
 * Coach trying to access /client/* goes to /coach/dashboard
 * Client trying to access /coach/* goes to /client/today
 */
export function RequireRole({ role, children }: RequireRoleProps) {
  const { userRole, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (userRole !== role) {
    const redirect = userRole === 'coach'
      ? DEFAULT_REDIRECT.coach
      : userRole === 'client'
        ? DEFAULT_REDIRECT.client
        : DEFAULT_REDIRECT.unauthenticated;
    return <Navigate to={redirect} replace />;
  }

  return <>{children}</>;
}

interface RedirectIfAuthenticatedProps {
  children: React.ReactNode;
}

/**
 * RedirectIfAuthenticated - For login/signup pages
 * Redirects authenticated users to their dashboard
 */
export function RedirectIfAuthenticated({ children }: RedirectIfAuthenticatedProps) {
  const { user, userRole, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (user && userRole) {
    const redirect = userRole === 'coach'
      ? DEFAULT_REDIRECT.coach
      : DEFAULT_REDIRECT.client;
    return <Navigate to={redirect} replace />;
  }

  return <>{children}</>;
}
