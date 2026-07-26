import { describe, expect, it } from 'vitest'
import { buildIR } from '../../ir/buildIR'
import { composeMetrics } from '../../metrics/composeMetrics'
import { parseSource } from '../../parser/parseSource'
import type { IRFile } from '../../types/ir'
import type { MetricResult } from '../../types/metrics'

function irFor(code: string, filename = 'sample.ts'): IRFile {
  const parsed = parseSource(code, filename)
  if (!parsed.ok) {
    throw new Error(`parse failed: ${parsed.error.message}`)
  }
  return buildIR(parsed.ast, { path: filename, language: parsed.language }, parsed.comments)
}

function metricsFor(code: string, filename = 'sample.ts'): MetricResult {
  return composeMetrics(irFor(code, filename))
}

describe('composeMetrics', () => {
  it('reports zeros for an empty file', () => {
    const emptyIr: IRFile = {
      path: 'empty.ts',
      language: 'ts',
      totalLines: 0,
      executableLines: 0,
      functions: [],
      classes: [],
      imports: [],
      exports: [],
      variables: [],
      controlFlow: [],
      logicalOperators: [],
      comments: [],
      calls: [],
      assignments: [],
    }
    expect(composeMetrics(emptyIr)).toEqual({
      repository: { functions: 0, classes: 0, methods: 0, imports: 0, exports: 0, variables: 0 },
      functions: { total: 0, averageLength: 0, maximumLength: 0 },
      classes: { total: 0, averageMethods: 0, maximumMethods: 0 },
      imports: { count: 0 },
      exports: { count: 0 },
      variables: { count: 0 },
      nesting: { maximumDepth: 0 },
      file: { totalLines: 0, executableLines: 0 },
    })
  })

  it('measures a single function', () => {
    const metrics = metricsFor('function f(a, b) {\n  return a + b;\n}')
    expect(metrics.repository.functions).toBe(1)
    expect(metrics.functions).toEqual({ total: 1, averageLength: 3, maximumLength: 3 })
    expect(metrics.nesting.maximumDepth).toBe(0)
    expect(metrics.file).toEqual({ totalLines: 3, executableLines: 1 })
  })

  it('measures multiple functions', () => {
    const metrics = metricsFor('function a() {\n  return 1;\n}\nfunction b() {\n  return 2;\n}')
    expect(metrics.functions).toEqual({ total: 2, averageLength: 3, maximumLength: 3 })
    expect(metrics.file).toEqual({ totalLines: 6, executableLines: 2 })
  })

  it('measures nested functions', () => {
    const metrics = metricsFor(
      'function outer() {\n  function inner() {\n    return 1;\n  }\n  return inner;\n}',
    )
    expect(metrics.functions).toEqual({ total: 2, averageLength: 4.5, maximumLength: 6 })
    expect(metrics.nesting.maximumDepth).toBe(1)
  })

  it('measures classes and their methods', () => {
    const metrics = metricsFor(
      'class Animal {\n  constructor() {}\n  speak() {\n    return "hi";\n  }\n}',
    )
    expect(metrics.repository).toMatchObject({ classes: 1, methods: 2, functions: 0 })
    expect(metrics.classes).toEqual({ total: 1, averageMethods: 2, maximumMethods: 2 })
    expect(metrics.file).toEqual({ totalLines: 6, executableLines: 1 })
  })

  it('measures imports', () => {
    const metrics = metricsFor('import a from "x";\nimport { b, c } from "y";')
    expect(metrics.imports.count).toBe(2)
    expect(metrics.repository.imports).toBe(2)
  })

  it('measures exports', () => {
    const metrics = metricsFor('export const a = 1;\nexport function f() {}')
    expect(metrics.exports.count).toBe(2)
    expect(metrics.repository.exports).toBe(2)
  })

  it('measures variables including destructuring', () => {
    const metrics = metricsFor('const x = 1;\nlet y = 2;\nconst { a, b } = obj;')
    expect(metrics.variables.count).toBe(4)
    expect(metrics.repository.variables).toBe(4)
  })

  it('measures maximum nesting depth of deeply nested functions', () => {
    const metrics = metricsFor(
      'function a() {\n' +
        '  function b() {\n' +
        '    function c() {\n' +
        '      return 1;\n' +
        '    }\n' +
        '    return c;\n' +
        '  }\n' +
        '  return b;\n' +
        '}',
    )
    expect(metrics.nesting.maximumDepth).toBe(2)
  })

  it('produces identical metrics for identical input', () => {
    const code =
      'import x from "m";\nexport class C { m() { const f = () => 1; return f; } }\nfunction g() {}'
    const first = metricsFor(code)
    const second = metricsFor(code)
    expect(first).toEqual(second)
    expect(JSON.stringify(first)).toBe(JSON.stringify(second))
  })

  it('returns a deeply frozen, immutable result', () => {
    const metrics = metricsFor('function f() {}')
    expect(Object.isFrozen(metrics)).toBe(true)
    expect(Object.isFrozen(metrics.repository)).toBe(true)
    expect(Object.isFrozen(metrics.functions)).toBe(true)
    expect(Object.isFrozen(metrics.file)).toBe(true)
  })
})

describe('IR improvements consumed by metrics', () => {
  it('records parameter counts on functions and methods', () => {
    const ir = irFor('function f(a, b, c) {}\nconst g = (x) => x;\nclass C {\n  m(a, b) {}\n}')
    expect(ir.functions[0].parameterCount).toBe(3)
    expect(ir.functions[1].parameterCount).toBe(1)
    expect(ir.classes[0].methods[0].parameterCount).toBe(2)
  })

  it('assigns deterministic zero-padded ids per entity kind', () => {
    const ir = irFor('function f() {}\nfunction g() {}\nclass C {\n  a() {}\n  b() {}\n}')
    expect(ir.functions.map((fn) => fn.id)).toEqual(['function-0001', 'function-0002'])
    expect(ir.classes[0].id).toBe('class-0001')
    expect(ir.classes[0].methods.map((method) => method.id)).toEqual(['method-0001', 'method-0002'])
  })
})
