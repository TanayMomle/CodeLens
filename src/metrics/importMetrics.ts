import type { IRFile } from '../types/ir'

export function countImports(ir: IRFile): number {
  return ir.imports.length
}
