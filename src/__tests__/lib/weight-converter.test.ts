import { describe, it, expect } from 'vitest'
import { kgToLbs, lbsToKg, toDisplayWeight, toStorageWeight, weightStep } from '@/lib/weight-converter'

describe('kgToLbs', () => {
  it('converts 100kg to 220.5lbs', () => {
    expect(kgToLbs(100)).toBe(220.5)
  })
  it('converts 0kg to 0lbs', () => {
    expect(kgToLbs(0)).toBe(0)
  })
})

describe('lbsToKg', () => {
  it('converts 220lbs to ~99.8kg', () => {
    expect(lbsToKg(220)).toBe(99.8)
  })
  it('converts 0lbs to 0kg', () => {
    expect(lbsToKg(0)).toBe(0)
  })
})

describe('toDisplayWeight', () => {
  it('returns kg as-is when unit is kg', () => {
    expect(toDisplayWeight(50, 'kg')).toBe(50)
  })
  it('converts to lbs when unit is lbs', () => {
    expect(toDisplayWeight(50, 'lbs')).toBe(110.2)
  })
  it('returns null for null input', () => {
    expect(toDisplayWeight(null, 'kg')).toBeNull()
    expect(toDisplayWeight(null, 'lbs')).toBeNull()
  })
})

describe('toStorageWeight', () => {
  it('returns weight as-is when unit is kg', () => {
    expect(toStorageWeight(50, 'kg')).toBe(50)
  })
  it('converts lbs to kg for storage', () => {
    expect(toStorageWeight(110, 'lbs')).toBe(49.9)
  })
  it('returns null for null input', () => {
    expect(toStorageWeight(null, 'lbs')).toBeNull()
  })
})

describe('weightStep', () => {
  it('returns 2.5 for kg', () => {
    expect(weightStep('kg')).toBe(2.5)
  })
  it('returns 5 for lbs', () => {
    expect(weightStep('lbs')).toBe(5)
  })
})
