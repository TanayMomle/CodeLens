import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ExportMenu } from '../../components/ExportMenu'
import type { DashboardModel } from '../../types/dashboard'

const model: DashboardModel = {
  overall: { key: 'overall', label: 'Overall', score: 88, band: 'good' },
  categories: [],
  statGroups: [],
  findings: [],
  securityFindings: [],
  recommendations: [],
}

describe('ExportMenu', () => {
  it('renders an action for each export format', () => {
    render(<ExportMenu model={model} />)
    expect(screen.getByRole('button', { name: /export json/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /export csv/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /print report/i })).toBeInTheDocument()
  })
})
