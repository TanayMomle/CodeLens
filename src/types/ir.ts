export type Language = 'js' | 'jsx' | 'ts' | 'tsx'

export interface Position {
  line: number
  column: number
}

export interface Location {
  start: Position
  end: Position
}

export type MethodKind = 'constructor' | 'method' | 'get' | 'set'
export type VariableKind = 'var' | 'let' | 'const' | 'using' | 'await using'
export type ExportKind = 'named' | 'default' | 'all'

export interface IRFunction {
  id: string
  name: string | null
  parameterCount: number
  async: boolean
  generator: boolean
  loc: Location
}

export interface IRMethod {
  id: string
  name: string | null
  kind: MethodKind
  static: boolean
  parameterCount: number
  async: boolean
  generator: boolean
  loc: Location
}

export interface IRClass {
  id: string
  name: string | null
  methods: IRMethod[]
  loc: Location
}

export interface IRImport {
  id: string
  source: string
  specifiers: string[]
  loc: Location
}

export interface IRExport {
  id: string
  kind: ExportKind
  names: string[]
  source: string | null
  loc: Location
}

export interface IRVariable {
  id: string
  name: string
  kind: VariableKind
  loc: Location
}

export interface IRFileInfo {
  path: string
  language: Language
}

export interface IRFile extends IRFileInfo {
  totalLines: number
  executableLines: number
  functions: IRFunction[]
  classes: IRClass[]
  imports: IRImport[]
  exports: IRExport[]
  variables: IRVariable[]
}
