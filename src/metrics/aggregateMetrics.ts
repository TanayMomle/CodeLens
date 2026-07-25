import type { IRFile } from '../types/ir'
import type { RepositoryMetrics } from '../types/metrics'

export function aggregateMetrics(ir: IRFile): RepositoryMetrics {
  const methods = ir.classes.reduce((total, cls) => total + cls.methods.length, 0)
  return {
    functions: ir.functions.length,
    classes: ir.classes.length,
    methods,
    imports: ir.imports.length,
    exports: ir.exports.length,
    variables: ir.variables.length,
  }
}
