import type { Finding } from './analysis'
import type { Recommendation } from './recommendations'

export type ScoreBand = 'excellent' | 'good' | 'fair' | 'poor'

export interface ScoreView {
  key: string
  label: string
  score: number
  band: ScoreBand
  weight?: number
}

export interface StatItem {
  label: string
  value: string
}

export interface StatGroup {
  title: string
  items: StatItem[]
}

export interface DashboardModel {
  overall: ScoreView
  categories: ScoreView[]
  statGroups: StatGroup[]
  findings: Finding[]
  securityFindings: Finding[]
  recommendations: Recommendation[]
}
