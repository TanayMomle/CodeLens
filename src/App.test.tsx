import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  it('renders the project name', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'CodeLens' })).toBeInTheDocument()
  })

  it('renders the tagline', () => {
    render(<App />)
    expect(
      screen.getByText('Static Code Quality & Maintainability Analyzer'),
    ).toBeInTheDocument()
  })
})
