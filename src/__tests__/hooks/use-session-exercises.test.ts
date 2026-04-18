import { describe, it, expect, vi, beforeEach } from 'vitest'
import { EXERCISE_CONSTRAINTS } from '@/hooks/use-session-exercises'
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
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: null, error: null }),
    })),
  },
}))

describe('use-session-exercises', () => {
  describe('EXERCISE_CONSTRAINTS', () => {
    it('defines sets constraints with min 1, max 10', () => {
      expect(EXERCISE_CONSTRAINTS.sets.min).toBe(1)
      expect(EXERCISE_CONSTRAINTS.sets.max).toBe(10)
      expect(EXERCISE_CONSTRAINTS.sets.default).toBe(3)
    })

    it('defines reps constraints with min 1, max 100', () => {
      expect(EXERCISE_CONSTRAINTS.reps.min).toBe(1)
      expect(EXERCISE_CONSTRAINTS.reps.max).toBe(100)
      expect(EXERCISE_CONSTRAINTS.reps.default).toBe(10)
    })

    it('defines rest constraints with min 0, max 300', () => {
      expect(EXERCISE_CONSTRAINTS.rest.min).toBe(0)
      expect(EXERCISE_CONSTRAINTS.rest.max).toBe(300)
      expect(EXERCISE_CONSTRAINTS.rest.default).toBe(60)
    })
  })

  describe('query key structure', () => {
    it('builds session detail key correctly', () => {
      const sessionId = 'session-123'
      const key = [...queryKeys.sessions.detail(sessionId), 'exercises']
      expect(key).toEqual(['sessions', 'detail', 'session-123', 'exercises'])
    })

    it('builds session detail key for empty string', () => {
      const key = [...queryKeys.sessions.detail(''), 'exercises']
      expect(key).toEqual(['sessions', 'detail', '', 'exercises'])
    })
  })

  describe('exports', () => {
    it('exports useSessionExercises as a function', async () => {
      const mod = await import('@/hooks/use-session-exercises')
      expect(typeof mod.useSessionExercises).toBe('function')
    })

    it('exports useAddExerciseToSession as a function', async () => {
      const mod = await import('@/hooks/use-session-exercises')
      expect(typeof mod.useAddExerciseToSession).toBe('function')
    })

    it('exports useUpdateSessionExercise as a function', async () => {
      const mod = await import('@/hooks/use-session-exercises')
      expect(typeof mod.useUpdateSessionExercise).toBe('function')
    })

    it('exports useReorderExercises as a function', async () => {
      const mod = await import('@/hooks/use-session-exercises')
      expect(typeof mod.useReorderExercises).toBe('function')
    })

    it('exports useDeleteSessionExercise as a function', async () => {
      const mod = await import('@/hooks/use-session-exercises')
      expect(typeof mod.useDeleteSessionExercise).toBe('function')
    })

    it('exports SessionExerciseWithDetails type (module has the interface)', async () => {
      // Just verify the module loads without errors
      const mod = await import('@/hooks/use-session-exercises')
      expect(mod).toBeDefined()
    })
  })
})
