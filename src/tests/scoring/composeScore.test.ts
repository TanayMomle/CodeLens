import { describe, expect, it } from 'vitest'
import { composeScore } from '../../scoring/composeScore'
import { SCORING_CONFIG } from '../../scoring/config'
import type { AnalysisResult, Finding, Severity } from '../../types/analysis'
import type { MetricResult } from '../../types/metrics'
import type { ScoreCategory } from '../../types/scoring'

const baseMetrics = (): MetricResult => ({
  repository: { functions: 1, classes: 0, methods: 0, imports: 0, exports: 0, variables: 0 },
  functions: { total: 1, averageLength: 3, maximumLength: 3 },
  classes: { total: 0, averageMethods: 0, maximumMethods: 0 },
  imports: { count: 0 },
  exports: { count: 0 },
  variables: { count: 0 },
  nesting: { maximumDepth: 0 },
  file: { totalLines: 50, executableLines: 10 },
})

const baseAnalysis = (): AnalysisResult => ({
  complexity: {
    if: 0, elseIf: 0, switchCase: 0, for: 0, while: 0, doWhile: 0, catch: 0,
    logicalAnd: 0, logicalOr: 0, nullish: 0, total: 0,
  },
  branches: { if: 0, elseIf: 0, switchCase: 0, total: 0 },
  loops: { for: 0, forIn: 0, forOf: 0, while: 0, doWhile: 0, total: 0 },
  comments: { total: 5, documentation: 2, ratio: 0.5 },
  todos: { total: 0, todo: 0, fixme: 0, hack: 0, findings: [] },
  console: { total: 0, log: 0, warn: 0, info: 0, error: 0, findings: [] },
  security: { total: 0, findings: [] },
})

const securityFinding = (severity: Severity): Finding => ({
  id: 'security-0001',
  category: 'security',
  rule: 'eval',
  severity,
  location: { start: { line: 1, column: 0 }, end: { line: 1, column: 4 } },
  evidence: 'eval usage',
})

const scoreOf = (categories: readonly { category: ScoreCategory; score: number }[], name: ScoreCategory) =>
  categories.find((entry) => entry.category === name)?.score

describe('composeScore', () => {
  it('scores an excellent project at 100 with no deductions', () => {
    const result = composeScore(baseMetrics(), baseAnalysis())
    expect(result.overallScore).toBe(100)
    expect(result.deductions).toHaveLength(0)
  })

  it('scores a poor project at 0 and emits every deduction', () => {
    const metrics: MetricResult = {
      ...baseMetrics(),
      repository: { ...baseMetrics().repository, functions: 40 },
      functions: { total: 1, averageLength: 80, maximumLength: 80 },
      classes: { total: 1, averageMethods: 30, maximumMethods: 30 },
      nesting: { maximumDepth: 6 },
      file: { totalLines: 900, executableLines: 800 },
    }
    const analysis: AnalysisResult = {
      ...baseAnalysis(),
      complexity: { ...baseAnalysis().complexity, total: 40 },
      comments: { total: 0, documentation: 0, ratio: 0 },
      todos: { total: 9, todo: 9, fixme: 0, hack: 0, findings: [] },
      console: { total: 3, log: 3, warn: 0, info: 0, error: 0, findings: [] },
      security: {
        total: 4,
        findings: [
          securityFinding('high'),
          securityFinding('high'),
          securityFinding('high'),
          securityFinding('medium'),
        ],
      },
    }
    const result = composeScore(metrics, analysis)
    expect(result.overallScore).toBe(0)
    expect(result.categories.every((category) => category.score === 0)).toBe(true)
    expect([...result.deductions].map((deduction) => deduction.id).sort()).toEqual(
      [
        'complexity-deep-nesting',
        'complexity-high',
        'maintainability-large-class',
        'maintainability-long-function',
        'quality-console',
        'quality-low-comments',
        'quality-todos',
        'repo-large-file',
        'repo-many-functions',
        'security-high',
        'security-medium',
      ].sort(),
    )
  })

  it('scores a mixed project between the extremes', () => {
    const analysis: AnalysisResult = {
      ...baseAnalysis(),
      console: { total: 1, log: 1, warn: 0, info: 0, error: 0, findings: [] },
      security: { total: 2, findings: [securityFinding('high'), securityFinding('high')] },
    }
    const result = composeScore(baseMetrics(), analysis)
    expect(scoreOf(result.categories, 'quality')).toBe(70)
    expect(scoreOf(result.categories, 'security')).toBe(20)
    expect(scoreOf(result.categories, 'repository')).toBe(100)
    expect(result.overallScore).toBe(82)
  })

  it('respects thresholds at boundary values', () => {
    const cfg = SCORING_CONFIG
    const ids = (metrics: MetricResult, analysis: AnalysisResult) =>
      composeScore(metrics, analysis).deductions.map((deduction) => deduction.id)

    const atLimit: MetricResult = { ...baseMetrics(), file: { totalLines: cfg.repository.maxFileLines, executableLines: 10 } }
    const overLimit: MetricResult = { ...baseMetrics(), file: { totalLines: cfg.repository.maxFileLines + 1, executableLines: 10 } }
    expect(ids(atLimit, baseAnalysis())).not.toContain('repo-large-file')
    expect(ids(overLimit, baseAnalysis())).toContain('repo-large-file')

    const atRatio: AnalysisResult = { ...baseAnalysis(), comments: { total: 1, documentation: 0, ratio: cfg.quality.minCommentRatio } }
    const belowRatio: AnalysisResult = { ...baseAnalysis(), comments: { total: 1, documentation: 0, ratio: cfg.quality.minCommentRatio - 0.01 } }
    expect(ids(baseMetrics(), atRatio)).not.toContain('quality-low-comments')
    expect(ids(baseMetrics(), belowRatio)).toContain('quality-low-comments')

    const atConsole: AnalysisResult = { ...baseAnalysis(), console: { total: cfg.quality.maxConsole, log: 0, warn: 0, info: 0, error: 0, findings: [] } }
    const overConsole: AnalysisResult = { ...baseAnalysis(), console: { total: cfg.quality.maxConsole + 1, log: 1, warn: 0, info: 0, error: 0, findings: [] } }
    expect(ids(baseMetrics(), atConsole)).not.toContain('quality-console')
    expect(ids(baseMetrics(), overConsole)).toContain('quality-console')

    const atNesting: MetricResult = { ...baseMetrics(), nesting: { maximumDepth: cfg.complexity.maxNesting } }
    const overNesting: MetricResult = { ...baseMetrics(), nesting: { maximumDepth: cfg.complexity.maxNesting + 1 } }
    expect(ids(atNesting, baseAnalysis())).not.toContain('complexity-deep-nesting')
    expect(ids(overNesting, baseAnalysis())).toContain('complexity-deep-nesting')
  })

  it('uses category weights that total 100', () => {
    const total = Object.values(SCORING_CONFIG.weights).reduce((sum, weight) => sum + weight, 0)
    expect(total).toBe(100)
  })

  it('produces identical output for identical input', () => {
    const first = composeScore(baseMetrics(), baseAnalysis())
    const second = composeScore(baseMetrics(), baseAnalysis())
    expect(first).toEqual(second)
    expect(JSON.stringify(first)).toBe(JSON.stringify(second))
  })

  it('returns a deeply frozen result', () => {
    const result = composeScore(baseMetrics(), baseAnalysis())
    expect(Object.isFrozen(result)).toBe(true)
    expect(Object.isFrozen(result.categories)).toBe(true)
    expect(Object.isFrozen(result.categories[0])).toBe(true)
  })
})
