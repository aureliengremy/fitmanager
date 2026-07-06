// Auth Context Provider
// Manages authentication state with Supabase integration

import { createContext, useEffect, useState, useCallback } from 'react';
import type { Session, User, AuthError } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

export type UserRole = 'coach' | 'client' | null;

export interface AuthContextType {
  user: User | null;
  session: Session | null;
  userRole: UserRole;
  isLoading: boolean;
  isAuthenticating: boolean; // True during signIn/signUp/signOut operations
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signUp: (email: string, password: string, role: 'coach' | 'client', metadata?: Record<string, unknown>) => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<{ error: AuthError | null }>;
  resetPassword: (email: string) => Promise<{ error: AuthError | null }>;
}

export const AuthContext = createContext<AuthContextType | null>(null);

// The supabase-api-get runtime cache is keyed by URL only — purge it on
// sign-out so one user's data can never be served to the next.
export async function purgeApiCache() {
  if (typeof caches === 'undefined') return; // jsdom / older browsers
  try {
    await caches.delete('supabase-api-get');
  } catch {
    // best-effort: a failed purge must never block sign-out
  }
}

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  // Extract role from user metadata
  const extractRole = useCallback((user: User | null): UserRole => {
    if (!user) return null;
    const role = user.user_metadata?.role;
    if (role === 'coach' || role === 'client') {
      return role;
    }
    return null;
  }, []);

  // Initialize auth state on mount
  useEffect(() => {
    // Get initial session with error handling
    supabase.auth.getSession()
      .then(({ data: { session }, error }) => {
        if (error) {
          console.error('Failed to get session:', error.message);
        }
        setSession(session);
        setUser(session?.user ?? null);
        setUserRole(extractRole(session?.user ?? null));
        setIsLoading(false);
      })
      .catch((error) => {
        console.error('Unexpected error getting session:', error);
        setIsLoading(false);
      });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        // Log auth events for debugging (useful for future analytics)
        if (import.meta.env.DEV) {
          console.log('Auth event:', event);
        }
        setSession(session);
        setUser(session?.user ?? null);
        setUserRole(extractRole(session?.user ?? null));
        setIsLoading(false);

        if (event === 'SIGNED_OUT') {
          void purgeApiCache();
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [extractRole]);

  // Sign in with email and password
  const signIn = useCallback(async (email: string, password: string) => {
    setIsAuthenticating(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      return { error };
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  // Sign up with email, password, and role
  const signUp = useCallback(async (
    email: string,
    password: string,
    role: 'coach' | 'client',
    metadata?: Record<string, unknown>
  ) => {
    setIsAuthenticating(true);
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            role,
            ...metadata,
          },
        },
      });
      return { error };
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  // Sign out
  const signOut = useCallback(async () => {
    setIsAuthenticating(true);
    try {
      const { error } = await supabase.auth.signOut();
      await purgeApiCache();
      return { error };
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  // Reset password
  const resetPassword = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return { error };
  }, []);

  const value: AuthContextType = {
    user,
    session,
    userRole,
    isLoading,
    isAuthenticating,
    isAuthenticated: !!user,
    signIn,
    signUp,
    signOut,
    resetPassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
