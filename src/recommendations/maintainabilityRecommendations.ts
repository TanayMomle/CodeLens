import type { Deduction } from '../types/scoring'
import {
  buildRecommendation,
  type RecommendationContent,
  type RecommendationDraft,
} from './buildRecommendation'

const CONTENT = new Map<string, RecommendationContent>([
  [
    'maintainability-long-function',
    {
      title: 'Shorten long functions',
      description: 'Long functions are harder to understand, test, and reuse.',
      actionItems: [
        'Extract cohesive blocks into smaller functions.',
        'Separate side effects from computation.',
      ],
    },
  ],
  [
    'maintainability-large-class',
    {
      title: 'Break up large classes',
      description: 'A class with many methods likely has multiple responsibilities.',
      actionItems: [
        'Split responsibilities into focused classes.',
        'Move unrelated methods to more appropriate locations.',
      ],
    },
  ],
])

export function maintainabilityRecommendations(
  deductions: readonly Deduction[],
): RecommendationDraft[] {
  return deductions.flatMap((deduction) => {
    const content = CONTENT.get(deduction.id)
    return content ? [buildRecommendation(deduction, content, deduction.description)] : []
  })
}
