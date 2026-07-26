import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Dashboard } from '../../components/Dashboard'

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
    await screen.findByText('Overall')
  })

  it('renders results for a successful analysis', async () => {
    run(SUCCESS_CODE)
    expect(await screen.findByText('Overall')).toBeInTheDocument()
    expect(screen.getByText('88')).toBeInTheDocument()
    expect(screen.getByText(/Remove console statements/)).toBeInTheDocument()
    expect(screen.getAllByText('eval').length).toBeGreaterThan(0)
  })

  it('shows an error state for invalid source', async () => {
    run('function (')
    expect(await screen.findByRole('alert')).toHaveTextContent(/Analysis failed/i)
  })

  it('lays out the score section with responsive grid classes', async () => {
    run(SUCCESS_CODE)
    await screen.findByText('Overall')
    const grid = screen.getByRole('heading', { name: 'Scores' }).nextElementSibling
    expect(grid?.className).toMatch(/sm:grid-cols|lg:grid-cols/)
  })
})
