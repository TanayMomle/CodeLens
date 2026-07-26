import type { MetricResult } from '../types/metrics'
import type { Deduction } from '../types/scoring'
import type { ScoringConfig } from './config'

export function maintainabilityDeductions(
  metrics: MetricResult,
  config: ScoringConfig,
): Deduction[] {
  const { maintainability } = config
  const deductions: Deduction[] = []
  if (metrics.functions.maximumLength > maintainability.maxFunctionLength) {
    deductions.push({
      id: 'maintainability-long-function',
      category: 'maintainability',
      description: `Function longer than ${maintainability.maxFunctionLength} lines`,
      penalty: maintainability.longFunctionPenalty,
    })
  }
  if (metrics.classes.maximumMethods > maintainability.maxClassMethods) {
    deductions.push({
      id: 'maintainability-large-class',
      category: 'maintainability',
      description: `Class with more than ${maintainability.maxClassMethods} methods`,
      penalty: maintainability.largeClassPenalty,
    })
  }
  return deductions
}
