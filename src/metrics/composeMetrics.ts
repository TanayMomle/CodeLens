import type { IRFile } from '../types/ir'
import type { MetricResult } from '../types/metrics'
import { deepFreeze } from '../utils/deepFreeze'
import { aggregateMetrics } from './aggregateMetrics'
import { classMetrics } from './classMetrics'
import { countImports } from './importMetrics'
import { countVariables } from './variableMetrics'
import { fileMetrics } from './fileMetrics'
import { functionMetrics } from './functionMetrics'
import { maxNestingDepth } from './nestingMetrics'

export function composeMetrics(ir: IRFile): MetricResult {
  const result: MetricResult = {
    repository: aggregateMetrics(ir),
    functions: functionMetrics(ir),
    classes: classMetrics(ir),
    imports: { count: countImports(ir) },
    exports: { count: ir.exports.length },
    variables: { count: countVariables(ir) },
    nesting: { maximumDepth: maxNestingDepth(ir) },
    file: fileMetrics(ir),
  }
  return deepFreeze(result)
}
