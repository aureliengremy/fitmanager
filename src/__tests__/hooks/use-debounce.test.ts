import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { useDebounce } from '@/hooks/use-debounce'

describe('useDebounce', () => {
  it('returns initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('hello', 300))
    expect(result.current).toBe('hello')
  })

  it('does not update value before delay', () => {
    vi.useFakeTimers()
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'hello', delay: 300 } },
    )

    rerender({ value: 'world', delay: 300 })
    vi.advanceTimersByTime(200)
    expect(result.current).toBe('hello')

    vi.useRealTimers()
  })

  it('updates value after delay', () => {
    vi.useFakeTimers()
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'hello', delay: 300 } },
    )

    rerender({ value: 'world', delay: 300 })
    act(() => vi.advanceTimersByTime(300))
    expect(result.current).toBe('world')

    vi.useRealTimers()
  })

  it('resets timer on rapid changes', () => {
    vi.useFakeTimers()
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'a', delay: 300 } },
    )

    rerender({ value: 'b', delay: 300 })
    vi.advanceTimersByTime(100)
    rerender({ value: 'c', delay: 300 })
    vi.advanceTimersByTime(100)
    rerender({ value: 'd', delay: 300 })
    act(() => vi.advanceTimersByTime(300))

    expect(result.current).toBe('d')

    vi.useRealTimers()
  })
})
