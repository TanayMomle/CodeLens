import type { Deduction } from '../types/scoring'
import {
  buildRecommendation,
  type RecommendationContent,
  type RecommendationDraft,
} from './buildRecommendation'

const CONTENT = new Map<string, RecommendationContent>([
  [
    'quality-low-comments',
    {
      title: 'Add explanatory comments',
      description: 'Low comment coverage makes intent harder to follow.',
      actionItems: [
        'Document non-obvious logic and public APIs.',
        'Add doc comments to exported functions.',
      ],
    },
  ],
  [
    'quality-todos',
    {
      title: 'Resolve outstanding TODO/FIXME/HACK markers',
      description: 'Unresolved markers indicate incomplete or fragile code.',
      actionItems: [
        'Address or remove each marker.',
        'Convert long-lived markers into tracked issues.',
      ],
    },
  ],
  [
    'quality-console',
    {
      title: 'Remove console statements',
      description: 'Leftover console calls add noise and can leak information.',
      actionItems: [
        'Delete debugging console calls.',
        'Use a dedicated logger where logging is intended.',
      ],
    },
  ],
])

export function qualityRecommendations(deductions: readonly Deduction[]): RecommendationDraft[] {
  return deductions.flatMap((deduction) => {
    const content = CONTENT.get(deduction.id)
    return content ? [buildRecommendation(deduction, content, deduction.description)] : []
  })
}
