import type { IRFile } from '../types/ir'
import type { FileMetrics } from '../types/metrics'

export function fileMetrics(ir: IRFile): FileMetrics {
  return {
    totalLines: ir.totalLines,
    executableLines: ir.executableLines,
  }
}
