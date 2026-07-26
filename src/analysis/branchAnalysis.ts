import type { ControlFlowKind, IRFile } from '../types/ir'
import type { BranchSummary } from '../types/analysis'

export function branchAnalysis(ir: IRFile): BranchSummary {
  const control = (kind: ControlFlowKind): number =>
    ir.controlFlow.filter((point) => point.kind === kind).length

  const ifCount = control('if')
  const elseIf = control('else-if')
  const switchCase = control('switch-case')

  return { if: ifCount, elseIf, switchCase, total: ifCount + elseIf + switchCase }
}
