import type { MetricResult } from '../types/metrics'
import type { Deduction } from '../types/scoring'
import type { ScoringConfig } from './config'

export function repositoryDeductions(metrics: MetricResult, config: ScoringConfig): Deduction[] {
  const { repository } = config
  const deductions: Deduction[] = []
  if (metrics.file.totalLines > repository.maxFileLines) {
    deductions.push({
      id: 'repo-large-file',
      category: 'repository',
      description: `File exceeds ${repository.maxFileLines} lines`,
      penalty: repository.largeFilePenalty,
    })
  }
  if (metrics.repository.functions > repository.maxFunctions) {
    deductions.push({
      id: 'repo-many-functions',
      category: 'repository',
      description: `More than ${repository.maxFunctions} functions`,
      penalty: repository.manyFunctionsPenalty,
    })
  }
  return deductions
}
