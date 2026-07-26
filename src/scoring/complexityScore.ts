import type { AnalysisResult } from '../types/analysis'
import type { MetricResult } from '../types/metrics'
import type { Deduction } from '../types/scoring'
import type { ScoringConfig } from './config'

export function complexityDeductions(
  metrics: MetricResult,
  analysis: AnalysisResult,
  config: ScoringConfig,
): Deduction[] {
  const { complexity } = config
  const deductions: Deduction[] = []
  if (analysis.complexity.total > complexity.maxTotal) {
    deductions.push({
      id: 'complexity-high',
      category: 'complexity',
      description: `Complexity total exceeds ${complexity.maxTotal}`,
      penalty: complexity.highTotalPenalty,
    })
  }
  if (metrics.nesting.maximumDepth > complexity.maxNesting) {
    deductions.push({
      id: 'complexity-deep-nesting',
      category: 'complexity',
      description: `Nesting depth exceeds ${complexity.maxNesting}`,
      penalty: complexity.deepNestingPenalty,
    })
  }
  return deductions
}
