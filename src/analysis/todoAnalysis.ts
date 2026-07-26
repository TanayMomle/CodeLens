import type { IRFile } from '../types/ir'
import type { Finding, Severity, TodoSummary } from '../types/analysis'

const MARKERS: readonly { readonly rule: string; readonly severity: Severity }[] = [
  { rule: 'TODO', severity: 'low' },
  { rule: 'FIXME', severity: 'medium' },
  { rule: 'HACK', severity: 'medium' },
]

export function todoAnalysis(ir: IRFile): TodoSummary {
  const findings: Finding[] = []
  for (const comment of ir.comments) {
    for (const marker of MARKERS) {
      if (!containsMarker(comment.value, marker.rule)) continue
      findings.push({
        id: `todo-${pad(findings.length + 1)}`,
        category: 'todo',
        rule: marker.rule,
        severity: marker.severity,
        location: comment.loc,
        evidence: `${marker.rule} comment: ${comment.value.trim()}`,
      })
    }
  }
  return {
    total: findings.length,
    todo: countRule(findings, 'TODO'),
    fixme: countRule(findings, 'FIXME'),
    hack: countRule(findings, 'HACK'),
    findings,
  }
}

function containsMarker(value: string, marker: string): boolean {
  // Case-sensitive, whole-word match so "SHACKLE" does not match "HACK".
  return new RegExp(`\\b${marker}\\b`).test(value)
}

function countRule(findings: readonly Finding[], rule: string): number {
  return findings.filter((finding) => finding.rule === rule).length
}

function pad(value: number): string {
  return String(value).padStart(4, '0')
}
