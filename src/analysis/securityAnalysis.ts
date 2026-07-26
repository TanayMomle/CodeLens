import type { IRFile, Location } from '../types/ir'
import type { Finding, SecuritySummary, Severity } from '../types/analysis'

interface SecurityRule {
  readonly type: string
  readonly severity: Severity
  readonly evidence: string
}

const CALL_RULES = new Map<string, SecurityRule>([
  ['eval', { type: 'eval', severity: 'high', evidence: 'eval() executes arbitrary code and is a common injection vector.' }],
  ['Function', { type: 'Function', severity: 'high', evidence: 'The Function constructor executes strings as code.' }],
  ['document.write', { type: 'document.write', severity: 'medium', evidence: 'document.write() can enable script injection and disrupt parsing.' }],
])

const ASSIGNMENT_RULES = new Map<string, SecurityRule>([
  ['innerHTML', { type: 'innerHTML', severity: 'medium', evidence: 'Assigning to innerHTML can introduce XSS when the value is untrusted.' }],
  ['outerHTML', { type: 'outerHTML', severity: 'medium', evidence: 'Assigning to outerHTML can introduce XSS when the value is untrusted.' }],
])

export function securityAnalysis(ir: IRFile): SecuritySummary {
  const hits: { rule: SecurityRule; location: Location }[] = []

  for (const call of ir.calls) {
    const rule = call.callee === null ? undefined : CALL_RULES.get(call.callee)
    if (rule) hits.push({ rule, location: call.loc })
  }
  for (const assignment of ir.assignments) {
    const rule = ASSIGNMENT_RULES.get(assignment.property)
    if (rule) hits.push({ rule, location: assignment.loc })
  }

  hits.sort(
    (a, b) =>
      a.location.start.line - b.location.start.line ||
      a.location.start.column - b.location.start.column,
  )

  const findings: Finding[] = hits.map((hit, index) => ({
    id: `security-${String(index + 1).padStart(4, '0')}`,
    category: 'security',
    rule: hit.rule.type,
    severity: hit.rule.severity,
    location: hit.location,
    evidence: hit.rule.evidence,
  }))

  return { total: findings.length, findings }
}
