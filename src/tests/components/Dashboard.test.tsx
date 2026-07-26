import { fireEvent, render, screen } from '@testing-library/react'
import { type ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Dashboard } from '../../components/Dashboard'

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

const SUCCESS_CODE =
  '// TODO: tidy\nfunction run(input) {\n  console.log(input)\n  eval(input)\n  return input\n}'

function run(code: string) {
  render(<Dashboard />)
  fireEvent.change(screen.getByLabelText('Source code'), { target: { value: code } })
  fireEvent.click(screen.getByRole('button', { name: /run analysis/i }))
}

describe('Dashboard', () => {
  it('shows the empty state initially', () => {
    render(<Dashboard />)
    expect(screen.getByText('No analysis yet')).toBeInTheDocument()
  })

  it('shows a loading state while analyzing', async () => {
    run(SUCCESS_CODE)
    expect(screen.getByRole('status')).toHaveTextContent(/Analyzing/)
    await screen.findByText('Visualizations')
  })

  it('renders results for a successful analysis', async () => {
    run(SUCCESS_CODE)
    await screen.findByText('Visualizations')
    expect(screen.getByText('Overall')).toBeInTheDocument()
    expect(screen.getAllByText('88').length).toBeGreaterThan(0)
    expect(screen.getByText(/Remove console statements/)).toBeInTheDocument()
    expect(screen.getAllByText('eval').length).toBeGreaterThan(0)
  })

  it('shows an error state for invalid source', async () => {
    run('function (')
    expect(await screen.findByRole('alert')).toHaveTextContent(/Analysis failed/i)
  })

  it('lazy-loads the charts section only after a successful analysis', async () => {
    run(SUCCESS_CODE)
    expect(screen.queryByText('Visualizations')).toBeNull()
    expect(await screen.findByText('Visualizations')).toBeInTheDocument()
    expect(screen.getByText('Overall score')).toBeInTheDocument()
  })

  it('lays out the score section with responsive grid classes', async () => {
    run(SUCCESS_CODE)
    await screen.findByText('Visualizations')
    const grid = screen.getByRole('heading', { name: 'Scores' }).nextElementSibling
    expect(grid?.className).toMatch(/sm:grid-cols|lg:grid-cols/)
  })
})
