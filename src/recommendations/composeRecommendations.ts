import type { AnalysisResult } from '../types/analysis'
import type { Priority, Recommendation, RecommendationResult } from '../types/recommendations'
import type { Deduction, PortfolioScore, ScoreCategory } from '../types/scoring'
import { deepFreeze } from '../utils/deepFreeze'
import type { RecommendationDraft } from './buildRecommendation'
import { complexityRecommendations } from './complexityRecommendations'
import { maintainabilityRecommendations } from './maintainabilityRecommendations'
import { qualityRecommendations } from './qualityRecommendations'
import { repositoryRecommendations } from './repositoryRecommendations'
import { securityRecommendations } from './securityRecommendations'

const PRIORITY_RANK: Record<Priority, number> = { critical: 0, high: 1, medium: 2, low: 3 }

export function composeRecommendations(
  score: PortfolioScore,
  analysis: AnalysisResult,
): RecommendationResult {
  const forCategory = (category: ScoreCategory): Deduction[] =>
    score.deductions.filter((deduction) => deduction.category === category)

  const drafts: RecommendationDraft[] = [
    ...repositoryRecommendations(forCategory('repository')),
    ...complexityRecommendations(forCategory('complexity')),
    ...qualityRecommendations(forCategory('quality')),
    ...maintainabilityRecommendations(forCategory('maintainability')),
    ...securityRecommendations(forCategory('security'), analysis),
  ]

  const recommendations: Recommendation[] = [...drafts]
    .sort(compareDrafts)
    .map((draft, index) => ({
      id: `recommendation-${String(index + 1).padStart(4, '0')}`,
      ...draft,
    }))

  return deepFreeze({ total: recommendations.length, recommendations })
}

function compareDrafts(a: RecommendationDraft, b: RecommendationDraft): number {
  return (
    PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
    b.estimatedScoreGain - a.estimatedScoreGain ||
    a.category.localeCompare(b.category) ||
    a.rule.localeCompare(b.rule)
  )
}
