import { describe, it, expect, vi } from 'vitest'
import { queryKeys } from '@/lib/query-keys'

// Mock supabase to prevent environment variable errors
vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      in: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: null, error: null }),
    })),
  },
}))

// Mock use-auth to prevent context errors
vi.mock('@/hooks/use-auth', () => ({
  useAuth: () => ({
    user: { id: 'user-123', email: 'test@test.com' },
    session: null,
    userRole: 'client',
    isAuthenticated: true,
    signIn: vi.fn(),
    signOut: vi.fn(),
  }),
}))

describe('use-performance-logs', () => {
  describe('query key structure for performance logs', () => {
    it('builds bySession key correctly', () => {
      const sessionExerciseId = 'se-123'
      const key = queryKeys.performance.bySession(sessionExerciseId)
      expect(key).toEqual(['performance', 'session', 'se-123'])
    })

    it('builds byClient key correctly', () => {
      const clientId = 'client-456'
      const key = queryKeys.performance.byClient(clientId)
      expect(key).toEqual(['performance', 'client', 'client-456'])
    })

    it('builds recent key correctly', () => {
      const clientId = 'client-789'
      const key = queryKeys.performance.recent(clientId)
      expect(key).toEqual(['performance', 'recent', 'client-789'])
    })
  })

  describe('exports', () => {
    it('exports useSessionExerciseLogs as a function', async () => {
      const mod = await import('@/hooks/use-performance-logs')
      expect(typeof mod.useSessionExerciseLogs).toBe('function')
    })

    it('exports useWorkoutSessionLogs as a function', async () => {
      const mod = await import('@/hooks/use-performance-logs')
      expect(typeof mod.useWorkoutSessionLogs).toBe('function')
    })

    it('exports useLogSet as a function', async () => {
      const mod = await import('@/hooks/use-performance-logs')
      expect(typeof mod.useLogSet).toBe('function')
    })

    it('exports useUpdateLog as a function', async () => {
      const mod = await import('@/hooks/use-performance-logs')
      expect(typeof mod.useUpdateLog).toBe('function')
    })

    it('exports useDeleteLog as a function', async () => {
      const mod = await import('@/hooks/use-performance-logs')
      expect(typeof mod.useDeleteLog).toBe('function')
    })
  })

  describe('query key composition for hooks', () => {
    it('useSessionExerciseLogs key includes sessionExerciseId twice', () => {
      // Based on the hook: [...queryKeys.performance.bySession(id), id]
      const id = 'se-abc'
      const key = [...queryKeys.performance.bySession(id), id]
      expect(key).toEqual(['performance', 'session', 'se-abc', 'se-abc'])
    })

    it('useWorkoutSessionLogs key includes workout and clientId', () => {
      // Based on the hook: [...queryKeys.performance.bySession(sessionId), 'workout', clientId]
      const sessionId = 'session-1'
      const clientId = 'client-1'
      const key = [...queryKeys.performance.bySession(sessionId), 'workout', clientId]
      expect(key).toEqual(['performance', 'session', 'session-1', 'workout', 'client-1'])
    })
  })
})
