// TanStack Query Client Configuration
// Centralized QueryClient with optimized defaults for FitManager

import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data considered fresh for 5 minutes
      staleTime: 5 * 60 * 1000,
      // Cache kept for 30 minutes after last use
      gcTime: 30 * 60 * 1000,
      // Retry failed queries 3 times with exponential backoff
      retry: 3,
      // Don't refetch on window focus (better for mobile PWA)
      refetchOnWindowFocus: false,
      // Refetch on reconnect for offline support
      refetchOnReconnect: true,
    },
    mutations: {
      // Only retry mutations once
      retry: 1,
    },
  },
});
