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
  IRAssignment,
  IRCall,
  IRClass,
  IRControlFlow,
  IRExport,
  IRFunction,
  IRImport,
  IRLogicalOperator,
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

export function classifyControlFlow(node: Node, parent: Node | null): IRControlFlow | null {
  switch (node.type) {
    case 'IfStatement': {
      const isElseIf = parent !== null && parent.type === 'IfStatement' && parent.alternate === node
      return { kind: isElseIf ? 'else-if' : 'if', loc: toLocation(node) }
    }
    case 'SwitchCase':
      return node.test === null ? null : { kind: 'switch-case', loc: toLocation(node) }
    case 'ForStatement':
      return { kind: 'for', loc: toLocation(node) }
    case 'ForInStatement':
      return { kind: 'for-in', loc: toLocation(node) }
    case 'ForOfStatement':
      return { kind: 'for-of', loc: toLocation(node) }
    case 'WhileStatement':
      return { kind: 'while', loc: toLocation(node) }
    case 'DoWhileStatement':
      return { kind: 'do-while', loc: toLocation(node) }
    case 'CatchClause':
      return { kind: 'catch', loc: toLocation(node) }
    default:
      return null
  }
}

export function classifyLogical(node: Node): IRLogicalOperator | null {
  if (node.type !== 'LogicalExpression') {
    return null
  }
  switch (node.operator) {
    case '&&':
      return { operator: 'and', loc: toLocation(node) }
    case '||':
      return { operator: 'or', loc: toLocation(node) }
    case '??':
      return { operator: 'nullish', loc: toLocation(node) }
    default:
      return null
  }
}

export function classifyCall(node: Node): IRCall | null {
  if (node.type !== 'CallExpression' && node.type !== 'NewExpression') {
    return null
  }
  return { callee: staticName(node.callee), loc: toLocation(node) }
}

export function classifyAssignment(node: Node): IRAssignment | null {
  if (node.type !== 'AssignmentExpression') {
    return null
  }
  const { left } = node
  if (left.type === 'MemberExpression' && !left.computed && left.property.type === 'Identifier') {
    return { property: left.property.name, loc: toLocation(node) }
  }
  return null
}

function staticName(node: Node): string | null {
  if (node.type === 'Identifier') {
    return node.name
  }
  if (node.type === 'MemberExpression' && !node.computed && node.property.type === 'Identifier') {
    const object = staticName(node.object)
    return object === null ? null : `${object}.${node.property.name}`
  }
  return null
}
