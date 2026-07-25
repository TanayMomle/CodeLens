// The parser produces an ESTree-compatible AST. The rest of the codebase depends
// on these re-exported types rather than importing Acorn, so the parser stack
// stays contained within src/parser and src/ir.
export type {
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
  Program,
  VariableDeclaration,
} from 'estree'
