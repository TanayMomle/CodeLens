import type { Node, Program } from '../types/ast'
import type {
  IRClass,
  IRExport,
  IRFile,
  IRFileInfo,
  IRFunction,
  IRImport,
  IRVariable,
} from '../types/ir'
import {
  createIdFactory,
  normalizeClass,
  normalizeExport,
  normalizeFunction,
  normalizeImport,
  normalizeVariables,
  type IdFactory,
} from './normalizeNode'

interface Collectors {
  functions: IRFunction[]
  classes: IRClass[]
  imports: IRImport[]
  exports: IRExport[]
  variables: IRVariable[]
}

interface BuildContext {
  collectors: Collectors
  skip: Set<Node>
  ids: IdFactory
  executableLines: Set<number>
}

const SKIP_KEYS = new Set(['loc', 'start', 'end', 'range'])

function isExecutableStatement(type: string): boolean {
  if (type === 'BlockStatement' || type === 'EmptyStatement') {
    return false
  }
  return type.endsWith('Statement') || type === 'VariableDeclaration'
}

function isNode(value: unknown): value is Node {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { type?: unknown }).type === 'string'
  )
}

function childNodes(node: Node): Node[] {
  const children: Node[] = []
  for (const [key, value] of Object.entries(node)) {
    if (SKIP_KEYS.has(key)) continue
    if (Array.isArray(value)) {
      for (const item of value) {
        if (isNode(item)) children.push(item)
      }
    } else if (isNode(value)) {
      children.push(value)
    }
  }
  return children
}

function walk(node: Node, context: BuildContext): void {
  if (node.loc && isExecutableStatement(node.type)) {
    context.executableLines.add(node.loc.start.line)
  }

  switch (node.type) {
    case 'ImportDeclaration':
      context.collectors.imports.push(normalizeImport(node, context.ids))
      break
    case 'ExportNamedDeclaration':
    case 'ExportDefaultDeclaration':
    case 'ExportAllDeclaration':
      context.collectors.exports.push(normalizeExport(node, context.ids))
      break
    case 'VariableDeclaration':
      context.collectors.variables.push(...normalizeVariables(node, context.ids))
      break
    case 'FunctionDeclaration':
    case 'FunctionExpression':
    case 'ArrowFunctionExpression':
      if (!context.skip.has(node)) {
        context.collectors.functions.push(normalizeFunction(node, context.ids))
      }
      break
    case 'ClassDeclaration':
    case 'ClassExpression':
      context.collectors.classes.push(normalizeClass(node, context.ids))
      // Method bodies are still traversed for nested declarations, but the method
      // functions themselves belong to the class, not the file-level function list.
      for (const member of node.body.body) {
        if (member.type === 'MethodDefinition') {
          context.skip.add(member.value)
        }
      }
      break
  }

  for (const child of childNodes(node)) {
    walk(child, context)
  }
}

export function buildIR(ast: Program, file: IRFileInfo): IRFile {
  const context: BuildContext = {
    collectors: { functions: [], classes: [], imports: [], exports: [], variables: [] },
    skip: new Set<Node>(),
    ids: createIdFactory(),
    executableLines: new Set<number>(),
  }
  walk(ast, context)
  return {
    path: file.path,
    language: file.language,
    totalLines: ast.loc ? ast.loc.end.line : 0,
    executableLines: context.executableLines.size,
    functions: context.collectors.functions,
    classes: context.collectors.classes,
    imports: context.collectors.imports,
    exports: context.collectors.exports,
    variables: context.collectors.variables,
  }
}
