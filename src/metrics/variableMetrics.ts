import type { IRFile } from '../types/ir'

export function countVariables(ir: IRFile): number {
  return ir.variables.length
}
