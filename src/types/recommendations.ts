import type { ScoreCategory } from './scoring'

export type Priority = 'critical' | 'high' | 'medium' | 'low'

export interface Recommendation {
  readonly id: string
  readonly rule: string
  readonly title: string
  readonly description: string
  readonly category: ScoreCategory
  readonly priority: Priority
  readonly estimatedScoreGain: number
  readonly evidence: string
  readonly actionItems: readonly string[]
}

export interface RecommendationResult {
  readonly total: number
  readonly recommendations: readonly Recommendation[]
}
