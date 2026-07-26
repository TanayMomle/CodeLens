import type { Severity } from '../../types/analysis'
import type { ScoreBand } from '../../types/dashboard'
import type { Priority } from '../../types/recommendations'

export const BAND_COLOR: Record<ScoreBand, string> = {
  excellent: '#34d399',
  good: '#a3e635',
  fair: '#fbbf24',
  poor: '#f87171',
}

export const SEVERITY_COLOR: Record<Severity, string> = {
  high: '#f87171',
  medium: '#fbbf24',
  low: '#94a3b8',
}

export const PRIORITY_COLOR: Record<Priority, string> = {
  critical: '#f87171',
  high: '#fb923c',
  medium: '#fbbf24',
  low: '#94a3b8',
}

export const ACCENT = '#818cf8'

export const TOOLTIP_STYLE = {
  background: '#0f172a',
  border: '1px solid #334155',
  borderRadius: 8,
  color: '#e2e8f0',
} as const
