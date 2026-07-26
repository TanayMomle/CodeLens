import { describe, expect, it } from 'vitest'
import { buildIR } from '../../ir/buildIR'
import { parseSource } from '../../parser/parseSource'
import type { IRFile } from '../../types/ir'

function build(code: string, filename = 'sample.ts'): IRFile {
  const result = parseSource(code, filename)
  if (!result.ok) {
    throw new Error(`parse failed: ${result.error.message}`)
  }
  return buildIR(result.ast, { path: filename, language: result.language }, result.comments)
}

describe('buildIR', () => {
  it('produces an IR file carrying the source path and language', () => {
    const ir = build('const x = 1;', 'src/example.ts')
    expect(ir.path).toBe('src/example.ts')
    expect(ir.language).toBe('ts')
    expect(ir.functions).toEqual([])
    expect(ir.variables).toHaveLength(1)
  })

  it('captures nested functions', () => {
    const ir = build('function outer() {\n  function inner() { return 1; }\n  return inner;\n}')
    const names = ir.functions.map((fn) => fn.name)
    expect(names).toContain('outer')
    expect(names).toContain('inner')
  })

  it('captures classes with their methods and excludes methods from functions', () => {
    const ir = build(
      'class Animal {\n' +
        '  constructor() {}\n' +
        '  speak() { return "..."; }\n' +
        '  static create() { return new Animal(); }\n' +
        '}',
    )
    expect(ir.classes).toHaveLength(1)
    const animal = ir.classes[0]
    expect(animal.name).toBe('Animal')
    expect(animal.methods.map((method) => method.name)).toEqual(['constructor', 'speak', 'create'])
    expect(animal.methods.find((method) => method.name === 'create')?.static).toBe(true)
    expect(ir.functions).toHaveLength(0)
  })

  it('captures imports', () => {
    const ir = build(
      'import a from "x";\n' +
        'import { b, c } from "y";\n' +
        'import * as ns from "z";\n' +
        'import "side-effect";',
    )
    expect(ir.imports).toHaveLength(4)
    expect(ir.imports[0]).toMatchObject({ source: 'x', specifiers: ['a'] })
    expect(ir.imports[1]).toMatchObject({ source: 'y', specifiers: ['b', 'c'] })
    expect(ir.imports[2]).toMatchObject({ source: 'z', specifiers: ['ns'] })
    expect(ir.imports[3]).toMatchObject({ source: 'side-effect', specifiers: [] })
  })

  it('captures exports', () => {
    const ir = build(
      'export const a = 1;\n' +
        'export function f() {}\n' +
        'export default 42;\n' +
        'export { a as aa };\n' +
        'export * from "m";',
    )
    expect(ir.exports.map((entry) => entry.kind)).toEqual([
      'named',
      'named',
      'default',
      'named',
      'all',
    ])
    const named = ir.exports.filter((entry) => entry.kind === 'named')
    expect(named[0].names).toEqual(['a'])
    expect(named[1].names).toEqual(['f'])
    expect(named[2].names).toEqual(['aa'])
    expect(ir.exports.find((entry) => entry.kind === 'all')?.source).toBe('m')
  })

  it('captures variables including destructuring', () => {
    const ir = build('const x = 1;\nlet y = 2;\nvar z = 3;\nconst { a, b } = obj;\nconst [c] = arr;')
    const byName = Object.fromEntries(ir.variables.map((variable) => [variable.name, variable.kind]))
    expect(byName).toMatchObject({
      x: 'const',
      y: 'let',
      z: 'var',
      a: 'const',
      b: 'const',
      c: 'const',
    })
  })

  it('produces identical IR for identical input', () => {
    const code =
      'import x from "m";\nexport class C { m() { const f = () => 1; return f; } }\nfunction g() {}'
    const first = build(code)
    const second = build(code)
    expect(first).toEqual(second)
    expect(JSON.stringify(first)).toBe(JSON.stringify(second))
  })
})
