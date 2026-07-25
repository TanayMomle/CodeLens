import { describe, expect, it } from 'vitest'
import { parseSource } from '../../parser/parseSource'

describe('parser errors', () => {
  it('returns EmptySource for empty or whitespace-only input', () => {
    const result = parseSource('   \n  ', 'sample.ts')
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.error.kind).toBe('EmptySource')
    }
  })

  it('returns SyntaxError with a location for invalid syntax', () => {
    const result = parseSource('const = ;', 'sample.ts')
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.error.kind).toBe('SyntaxError')
      expect(result.error.location).toBeDefined()
    }
  })

  it('returns UnsupportedSyntax for unknown file types', () => {
    const result = parseSource('print("hi")', 'sample.py')
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.error.kind).toBe('UnsupportedSyntax')
    }
  })

  it('returns deterministic errors for identical invalid input', () => {
    const first = parseSource('function (', 'sample.ts')
    const second = parseSource('function (', 'sample.ts')
    expect(first).toEqual(second)
  })
})
