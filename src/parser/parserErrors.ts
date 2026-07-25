export type ParserErrorKind = 'EmptySource' | 'UnsupportedSyntax' | 'SyntaxError'

export interface ParserErrorLocation {
  line: number
  column: number
}

export interface ParserError {
  kind: ParserErrorKind
  message: string
  location?: ParserErrorLocation
}

export function emptySource(): ParserError {
  return { kind: 'EmptySource', message: 'Source is empty.' }
}

export function unsupportedSyntax(filename: string): ParserError {
  return { kind: 'UnsupportedSyntax', message: `Unsupported file type: ${filename}` }
}

export function syntaxError(message: string, location?: ParserErrorLocation): ParserError {
  return { kind: 'SyntaxError', message, location }
}
