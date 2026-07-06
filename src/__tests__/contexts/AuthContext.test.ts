import { describe, it, expect, vi, afterEach } from 'vitest'
import { purgeApiCache } from '@/contexts/AuthContext'

describe('purgeApiCache', () => {
  const originalCaches = globalThis.caches

  afterEach(() => {
    Object.defineProperty(globalThis, 'caches', {
      value: originalCaches,
      writable: true,
      configurable: true,
    })
  })

  it('deletes the supabase-api-get cache', async () => {
    const deleteMock = vi.fn().mockResolvedValue(true)
    Object.defineProperty(globalThis, 'caches', {
      value: { delete: deleteMock },
      writable: true,
      configurable: true,
    })

    await purgeApiCache()

    expect(deleteMock).toHaveBeenCalledWith('supabase-api-get')
  })

  it('does not throw when caches is undefined', async () => {
    Object.defineProperty(globalThis, 'caches', {
      value: undefined,
      writable: true,
      configurable: true,
    })

    await expect(purgeApiCache()).resolves.toBeUndefined()
  })

  it('does not throw when caches.delete rejects', async () => {
    const deleteMock = vi.fn().mockRejectedValue(new Error('quota exceeded'))
    Object.defineProperty(globalThis, 'caches', {
      value: { delete: deleteMock },
      writable: true,
      configurable: true,
    })

    await expect(purgeApiCache()).resolves.toBeUndefined()
    expect(deleteMock).toHaveBeenCalledWith('supabase-api-get')
  })
})
