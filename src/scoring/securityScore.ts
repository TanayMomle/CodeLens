import type { AnalysisResult } from '../types/analysis'
import type { Deduction } from '../types/scoring'
import type { ScoringConfig } from './config'

export function securityDeductions(analysis: AnalysisResult, config: ScoringConfig): Deduction[] {
  const { security } = config
  const findings = analysis.security.findings
  const high = findings.filter((finding) => finding.severity === 'high').length
  const medium = findings.filter((finding) => finding.severity === 'medium').length
  const deductions: Deduction[] = []
  if (high > 0) {
    deductions.push({
      id: 'security-high',
      category: 'security',
      description: `${high} high-severity security finding(s)`,
      penalty: high * security.perHighPenalty,
    })
  }
  if (medium > 0) {
    deductions.push({
      id: 'security-medium',
      category: 'security',
      description: `${medium} medium-severity security finding(s)`,
      penalty: medium * security.perMediumPenalty,
    })
  }
  return deductions
}
