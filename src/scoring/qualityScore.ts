import type { AnalysisResult } from '../types/analysis'
import type { Deduction } from '../types/scoring'
import type { ScoringConfig } from './config'

export function qualityDeductions(analysis: AnalysisResult, config: ScoringConfig): Deduction[] {
  const { quality } = config
  const deductions: Deduction[] = []
  if (analysis.comments.ratio < quality.minCommentRatio) {
    deductions.push({
      id: 'quality-low-comments',
      category: 'quality',
      description: `Comment ratio below ${quality.minCommentRatio}`,
      penalty: quality.lowCommentPenalty,
    })
  }
  if (analysis.todos.total > quality.maxTodos) {
    deductions.push({
      id: 'quality-todos',
      category: 'quality',
      description: `More than ${quality.maxTodos} TODO/FIXME/HACK markers`,
      penalty: quality.todosPenalty,
    })
  }
  if (analysis.console.total > quality.maxConsole) {
    deductions.push({
      id: 'quality-console',
      category: 'quality',
      description: `More than ${quality.maxConsole} console statements`,
      penalty: quality.consolePenalty,
    })
  }
  return deductions
}
