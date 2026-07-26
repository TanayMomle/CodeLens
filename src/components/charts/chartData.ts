import type { Severity } from '../../types/analysis'
import type { DashboardModel } from '../../types/dashboard'
import type { Priority } from '../../types/recommendations'
import { capitalize } from '../../utils/format'

export interface ChartDatum {
  label: string
  value: number
  key: string
}

const SEVERITIES: Severity[] = ['high', 'medium', 'low']
const PRIORITIES: Priority[] = ['critical', 'high', 'medium', 'low']

export function categoryData(model: DashboardModel): ChartDatum[] {
  return model.categories.map((category) => ({
    label: category.label,
    value: category.score,
    key: category.key,
  }))
}

export function severityData(model: DashboardModel): ChartDatum[] {
  const findings = [...model.findings, ...model.securityFindings]
  return SEVERITIES.map((severity) => ({
    label: capitalize(severity),
    value: findings.filter((finding) => finding.severity === severity).length,
    key: severity,
  }))
}

export function priorityData(model: DashboardModel): ChartDatum[] {
  return PRIORITIES.map((priority) => ({
    label: capitalize(priority),
    value: model.recommendations.filter((recommendation) => recommendation.priority === priority).length,
    key: priority,
  }))
}

export function topRecommendationData(model: DashboardModel, limit = 5): ChartDatum[] {
  return [...model.recommendations]
    .sort((a, b) => b.estimatedScoreGain - a.estimatedScoreGain)
    .slice(0, limit)
    .map((recommendation) => ({
      label: recommendation.title,
      value: recommendation.estimatedScoreGain,
      key: recommendation.id,
    }))
}
