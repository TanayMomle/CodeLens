import type { IRFile } from '../types/ir'
import type { MetricResult } from '../types/metrics'
import type { AnalysisResult } from '../types/analysis'
import { deepFreeze } from '../utils/deepFreeze'
import { branchAnalysis } from './branchAnalysis'
import { commentAnalysis } from './commentAnalysis'
import { complexityAnalysis } from './complexityAnalysis'
import { consoleAnalysis } from './consoleAnalysis'
import { loopAnalysis } from './loopAnalysis'
import { securityAnalysis } from './securityAnalysis'
import { todoAnalysis } from './todoAnalysis'

export function composeAnalysis(ir: IRFile, metrics: MetricResult): AnalysisResult {
  const result: AnalysisResult = {
    complexity: complexityAnalysis(ir),
    branches: branchAnalysis(ir),
    loops: loopAnalysis(ir),
    comments: commentAnalysis(ir, metrics),
    todos: todoAnalysis(ir),
    console: consoleAnalysis(ir),
    security: securityAnalysis(ir),
  }
  return deepFreeze(result)
}
