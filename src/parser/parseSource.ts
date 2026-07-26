import { Parser, type Comment } from 'acorn'
import tsPlugin from 'acorn-typescript'
import type { Program } from '../types/ast'
import type { IRComment, Language } from '../types/ir'
import { ACORN_OPTIONS, resolveLanguage } from './parserOptions'
import { emptySource, syntaxError, unsupportedSyntax, type ParserError } from './parserErrors'

// acorn-typescript bundles its own Acorn type definitions, which don't structurally
// match the installed Acorn's `extend` signature; bridge the plugin type across.
const TSParser = Parser.extend(tsPlugin() as unknown as Parameters<typeof Parser.extend>[0])

export type ParseResult =
  | { ok: true; ast: Program; language: Language; comments: IRComment[] }
  | { ok: false; error: ParserError }

export function parseSource(code: string, filename: string): ParseResult {
  const language = resolveLanguage(filename)
  if (language === null) {
    return { ok: false, error: unsupportedSyntax(filename) }
  }
  if (code.trim().length === 0) {
    return { ok: false, error: emptySource() }
  }
  try {
    const collected: Comment[] = []
    const ast = TSParser.parse(code, {
      ...ACORN_OPTIONS,
      onComment: collected,
    }) as unknown as Program
    return { ok: true, ast, language, comments: collected.map(toComment) }
  } catch (error) {
    return { ok: false, error: toSyntaxError(error) }
  }
}

function toComment(comment: Comment): IRComment {
  const loc = comment.loc!
  return {
    kind: comment.type === 'Block' ? 'block' : 'line',
    value: comment.value,
    loc: {
      start: { line: loc.start.line, column: loc.start.column },
      end: { line: loc.end.line, column: loc.end.column },
    },
  }
}

function toSyntaxError(error: unknown): ParserError {
  if (error instanceof SyntaxError) {
    const { loc } = error as SyntaxError & { loc?: ParserError['location'] }
    return syntaxError(error.message, loc)
  }
  return syntaxError(error instanceof Error ? error.message : String(error))
}
