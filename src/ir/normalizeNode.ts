import type {
  ArrowFunctionExpression,
  ClassDeclaration,
  ClassExpression,
  Declaration,
  ExportAllDeclaration,
  ExportDefaultDeclaration,
  ExportNamedDeclaration,
  FunctionDeclaration,
  FunctionExpression,
  ImportDeclaration,
  MethodDefinition,
  Node,
  Pattern,
  VariableDeclaration,
} from '../types/ast'
import type {
  IRClass,
  IRExport,
  IRFunction,
  IRImport,
  IRMethod,
  IRVariable,
  Location,
} from '../types/ir'

type FunctionNode = FunctionDeclaration | FunctionExpression | ArrowFunctionExpression
type ExportNode = ExportNamedDeclaration | ExportDefaultDeclaration | ExportAllDeclaration
type ClassNode = ClassDeclaration | ClassExpression

export type IdKind = 'function' | 'class' | 'method' | 'import' | 'export' | 'variable'

export interface IdFactory {
  next(kind: IdKind): string
}

export function createIdFactory(): IdFactory {
  const counters: Record<IdKind, number> = {
    function: 0,
    class: 0,
    method: 0,
    import: 0,
    export: 0,
    variable: 0,
  }
  return {
    next(kind) {
      counters[kind] += 1
      return `${kind}-${String(counters[kind]).padStart(4, '0')}`
    },
  }
}

export function toLocation(node: Node): Location {
  // parseSource always parses with `locations` enabled, so `loc` is present.
  const loc = node.loc!
  return {
    start: { line: loc.start.line, column: loc.start.column },
    end: { line: loc.end.line, column: loc.end.column },
  }
}

export function nameOf(node: Node): string | null {
  switch (node.type) {
    case 'Identifier':
      return node.name
    case 'PrivateIdentifier':
      return `#${node.name}`
    case 'Literal':
      return node.value === null ? null : String(node.value)
    default:
      return null
  }
}

export function bindingNames(pattern: Pattern): { name: string; loc: Location }[] {
  switch (pattern.type) {
    case 'Identifier':
      return [{ name: pattern.name, loc: toLocation(pattern) }]
    case 'ObjectPattern':
      return pattern.properties.flatMap((property) =>
        property.type === 'RestElement'
          ? bindingNames(property.argument)
          : bindingNames(property.value),
      )
    case 'ArrayPattern':
      return pattern.elements.flatMap((element) => (element ? bindingNames(element) : []))
    case 'AssignmentPattern':
      return bindingNames(pattern.left)
    case 'RestElement':
      return bindingNames(pattern.argument)
    default:
      return []
  }
}

export function normalizeFunction(node: FunctionNode, ids: IdFactory): IRFunction {
  const declared = node.type === 'ArrowFunctionExpression' ? null : node.id
  return {
    id: ids.next('function'),
    name: declared ? declared.name : null,
    parameterCount: node.params.length,
    async: node.async ?? false,
    generator: node.generator ?? false,
    loc: toLocation(node),
  }
}

export function normalizeMethod(node: MethodDefinition, ids: IdFactory): IRMethod {
  return {
    id: ids.next('method'),
    name: nameOf(node.key),
    kind: node.kind,
    static: node.static,
    parameterCount: node.value.params.length,
    async: node.value.async ?? false,
    generator: node.value.generator ?? false,
    loc: toLocation(node),
  }
}

export function normalizeClass(node: ClassNode, ids: IdFactory): IRClass {
  const id = ids.next('class')
  const methods = node.body.body
    .filter((member): member is MethodDefinition => member.type === 'MethodDefinition')
    .map((method) => normalizeMethod(method, ids))
  return {
    id,
    name: node.id ? node.id.name : null,
    methods,
    loc: toLocation(node),
  }
}

export function normalizeImport(node: ImportDeclaration, ids: IdFactory): IRImport {
  return {
    id: ids.next('import'),
    source: String(node.source.value),
    specifiers: node.specifiers.map((specifier) => specifier.local.name),
    loc: toLocation(node),
  }
}

export function normalizeExport(node: ExportNode, ids: IdFactory): IRExport {
  const id = ids.next('export')
  const loc = toLocation(node)
  if (node.type === 'ExportAllDeclaration') {
    const exported = node.exported ? nameOf(node.exported) : null
    return {
      id,
      kind: 'all',
      names: exported === null ? [] : [exported],
      source: String(node.source.value),
      loc,
    }
  }
  if (node.type === 'ExportDefaultDeclaration') {
    return { id, kind: 'default', names: ['default'], source: null, loc }
  }
  return {
    id,
    kind: 'named',
    names: namedExportNames(node),
    source: node.source ? String(node.source.value) : null,
    loc,
  }
}

export function normalizeVariables(node: VariableDeclaration, ids: IdFactory): IRVariable[] {
  return node.declarations.flatMap((declarator) =>
    bindingNames(declarator.id).map((binding) => ({
      id: ids.next('variable'),
      name: binding.name,
      kind: node.kind,
      loc: binding.loc,
    })),
  )
}

function namedExportNames(node: ExportNamedDeclaration): string[] {
  if (node.declaration) {
    return declarationNames(node.declaration)
  }
  return node.specifiers
    .map((specifier) => nameOf(specifier.exported))
    .filter((name): name is string => name !== null)
}

function declarationNames(declaration: Declaration): string[] {
  if (declaration.type === 'VariableDeclaration') {
    return declaration.declarations.flatMap((declarator) =>
      bindingNames(declarator.id).map((binding) => binding.name),
    )
  }
  if (declaration.type === 'FunctionDeclaration' || declaration.type === 'ClassDeclaration') {
    return declaration.id ? [declaration.id.name] : []
  }
  return []
}
