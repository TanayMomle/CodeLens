import type { IRFile } from '../types/ir'
import type { ConsoleSummary, Finding } from '../types/analysis'

const CONSOLE_METHODS = ['log', 'warn', 'info', 'error'] as const
type ConsoleMethod = (typeof CONSOLE_METHODS)[number]

export function consoleAnalysis(ir: IRFile): ConsoleSummary {
  const findings: Finding[] = []
  const counts: Record<ConsoleMethod, number> = { log: 0, warn: 0, info: 0, error: 0 }

  for (const call of ir.calls) {
    const method = consoleMethod(call.callee)
    if (method === null) continue
    counts[method] += 1
    findings.push({
      id: `console-${String(findings.length + 1).padStart(4, '0')}`,
      category: 'console',
      rule: `console.${method}`,
      severity: 'low',
      location: call.loc,
      evidence: `console.${method} call left in source`,
    })
  }

  return {
    total: findings.length,
    log: counts.log,
    warn: counts.warn,
    info: counts.info,
    error: counts.error,
    findings,
  }
}

function consoleMethod(callee: string | null): ConsoleMethod | null {
  if (callee === null) return null
  for (const method of CONSOLE_METHODS) {
    if (callee === `console.${method}`) return method
  }
  return null
}
