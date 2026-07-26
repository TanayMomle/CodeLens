import { useCallback, useState } from 'react'
import { composeAnalysis } from '../analysis/composeAnalysis'
import { buildIR } from '../ir/buildIR'
import { composeMetrics } from '../metrics/composeMetrics'
import { parseSource } from '../parser/parseSource'
import type { ParserError } from '../parser/parserErrors'
import { composeRecommendations } from '../recommendations/composeRecommendations'
import { composeScore } from '../scoring/composeScore'
import type { AnalysisResult } from '../types/analysis'
import type { DashboardModel } from '../types/dashboard'
import type { MetricResult } from '../types/metrics'
import type { RecommendationResult } from '../types/recommendations'
import type { PortfolioScore } from '../types/scoring'
import { capitalize, percent, scoreBand } from '../utils/format'

export type AnalysisStatus = 'idle' | 'loading' | 'success' | 'error'

interface CodeAnalysisState {
  status: AnalysisStatus
  model: DashboardModel | null
  error: string | null
}

const IDLE: CodeAnalysisState = { status: 'idle', model: null, error: null }

export function useCodeAnalysis() {
  const [state, setState] = useState<CodeAnalysisState>(IDLE)

  const analyze = useCallback((code: string, filename: string) => {
    if (code.trim().length === 0) {
      setState(IDLE)
      return
    }
    setState({ status: 'loading', model: null, error: null })
    setTimeout(() => {
      const outcome = runPipeline(code, filename)
      setState(
        outcome.ok
          ? { status: 'success', model: outcome.model, error: null }
          : { status: 'error', model: null, error: outcome.error },
      )
    }, 0)
  }, [])

  const reset = useCallback(() => {
    setState(IDLE)
  }, [])

  return { ...state, analyze, reset }
}

type PipelineOutcome = { ok: true; model: DashboardModel } | { ok: false; error: string }

function runPipeline(code: string, filename: string): PipelineOutcome {
  const parsed = parseSource(code, filename)
  if (!parsed.ok) {
    return { ok: false, error: formatParserError(parsed.error) }
  }
  const ir = buildIR(parsed.ast, { path: filename, language: parsed.language }, parsed.comments)
  const metrics = composeMetrics(ir)
  const analysis = composeAnalysis(ir, metrics)
  const score = composeScore(metrics, analysis)
  const recommendations = composeRecommendations(score, analysis)
  return { ok: true, model: buildDashboardModel(metrics, analysis, score, recommendations) }
}

function buildDashboardModel(
  metrics: MetricResult,
  analysis: AnalysisResult,
  score: PortfolioScore,
  recommendations: RecommendationResult,
): DashboardModel {
  return {
    overall: { key: 'overall', label: 'Overall', score: score.overallScore, band: scoreBand(score.overallScore) },
    categories: score.categories.map((category) => ({
      key: category.category,
      label: capitalize(category.category),
      score: category.score,
      band: scoreBand(category.score),
      weight: category.weight,
    })),
    statGroups: [
      {
        title: 'Repository',
        items: [
          { label: 'Functions', value: String(metrics.repository.functions) },
          { label: 'Classes', value: String(metrics.repository.classes) },
          { label: 'Methods', value: String(metrics.repository.methods) },
          { label: 'Imports', value: String(metrics.repository.imports) },
          { label: 'Exports', value: String(metrics.repository.exports) },
          { label: 'Variables', value: String(metrics.repository.variables) },
          { label: 'Total lines', value: String(metrics.file.totalLines) },
          { label: 'Executable lines', value: String(metrics.file.executableLines) },
        ],
      },
      {
        title: 'Summary',
        items: [
          { label: 'Recommendations', value: String(recommendations.total) },
          {
            label: 'Findings',
            value: String(analysis.todos.total + analysis.console.total + analysis.security.total),
          },
          { label: 'Comment ratio', value: percent(analysis.comments.ratio) },
          { label: 'Max nesting', value: String(metrics.nesting.maximumDepth) },
        ],
      },
      {
        title: 'Analysis',
        items: [
          { label: 'Complexity', value: String(analysis.complexity.total) },
          { label: 'Branches', value: String(analysis.branches.total) },
          { label: 'Loops', value: String(analysis.loops.total) },
          { label: 'TODOs', value: String(analysis.todos.total) },
          { label: 'Console', value: String(analysis.console.total) },
          { label: 'Security', value: String(analysis.security.total) },
        ],
      },
    ],
    findings: [...analysis.todos.findings, ...analysis.console.findings],
    securityFindings: [...analysis.security.findings],
    recommendations: [...recommendations.recommendations],
  }
}

function formatParserError(error: ParserError): string {
  const where = error.location ? ` (line ${error.location.line})` : ''
  return `${error.message}${where}`
}
