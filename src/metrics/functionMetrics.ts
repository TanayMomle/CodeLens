import type { IRFile, Location } from '../types/ir'
import type { FunctionMetrics } from '../types/metrics'

function lineSpan(loc: Location): number {
  return loc.end.line - loc.start.line + 1
}

export function functionMetrics(ir: IRFile): FunctionMetrics {
  const lengths = ir.functions.map((fn) => lineSpan(fn.loc))
  const total = lengths.length
  if (total === 0) {
    return { total: 0, averageLength: 0, maximumLength: 0 }
  }
  const sum = lengths.reduce((accumulator, length) => accumulator + length, 0)
  return {
    total,
    averageLength: Math.round((sum / total) * 100) / 100,
    maximumLength: Math.max(...lengths),
  }
}
