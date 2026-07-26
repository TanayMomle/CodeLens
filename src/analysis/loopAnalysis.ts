import type { ControlFlowKind, IRFile } from '../types/ir'
import type { LoopSummary } from '../types/analysis'

export function loopAnalysis(ir: IRFile): LoopSummary {
  const control = (kind: ControlFlowKind): number =>
    ir.controlFlow.filter((point) => point.kind === kind).length

  const forCount = control('for')
  const forIn = control('for-in')
  const forOf = control('for-of')
  const whileCount = control('while')
  const doWhile = control('do-while')

  return {
    for: forCount,
    forIn,
    forOf,
    while: whileCount,
    doWhile,
    total: forCount + forIn + forOf + whileCount + doWhile,
  }
}
