import type { AnalysisResult } from '../types/analysis'
import type { MetricResult } from '../types/metrics'
import type { CategoryScore, Deduction, PortfolioScore, ScoreCategory } from '../types/scoring'
import { SCORING_CONFIG, type ScoringConfig } from './config'
import { complexityDeductions } from './complexityScore'
import { maintainabilityDeductions } from './maintainabilityScore'
import { qualityDeductions } from './qualityScore'
import { repositoryDeductions } from './repositoryScore'
import { securityDeductions } from './securityScore'

export function composeScore(metrics: MetricResult, analysis: AnalysisResult): PortfolioScore {
  const config = SCORING_CONFIG
  const categories: CategoryScore[] = [
    toCategory('repository', repositoryDeductions(metrics, config), config),
    toCategory('complexity', complexityDeductions(metrics, analysis, config), config),
    toCategory('quality', qualityDeductions(analysis, config), config),
    toCategory('maintainability', maintainabilityDeductions(metrics, config), config),
    toCategory('security', securityDeductions(analysis, config), config),
  ]
  const overallScore = Math.round(
    categories.reduce((total, category) => total + category.score * category.weight, 0) / 100,
  )
  const deductions = categories.flatMap((category) => category.deductions)
  return deepFreeze({ overallScore, categories, deductions })
}

function toCategory(
  category: ScoreCategory,
  deductions: Deduction[],
  config: ScoringConfig,
): CategoryScore {
  const penalty = deductions.reduce((total, deduction) => total + deduction.penalty, 0)
  return {
    category,
    score: clamp(100 - penalty),
    weight: config.weights[category],
    deductions,
  }
}

function clamp(value: number): number {
  return Math.max(0, Math.min(100, value))
}

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      deepFreeze((value as Record<string, unknown>)[key])
    }
    Object.freeze(value)
  }
  return value
}
