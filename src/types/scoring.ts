export type ScoreCategory =
  | 'repository'
  | 'complexity'
  | 'quality'
  | 'maintainability'
  | 'security'

export interface Deduction {
  readonly id: string
  readonly category: ScoreCategory
  readonly description: string
  readonly penalty: number
}

export interface CategoryScore {
  readonly category: ScoreCategory
  readonly score: number
  readonly weight: number
  readonly deductions: readonly Deduction[]
}

export interface PortfolioScore {
  readonly overallScore: number
  readonly categories: readonly CategoryScore[]
  readonly deductions: readonly Deduction[]
}
