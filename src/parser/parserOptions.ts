import type { Options } from 'acorn'
import type { Language } from '../types/ir'

export const ACORN_OPTIONS: Options = {
  sourceType: 'module',
  ecmaVersion: 'latest',
  locations: true,
}

export function fileExtension(filename: string): string {
  const lastSlash = Math.max(filename.lastIndexOf('/'), filename.lastIndexOf('\\'))
  const lastDot = filename.lastIndexOf('.')
  if (lastDot <= lastSlash + 1) return ''
  return filename.slice(lastDot).toLowerCase()
}

export function resolveLanguage(filename: string): Language | null {
  switch (fileExtension(filename)) {
    case '.ts':
    case '.mts':
    case '.cts':
      return 'ts'
    case '.tsx':
      return 'tsx'
    case '.jsx':
      return 'jsx'
    case '.js':
    case '.mjs':
    case '.cjs':
      return 'js'
    default:
      return null
  }
}
