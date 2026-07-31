# Architecture

CodeLens is a client-side, offline-first analyzer built as a one-directional
pipeline. Each stage is a pure function of its input, so the whole analysis is
deterministic: the same source and configuration always produce the same result.

## Pipeline

```
Source
  -> Parser        parseSource: source -> ESTree AST (+ collected comments)
  -> IR            buildIR: AST -> intermediate representation
  -> Metrics       composeMetrics: IR -> structural metrics
  -> Analysis      composeAnalysis: IR + metrics -> findings and summaries
  -> Score         composeScore: metrics + analysis -> weighted score
  -> Recommendations composeRecommendations: score + analysis -> guidance
  -> UI            hook builds a dashboard model; components render it
```

## Layers

- **Parser (`src/parser`)** — Wraps Acorn (with the TypeScript and JSX plugin)
  and returns an ESTree-compatible AST behind our own types, so Acorn stays
  contained. Failures are returned as typed errors, never thrown or logged.
- **IR (`src/ir`)** — Walks the AST once and produces a flat intermediate
  representation: declarations with stable ids and source locations, plus the
  raw facts later stages need (control flow, logical operators, comments, calls,
  assignments). Downstream stages read only the IR, never the AST.
- **Metrics (`src/metrics`)** — Pure structural measurements over the IR
  (counts, function length, nesting depth, line counts).
- **Analysis (`src/analysis`)** — Complexity, branch, loop, and comment
  summaries plus TODO, console, and security findings. Consumes only the IR and
  the metric result.
- **Scoring (`src/scoring`)** — A weighted model whose thresholds, weights, and
  penalties live entirely in `config.ts`. Each category starts at 100 and
  subtracts explicit deductions; the overall score is their weighted average.
- **Recommendations (`src/recommendations`)** — Maps each scoring deduction to a
  concrete recommendation with a priority and the deduction's penalty as the
  estimated score gain.
- **UI (`src/hooks`, `src/components`)** — `useCodeAnalysis` runs the pipeline
  and prepares a dashboard model. Components are presentational and compute
  nothing. Charts are lazy-loaded so the chart library ships in a separate chunk.
- **Export (`src/export`)** — Pure services turn the dashboard model into a
  JSON, CSV, or printable HTML file. Browser side-effects (download, print) are
  isolated in the UI layer.

## Principles

- **Deterministic** — no randomness, no timestamps in output; results are
  reproducible.
- **Immutable output** — each compose stage deep-freezes its result.
- **Separation of concerns** — measurement, scoring, and presentation are
  distinct stages with typed boundaries.
- **Offline and client-side only** — no backend, storage, or network calls.
