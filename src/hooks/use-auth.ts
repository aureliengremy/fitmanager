// useAuth Hook
// Consumer hook for AuthContext with type safety

import { useContext } from 'react';
import { AuthContext, type AuthContextType } from '@/contexts/AuthContext';

/**
 * Hook to access authentication state and actions
 * Must be used within an AuthProvider
 *
 * @returns AuthContextType with user, session, role, and auth actions
 * @throws Error if used outside of AuthProvider
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { user, userRole, isAuthenticated, signOut } = useAuth();
 *
 *   if (!isAuthenticated) {
 *     return <Navigate to="/login" />;
 *   }
 *
 *   return <div>Welcome, {user?.email}!</div>;
 * }
 * ```
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
