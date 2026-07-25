import { describe, expect, it } from 'vitest'
import { parseSource } from '../../parser/parseSource'

describe('parseSource', () => {
  it('parses valid JavaScript into an ESTree program', () => {
    const result = parseSource('const x = 1;\nfunction f(a) { return a; }', 'sample.js')
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.ast.type).toBe('Program')
      expect(result.language).toBe('js')
    }
  })

  it('parses TypeScript syntax', () => {
    const result = parseSource(
      'interface Point { x: number }\nconst p: Point = { x: 1 };',
      'sample.ts',
    )
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.ast.type).toBe('Program')
      expect(result.language).toBe('ts')
    }
  })

  it('parses JSX', () => {
    const result = parseSource('const el = <div className="x">{value}</div>;', 'sample.jsx')
    expect(result.ok).toBe(true)
  })

  it('parses TSX combining TypeScript and JSX', () => {
    const result = parseSource('const n: number = 1;\nconst el = <div>{n}</div>;', 'sample.tsx')
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.language).toBe('tsx')
    }
  })
})
