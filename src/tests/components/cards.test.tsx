import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { RecommendationCard } from '../../components/RecommendationCard'
import { ScoreCard } from '../../components/ScoreCard'
import type { Recommendation } from '../../types/recommendations'

describe('ScoreCard', () => {
  it('renders the score, label, and band', () => {
    render(<ScoreCard score={{ key: 'overall', label: 'Overall', score: 92, band: 'excellent' }} />)
    expect(screen.getByText('92')).toBeInTheDocument()
    expect(screen.getByText('Overall')).toBeInTheDocument()
    expect(screen.getByText('Excellent')).toBeInTheDocument()
  })
})

describe('RecommendationCard', () => {
  it('renders title, priority, score gain, and action items', () => {
    const recommendation: Recommendation = {
      id: 'recommendation-0001',
      rule: 'quality-console',
      title: 'Remove console statements',
      description: 'Leftover console calls add noise.',
      category: 'quality',
      priority: 'medium',
      estimatedScoreGain: 30,
      evidence: 'More than 0 console statements',
      actionItems: ['Delete debugging console calls.'],
    }
    render(<RecommendationCard recommendation={recommendation} />)
    expect(screen.getByText('Remove console statements')).toBeInTheDocument()
    expect(screen.getByText('Medium')).toBeInTheDocument()
    expect(screen.getByText(/\+30/)).toBeInTheDocument()
    expect(screen.getByText('Delete debugging console calls.')).toBeInTheDocument()
  })
})
