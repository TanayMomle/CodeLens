export interface RepositoryMetrics {
  readonly functions: number
  readonly classes: number
  readonly methods: number
  readonly imports: number
  readonly exports: number
  readonly variables: number
}

export interface FunctionMetrics {
  readonly total: number
  readonly averageLength: number
  readonly maximumLength: number
}

export interface ClassMetrics {
  readonly total: number
  readonly averageMethods: number
  readonly maximumMethods: number
}

export interface CountMetric {
  readonly count: number
}

export interface NestingMetrics {
  readonly maximumDepth: number
}

export interface FileMetrics {
  readonly totalLines: number
  readonly executableLines: number
}

export interface MetricResult {
  readonly repository: RepositoryMetrics
  readonly functions: FunctionMetrics
  readonly classes: ClassMetrics
  readonly imports: CountMetric
  readonly exports: CountMetric
  readonly variables: CountMetric
  readonly nesting: NestingMetrics
  readonly file: FileMetrics
}
