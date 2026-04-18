import type { PreferredUnit } from '@/types/database'

const KG_TO_LBS = 2.20462

export function kgToLbs(kg: number): number {
  return Math.round(kg * KG_TO_LBS * 10) / 10
}

export function lbsToKg(lbs: number): number {
  return Math.round((lbs / KG_TO_LBS) * 10) / 10
}

export function toDisplayWeight(weightKg: number | null, unit: PreferredUnit): number | null {
  if (weightKg == null) return null
  return unit === 'lbs' ? kgToLbs(weightKg) : weightKg
}

export function toStorageWeight(weight: number | null, unit: PreferredUnit): number | null {
  if (weight == null) return null
  return unit === 'lbs' ? lbsToKg(weight) : weight
}

export function weightStep(unit: PreferredUnit): number {
  return unit === 'lbs' ? 5 : 2.5
}
