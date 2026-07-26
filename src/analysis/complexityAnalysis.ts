import type { ControlFlowKind, IRFile, LogicalOperator } from '../types/ir'
import type { ComplexitySummary } from '../types/analysis'

export function complexityAnalysis(ir: IRFile): ComplexitySummary {
  const control = (kind: ControlFlowKind): number =>
    ir.controlFlow.filter((point) => point.kind === kind).length
  const logical = (operator: LogicalOperator): number =>
    ir.logicalOperators.filter((point) => point.operator === operator).length

  const ifCount = control('if')
  const elseIf = control('else-if')
  const switchCase = control('switch-case')
  const forCount = control('for') + control('for-in') + control('for-of')
  const whileCount = control('while')
  const doWhile = control('do-while')
  const catchCount = control('catch')
  const logicalAnd = logical('and')
  const logicalOr = logical('or')
  const nullish = logical('nullish')

  return {
    if: ifCount,
    elseIf,
    switchCase,
    for: forCount,
    while: whileCount,
    doWhile,
    catch: catchCount,
    logicalAnd,
    logicalOr,
    nullish,
    total:
      ifCount +
      elseIf +
      switchCase +
      forCount +
      whileCount +
      doWhile +
      catchCount +
      logicalAnd +
      logicalOr +
      nullish,
  }
}
