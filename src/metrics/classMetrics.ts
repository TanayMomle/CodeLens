import type { IRFile } from '../types/ir'
import type { ClassMetrics } from '../types/metrics'

export function classMetrics(ir: IRFile): ClassMetrics {
  const methodCounts = ir.classes.map((cls) => cls.methods.length)
  const total = methodCounts.length
  if (total === 0) {
    return { total: 0, averageMethods: 0, maximumMethods: 0 }
  }
  const sum = methodCounts.reduce((accumulator, count) => accumulator + count, 0)
  return {
    total,
    averageMethods: Math.round((sum / total) * 100) / 100,
    maximumMethods: Math.max(...methodCounts),
  }
}
