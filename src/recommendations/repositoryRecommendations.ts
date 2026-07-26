import type { Deduction } from '../types/scoring'
import {
  buildRecommendation,
  type RecommendationContent,
  type RecommendationDraft,
} from './buildRecommendation'

const CONTENT = new Map<string, RecommendationContent>([
  [
    'repo-large-file',
    {
      title: 'Split this file into smaller modules',
      description: 'The file is large enough to hurt readability and navigation.',
      actionItems: [
        'Group related declarations into separate modules.',
        'Extract independent helpers into their own files.',
      ],
    },
  ],
  [
    'repo-many-functions',
    {
      title: 'Reduce the number of top-level functions',
      description: 'A high function count in one file suggests it has too many responsibilities.',
      actionItems: [
        'Move cohesive functions into dedicated modules.',
        'Combine or remove functions that are no longer needed.',
      ],
    },
  ],
])

export function repositoryRecommendations(deductions: readonly Deduction[]): RecommendationDraft[] {
  return deductions.flatMap((deduction) => {
    const content = CONTENT.get(deduction.id)
    return content ? [buildRecommendation(deduction, content, deduction.description)] : []
  })
}
