import type { Finding } from '../types/analysis'
import type { DashboardModel } from '../types/dashboard'
import type { ExportFile } from '../types/export'

export function csvExport(model: DashboardModel): ExportFile {
  const lines: string[] = []

  lines.push('Section,Name,Score,Weight')
  lines.push(row(['Overall', model.overall.label, model.overall.score, '']))
  for (const category of model.categories) {
    lines.push(row(['Category', category.label, category.score, category.weight ?? '']))
  }

  lines.push('')
  lines.push('Group,Metric,Value')
  for (const group of model.statGroups) {
    for (const item of group.items) {
      lines.push(row([group.title, item.label, item.value]))
    }
  }

  lines.push('')
  lines.push('Kind,Rule,Severity,Line,Evidence')
  for (const finding of model.findings) lines.push(findingRow('Finding', finding))
  for (const finding of model.securityFindings) lines.push(findingRow('Security', finding))

  lines.push('')
  lines.push('Priority,Category,Title,Score Gain,Rule')
  for (const recommendation of model.recommendations) {
    lines.push(
      row([
        recommendation.priority,
        recommendation.category,
        recommendation.title,
        recommendation.estimatedScoreGain,
        recommendation.rule,
      ]),
    )
  }

  return {
    filename: 'codelens-report.csv',
    mimeType: 'text/csv;charset=utf-8',
    content: lines.join('\n'),
  }
}

function findingRow(kind: string, finding: Finding): string {
  return row([kind, finding.rule, finding.severity, finding.location.start.line, finding.evidence])
}

function row(cells: (string | number)[]): string {
  return cells.map(cell).join(',')
}

function cell(value: string | number): string {
  // Neutralize spreadsheet formula injection for text cells (e.g. evidence copied from source code).
  const text = typeof value === 'string' && /^[=+\-@\t\r]/.test(value) ? `'${value}` : String(value)
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}
