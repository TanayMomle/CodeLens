import type { Deduction } from '../types/scoring'
import type { Priority, Recommendation } from '../types/recommendations'

export type RecommendationDraft = Omit<Recommendation, 'id'>

export interface RecommendationContent {
  readonly title: string
  readonly description: string
  readonly actionItems: readonly string[]
}

const PRIORITY_THRESHOLDS = { critical: 60, high: 40, medium: 20 } as const

export function buildRecommendation(
  deduction: Deduction,
  content: RecommendationContent,
  evidence: string,
): RecommendationDraft {
  return {
    rule: deduction.id,
    title: content.title,
    description: content.description,
    category: deduction.category,
    priority: priorityFor(deduction.penalty),
    estimatedScoreGain: deduction.penalty,
    evidence,
    actionItems: content.actionItems,
  }
}

export function priorityFor(penalty: number): Priority {
  if (penalty >= PRIORITY_THRESHOLDS.critical) return 'critical'
  if (penalty >= PRIORITY_THRESHOLDS.high) return 'high'
  if (penalty >= PRIORITY_THRESHOLDS.medium) return 'medium'
  return 'low'
}
