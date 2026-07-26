import type { ScoreBand } from '../types/dashboard'

export function scoreBand(score: number): ScoreBand {
  if (score >= 90) return 'excellent'
  if (score >= 75) return 'good'
  if (score >= 50) return 'fair'
  return 'poor'
}

export function capitalize(value: string): string {
  return value.length === 0 ? value : value[0].toUpperCase() + value.slice(1)
}

export function percent(ratio: number): string {
  return `${Math.round(ratio * 100)}%`
}
