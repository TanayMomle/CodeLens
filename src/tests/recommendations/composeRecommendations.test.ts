import { describe, expect, it } from 'vitest'
import { composeRecommendations } from '../../recommendations/composeRecommendations'
import type { AnalysisResult, Finding } from '../../types/analysis'
import type { Deduction, PortfolioScore, ScoreCategory } from '../../types/scoring'

const ded = (id: string, category: ScoreCategory, penalty: number): Deduction => ({
  id,
  category,
  description: `deduction ${id}`,
  penalty,
})

const scoreWith = (deductions: Deduction[]): PortfolioScore => ({
  overallScore: 0,
  categories: [],
  deductions,
})

const baseAnalysis = (findings: Finding[] = []): AnalysisResult => ({
  complexity: {
    if: 0, elseIf: 0, switchCase: 0, for: 0, while: 0, doWhile: 0, catch: 0,
    logicalAnd: 0, logicalOr: 0, nullish: 0, total: 0,
  },
  branches: { if: 0, elseIf: 0, switchCase: 0, total: 0 },
  loops: { for: 0, forIn: 0, forOf: 0, while: 0, doWhile: 0, total: 0 },
  comments: { total: 0, documentation: 0, ratio: 0 },
  todos: { total: 0, todo: 0, fixme: 0, hack: 0, findings: [] },
  console: { total: 0, log: 0, warn: 0, info: 0, error: 0, findings: [] },
  security: { total: findings.length, findings },
})

const ALL_DEDUCTIONS: Deduction[] = [
  ded('repo-large-file', 'repository', 60),
  ded('repo-many-functions', 'repository', 40),
  ded('complexity-high', 'complexity', 55),
  ded('complexity-deep-nesting', 'complexity', 45),
  ded('quality-low-comments', 'quality', 40),
  ded('quality-todos', 'quality', 30),
  ded('quality-console', 'quality', 30),
  ded('maintainability-long-function', 'maintainability', 60),
  ded('maintainability-large-class', 'maintainability', 40),
  ded('security-high', 'security', 80),
  ded('security-medium', 'security', 20),
]

describe('composeRecommendations', () => {
  it('returns nothing when there are no deductions', () => {
    const result = composeRecommendations(scoreWith([]), baseAnalysis())
    expect(result.total).toBe(0)
    expect(result.recommendations).toHaveLength(0)
  })

  it('maps a single deduction to a single recommendation', () => {
    const result = composeRecommendations(scoreWith([ded('repo-large-file', 'repository', 60)]), baseAnalysis())
    expect(result.recommendations).toHaveLength(1)
    expect(result.recommendations[0]).toMatchObject({
      id: 'recommendation-0001',
      rule: 'repo-large-file',
      category: 'repository',
      priority: 'critical',
      estimatedScoreGain: 60,
    })
    expect(result.recommendations[0].title.length).toBeGreaterThan(0)
    expect(result.recommendations[0].actionItems.length).toBeGreaterThan(0)
  })

  it('produces multiple recommendations for multiple deductions', () => {
    const result = composeRecommendations(
      scoreWith([ded('repo-large-file', 'repository', 60), ded('quality-console', 'quality', 30)]),
      baseAnalysis(),
    )
    expect(result.total).toBe(2)
  })

  it('orders recommendations by priority', () => {
    const result = composeRecommendations(
      scoreWith([
        ded('security-medium', 'security', 10),
        ded('quality-todos', 'quality', 30),
        ded('security-high', 'security', 80),
        ded('complexity-high', 'complexity', 55),
      ]),
      baseAnalysis(),
    )
    expect(result.recommendations.map((rec) => rec.priority)).toEqual([
      'critical',
      'high',
      'medium',
      'low',
    ])
    expect(result.recommendations.map((rec) => rec.id)).toEqual([
      'recommendation-0001',
      'recommendation-0002',
      'recommendation-0003',
      'recommendation-0004',
    ])
  })

  it('maps every deduction to a recommendation carrying its penalty as the score gain', () => {
    const result = composeRecommendations(scoreWith(ALL_DEDUCTIONS), baseAnalysis())
    expect(result.total).toBe(ALL_DEDUCTIONS.length)
    for (const deduction of ALL_DEDUCTIONS) {
      const rec = result.recommendations.find((entry) => entry.rule === deduction.id)
      expect(rec).toBeDefined()
      expect(rec?.category).toBe(deduction.category)
      expect(rec?.estimatedScoreGain).toBe(deduction.penalty)
    }
  })

  it('draws security evidence from the analysis result', () => {
    const finding: Finding = {
      id: 'security-0001',
      category: 'security',
      rule: 'eval',
      severity: 'high',
      location: { start: { line: 1, column: 0 }, end: { line: 1, column: 4 } },
      evidence: 'eval usage',
    }
    const result = composeRecommendations(
      scoreWith([ded('security-high', 'security', 40)]),
      baseAnalysis([finding]),
    )
    expect(result.recommendations[0].evidence).toContain('eval')
  })

  it('produces identical output for identical input', () => {
    const first = composeRecommendations(scoreWith(ALL_DEDUCTIONS), baseAnalysis())
    const second = composeRecommendations(scoreWith(ALL_DEDUCTIONS), baseAnalysis())
    expect(first).toEqual(second)
    expect(JSON.stringify(first)).toBe(JSON.stringify(second))
  })

  it('returns a deeply frozen result', () => {
    const result = composeRecommendations(scoreWith([ded('repo-large-file', 'repository', 60)]), baseAnalysis())
    expect(Object.isFrozen(result)).toBe(true)
    expect(Object.isFrozen(result.recommendations)).toBe(true)
    expect(Object.isFrozen(result.recommendations[0])).toBe(true)
    expect(Object.isFrozen(result.recommendations[0].actionItems)).toBe(true)
  })
})
