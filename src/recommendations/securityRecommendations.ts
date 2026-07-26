import type { AnalysisResult } from '../types/analysis'
import type { Deduction } from '../types/scoring'
import {
  buildRecommendation,
  type RecommendationContent,
  type RecommendationDraft,
} from './buildRecommendation'

const CONTENT = new Map<string, RecommendationContent>([
  [
    'security-high',
    {
      title: 'Remove high-risk dynamic code execution',
      description: 'High-severity patterns can enable code injection.',
      actionItems: [
        'Replace eval and the Function constructor with safe alternatives.',
        'Avoid executing dynamically constructed code.',
      ],
    },
  ],
  [
    'security-medium',
    {
      title: 'Address medium-risk DOM security patterns',
      description: 'These patterns can introduce XSS or disrupt parsing.',
      actionItems: [
        'Use safe DOM APIs instead of raw HTML assignment.',
        'Sanitize any untrusted input before it reaches the DOM.',
      ],
    },
  ],
])

export function securityRecommendations(
  deductions: readonly Deduction[],
  analysis: AnalysisResult,
): RecommendationDraft[] {
  const rules = distinct(analysis.security.findings.map((finding) => finding.rule))
  return deductions.flatMap((deduction) => {
    const content = CONTENT.get(deduction.id)
    if (!content) return []
    const evidence =
      rules.length > 0 ? `${deduction.description} (${rules.join(', ')})` : deduction.description
    return [buildRecommendation(deduction, content, evidence)]
  })
}

function distinct(values: readonly string[]): string[] {
  return [...new Set(values)]
}
