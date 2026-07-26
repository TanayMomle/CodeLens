import type { Deduction } from '../types/scoring'
import {
  buildRecommendation,
  type RecommendationContent,
  type RecommendationDraft,
} from './buildRecommendation'

const CONTENT = new Map<string, RecommendationContent>([
  [
    'complexity-high',
    {
      title: 'Lower overall complexity',
      description: 'Many decision points make the code harder to test and reason about.',
      actionItems: [
        'Extract complex branches into named helper functions.',
        'Replace nested conditionals with early returns.',
      ],
    },
  ],
  [
    'complexity-deep-nesting',
    {
      title: 'Flatten deeply nested code',
      description: 'Deep nesting reduces readability and increases cognitive load.',
      actionItems: [
        'Use guard clauses and early returns.',
        'Extract inner blocks into separate functions.',
      ],
    },
  ],
])

export function complexityRecommendations(deductions: readonly Deduction[]): RecommendationDraft[] {
  return deductions.flatMap((deduction) => {
    const content = CONTENT.get(deduction.id)
    return content ? [buildRecommendation(deduction, content, deduction.description)] : []
  })
}
