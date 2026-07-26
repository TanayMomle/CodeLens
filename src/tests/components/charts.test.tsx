import { render, screen } from '@testing-library/react'
import { type ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import DashboardCharts from '../../components/charts/DashboardCharts'
import type { Finding, Severity } from '../../types/analysis'
import type { DashboardModel } from '../../types/dashboard'
import type { Priority, Recommendation } from '../../types/recommendations'

vi.mock('recharts', () => {
  const Passthrough = ({ children }: { children?: ReactNode }) => <div>{children}</div>
  return {
    ResponsiveContainer: Passthrough,
    RadialBarChart: Passthrough,
    RadialBar: Passthrough,
    PolarAngleAxis: Passthrough,
    BarChart: Passthrough,
    Bar: Passthrough,
    Cell: Passthrough,
    XAxis: Passthrough,
    YAxis: Passthrough,
    CartesianGrid: Passthrough,
    Tooltip: Passthrough,
    PieChart: Passthrough,
    Pie: Passthrough,
    Legend: Passthrough,
  }
})

const finding = (severity: Severity): Finding => ({
  id: `finding-${severity}`,
  category: 'security',
  rule: 'eval',
  severity,
  location: { start: { line: 1, column: 0 }, end: { line: 1, column: 4 } },
  evidence: 'eval usage',
})

const recommendation = (priority: Priority, gain: number, title: string): Recommendation => ({
  id: `rec-${title}`,
  rule: 'rule',
  title,
  description: 'description',
  category: 'security',
  priority,
  estimatedScoreGain: gain,
  evidence: 'evidence',
  actionItems: ['do the thing'],
})

const model = (overrides: Partial<DashboardModel> = {}): DashboardModel => ({
  overall: { key: 'overall', label: 'Overall', score: 82, band: 'good' },
  categories: [
    { key: 'repository', label: 'Repository', score: 100, band: 'excellent', weight: 15 },
    { key: 'complexity', label: 'Complexity', score: 100, band: 'excellent', weight: 25 },
    { key: 'quality', label: 'Quality', score: 70, band: 'fair', weight: 20 },
    { key: 'maintainability', label: 'Maintainability', score: 100, band: 'excellent', weight: 25 },
    { key: 'security', label: 'Security', score: 20, band: 'poor', weight: 15 },
  ],
  statGroups: [],
  findings: [],
  securityFindings: [],
  recommendations: [],
  ...overrides,
})

describe('DashboardCharts', () => {
  it('renders every chart card', () => {
    render(
      <DashboardCharts
        model={model({
          securityFindings: [finding('high'), finding('medium')],
          recommendations: [recommendation('high', 40, 'Fix eval')],
        })}
      />,
    )
    expect(screen.getByText('Visualizations')).toBeInTheDocument()
    expect(screen.getByText('Overall score')).toBeInTheDocument()
    expect(screen.getByText('Category scores')).toBeInTheDocument()
    expect(screen.getByText('Finding severity')).toBeInTheDocument()
    expect(screen.getByText('Recommendations')).toBeInTheDocument()
  })

  it('renders empty states when there is no finding or recommendation data', () => {
    render(<DashboardCharts model={model()} />)
    expect(screen.getByText('No findings')).toBeInTheDocument()
    expect(screen.getByText('No recommendations')).toBeInTheDocument()
  })

  it('renders recommendation sub-sections when recommendations exist', () => {
    render(
      <DashboardCharts
        model={model({
          recommendations: [
            recommendation('critical', 60, 'Split file'),
            recommendation('medium', 30, 'Remove console'),
          ],
        })}
      />,
    )
    expect(screen.getByText('By priority')).toBeInTheDocument()
    expect(screen.getByText('Top by score gain')).toBeInTheDocument()
  })

  it('lays out charts in a responsive grid', () => {
    render(<DashboardCharts model={model()} />)
    const grid = screen.getByText('Visualizations').nextElementSibling
    expect(grid?.className).toMatch(/lg:grid-cols/)
  })
})
