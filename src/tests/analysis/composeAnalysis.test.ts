import { describe, expect, it } from 'vitest'
import { buildIR } from '../../ir/buildIR'
import { composeAnalysis } from '../../analysis/composeAnalysis'
import { composeMetrics } from '../../metrics/composeMetrics'
import { parseSource } from '../../parser/parseSource'
import type { AnalysisResult } from '../../types/analysis'

function analyze(code: string, filename = 'sample.ts'): AnalysisResult {
  const parsed = parseSource(code, filename)
  if (!parsed.ok) {
    throw new Error(`parse failed: ${parsed.error.message}`)
  }
  const ir = buildIR(parsed.ast, { path: filename, language: parsed.language }, parsed.comments)
  const metrics = composeMetrics(ir)
  return composeAnalysis(ir, metrics)
}

describe('composeAnalysis', () => {
  it('reports no findings for a comment-only file', () => {
    const result = analyze('// just a comment')
    expect(result.complexity.total).toBe(0)
    expect(result.branches.total).toBe(0)
    expect(result.loops.total).toBe(0)
    expect(result.security.total).toBe(0)
    expect(result.console.total).toBe(0)
    expect(result.todos.total).toBe(0)
  })

  it('counts if statements', () => {
    const result = analyze('function f(a) { if (a) { return 1; } return 0; }')
    expect(result.branches.if).toBe(1)
    expect(result.branches.total).toBe(1)
    expect(result.complexity.if).toBe(1)
  })

  it('distinguishes else-if from if', () => {
    const result = analyze('function f(a) { if (a) {} else if (a === 2) {} else {} }')
    expect(result.branches.if).toBe(1)
    expect(result.branches.elseIf).toBe(1)
    expect(result.complexity.elseIf).toBe(1)
  })

  it('counts switch cases and excludes default', () => {
    const result = analyze('function f(x) { switch (x) { case 1: break; case 2: break; default: break; } }')
    expect(result.branches.switchCase).toBe(2)
    expect(result.complexity.switchCase).toBe(2)
  })

  it('counts every loop kind', () => {
    const result = analyze(
      'function f(items) {\n' +
        '  for (let i = 0; i < 1; i += 1) {}\n' +
        '  while (false) {}\n' +
        '  do {} while (false);\n' +
        '  for (const x of items) {}\n' +
        '  for (const k in items) {}\n' +
        '}',
    )
    expect(result.loops).toMatchObject({ for: 1, forOf: 1, forIn: 1, while: 1, doWhile: 1, total: 5 })
    expect(result.complexity.for).toBe(3)
    expect(result.complexity.while).toBe(1)
    expect(result.complexity.doWhile).toBe(1)
  })

  it('counts nested conditions', () => {
    const result = analyze('function f(a, b) { if (a) { if (b) { return 1; } } return 0; }')
    expect(result.complexity.if).toBe(2)
    expect(result.branches.if).toBe(2)
  })

  it('counts logical operators', () => {
    const result = analyze('const value = (a && b) || (c ?? d);')
    expect(result.complexity.logicalAnd).toBe(1)
    expect(result.complexity.logicalOr).toBe(1)
    expect(result.complexity.nullish).toBe(1)
  })

  it('summarizes comments and comment ratio', () => {
    const result = analyze('// comment\nconst x = 1;\nconst y = 2;\nconst z = 3;')
    expect(result.comments.total).toBe(1)
    expect(result.comments.ratio).toBe(0.25)
  })

  it('detects documentation comments', () => {
    const result = analyze('/** doc */\nfunction f() {}\n// note')
    expect(result.comments.total).toBe(2)
    expect(result.comments.documentation).toBe(1)
  })

  it('detects TODO, FIXME, and HACK markers', () => {
    const result = analyze('// TODO: refactor\n// FIXME broken\n/* HACK workaround */\nconst x = 1;')
    expect(result.todos).toMatchObject({ total: 3, todo: 1, fixme: 1, hack: 1 })
    expect(result.todos.findings.map((finding) => finding.rule)).toEqual(['TODO', 'FIXME', 'HACK'])
    expect(result.todos.findings[0]).toMatchObject({
      id: 'todo-0001',
      category: 'todo',
      rule: 'TODO',
      severity: 'low',
    })
  })

  it('does not match markers embedded in longer words', () => {
    const result = analyze('// SHACKLE and METHODOLOGY\nconst x = 1;')
    expect(result.todos.total).toBe(0)
  })

  it('detects console usage', () => {
    const result = analyze(
      'console.log(1); console.warn(2); console.info(3); console.error(4); console.debug(5);',
    )
    expect(result.console).toMatchObject({ total: 4, log: 1, warn: 1, info: 1, error: 1 })
    expect(result.console.findings).toHaveLength(4)
    expect(result.console.findings[0]).toMatchObject({ category: 'console', rule: 'console.log' })
  })

  it('detects security-sensitive usage', () => {
    const result = analyze(
      'eval("x"); const f = new Function("y"); document.write("z"); el.innerHTML = a; el.outerHTML = b;',
    )
    expect(result.security.total).toBe(5)
    expect(result.security.findings.map((finding) => finding.rule)).toEqual([
      'eval',
      'Function',
      'document.write',
      'innerHTML',
      'outerHTML',
    ])
    expect(result.security.findings[0]).toMatchObject({
      category: 'security',
      rule: 'eval',
      severity: 'high',
    })
    expect(result.security.findings.every((finding) => finding.evidence.length > 0)).toBe(true)
  })

  it('produces identical analysis for identical input', () => {
    const code =
      '// TODO check\nfunction f(a) { if (a && b) { console.log(a); } eval("x"); el.innerHTML = a; }'
    const first = analyze(code)
    const second = analyze(code)
    expect(first).toEqual(second)
    expect(JSON.stringify(first)).toBe(JSON.stringify(second))
  })

  it('returns a deeply frozen, immutable result', () => {
    const result = analyze('eval("x"); // TODO later')
    expect(Object.isFrozen(result)).toBe(true)
    expect(Object.isFrozen(result.security)).toBe(true)
    expect(Object.isFrozen(result.security.findings)).toBe(true)
    expect(Object.isFrozen(result.security.findings[0])).toBe(true)
  })
})
