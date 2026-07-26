import type { Location } from './ir'

export type Severity = 'low' | 'medium' | 'high'
export type FindingCategory = 'todo' | 'console' | 'security'

export interface Finding {
  readonly id: string
  readonly category: FindingCategory
  readonly rule: string
  readonly severity: Severity
  readonly location: Location
  readonly evidence: string
}

export interface ComplexitySummary {
  readonly if: number
  readonly elseIf: number
  readonly switchCase: number
  readonly for: number
  readonly while: number
  readonly doWhile: number
  readonly catch: number
  readonly logicalAnd: number
  readonly logicalOr: number
  readonly nullish: number
  readonly total: number
}

export interface BranchSummary {
  readonly if: number
  readonly elseIf: number
  readonly switchCase: number
  readonly total: number
}

export interface LoopSummary {
  readonly for: number
  readonly forIn: number
  readonly forOf: number
  readonly while: number
  readonly doWhile: number
  readonly total: number
}

export interface CommentSummary {
  readonly total: number
  readonly documentation: number
  readonly ratio: number
}

export interface TodoSummary {
  readonly total: number
  readonly todo: number
  readonly fixme: number
  readonly hack: number
  readonly findings: readonly Finding[]
}

export interface ConsoleSummary {
  readonly total: number
  readonly log: number
  readonly warn: number
  readonly info: number
  readonly error: number
  readonly findings: readonly Finding[]
}

export interface SecuritySummary {
  readonly total: number
  readonly findings: readonly Finding[]
}

export interface AnalysisResult {
  readonly complexity: ComplexitySummary
  readonly branches: BranchSummary
  readonly loops: LoopSummary
  readonly comments: CommentSummary
  readonly todos: TodoSummary
  readonly console: ConsoleSummary
  readonly security: SecuritySummary
}
