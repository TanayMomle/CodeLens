import type { ScoreCategory } from '../types/scoring'

export interface ScoringConfig {
  readonly weights: Readonly<Record<ScoreCategory, number>>
  readonly repository: {
    readonly maxFileLines: number
    readonly largeFilePenalty: number
    readonly maxFunctions: number
    readonly manyFunctionsPenalty: number
  }
  readonly complexity: {
    readonly maxTotal: number
    readonly highTotalPenalty: number
    readonly maxNesting: number
    readonly deepNestingPenalty: number
  }
  readonly quality: {
    readonly minCommentRatio: number
    readonly lowCommentPenalty: number
    readonly maxTodos: number
    readonly todosPenalty: number
    readonly maxConsole: number
    readonly consolePenalty: number
  }
  readonly maintainability: {
    readonly maxFunctionLength: number
    readonly longFunctionPenalty: number
    readonly maxClassMethods: number
    readonly largeClassPenalty: number
  }
  readonly security: {
    readonly perHighPenalty: number
    readonly perMediumPenalty: number
  }
}

export const SCORING_CONFIG: ScoringConfig = {
  weights: { repository: 15, complexity: 25, quality: 20, maintainability: 25, security: 15 },
  repository: { maxFileLines: 400, largeFilePenalty: 60, maxFunctions: 30, manyFunctionsPenalty: 40 },
  complexity: { maxTotal: 20, highTotalPenalty: 55, maxNesting: 3, deepNestingPenalty: 45 },
  quality: {
    minCommentRatio: 0.1,
    lowCommentPenalty: 40,
    maxTodos: 5,
    todosPenalty: 30,
    maxConsole: 0,
    consolePenalty: 30,
  },
  maintainability: {
    maxFunctionLength: 50,
    longFunctionPenalty: 60,
    maxClassMethods: 20,
    largeClassPenalty: 40,
  },
  security: { perHighPenalty: 40, perMediumPenalty: 20 },
}
