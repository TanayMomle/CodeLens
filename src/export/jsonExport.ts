import type { Finding } from '../types/analysis'
import type { DashboardModel } from '../types/dashboard'
import type { ExportFile } from '../types/export'

export function jsonExport(model: DashboardModel): ExportFile {
  return {
    filename: 'codelens-report.json',
    mimeType: 'application/json;charset=utf-8',
    content: JSON.stringify(toReport(model), null, 2),
  }
}

function toReport(model: DashboardModel) {
  return {
    overall: { score: model.overall.score, band: model.overall.band },
    categories: model.categories.map((category) => ({
      key: category.key,
      label: category.label,
      score: category.score,
      band: category.band,
      weight: category.weight ?? null,
    })),
    metrics: model.statGroups.map((group) => ({
      title: group.title,
      items: group.items.map((item) => ({ label: item.label, value: item.value })),
    })),
    findings: model.findings.map(toFinding),
    securityFindings: model.securityFindings.map(toFinding),
    recommendations: model.recommendations.map((recommendation) => ({
      id: recommendation.id,
      rule: recommendation.rule,
      title: recommendation.title,
      category: recommendation.category,
      priority: recommendation.priority,
      estimatedScoreGain: recommendation.estimatedScoreGain,
      evidence: recommendation.evidence,
      actionItems: [...recommendation.actionItems],
    })),
  }
}

function toFinding(finding: Finding) {
  return {
    id: finding.id,
    category: finding.category,
    rule: finding.rule,
    severity: finding.severity,
    line: finding.location.start.line,
    evidence: finding.evidence,
  }
}
