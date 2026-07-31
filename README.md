# CodeLens

Static Code Quality & Maintainability Analyzer.

CodeLens analyzes a JavaScript or TypeScript source file entirely in the
browser and reports its structure, quality signals, a weighted maintainability
score, and concrete recommendations. There is no backend and no network
access — parsing and analysis run locally, and the same input always produces
the same result.

## Features

- Paste or upload a `.js`, `.jsx`, `.ts`, or `.tsx` file
- Structural metrics: functions, classes, methods, imports, exports, variables,
  line counts, and nesting depth
- Analysis: control-flow complexity, comment coverage, TODO/FIXME/HACK markers,
  leftover `console` usage, and common security-sensitive patterns
- A weighted 0–100 score across five categories with an explained breakdown
- Prioritized recommendations derived directly from score deductions
- Charts for scores, finding severity, and recommendations (lazy-loaded)
- Export to JSON, CSV, or a printable HTML report

## Getting started

Requires Node.js 22 or newer.

```bash
npm install
npm run dev
```

Then open the printed local URL and paste or upload a source file.

## Scripts

```bash
npm run dev      # start the development server
npm run build    # type-check and build for production
npm run preview  # preview the production build
npm run lint     # lint the project
npm test         # run the test suite
```

## Usage

1. Paste source code into the editor, or upload a file.
2. Adjust the file name if needed — its extension determines the language.
3. Run the analysis to see scores, metrics, findings, and recommendations.
4. Export the results as JSON or CSV, or print an HTML report.

## Project structure

```
src/
  parser/          Source -> ESTree AST (Acorn), typed errors
  ir/              AST -> intermediate representation
  metrics/         Structural metrics over the IR
  analysis/        Complexity, comments, TODOs, console, security
  scoring/         Weighted score and deductions
  recommendations/ Recommendations derived from deductions
  hooks/           Pipeline orchestration for the UI
  components/      Presentational dashboard and charts
  export/          Pure JSON/CSV/HTML export services
  types/           Shared type definitions
  utils/           Small shared helpers
  tests/           Unit and component tests
```

## Architecture

CodeLens is a one-directional pipeline of pure, deterministic stages:

```
Source -> Parser -> IR -> Metrics -> Analysis -> Score -> Recommendations -> UI
```

The analysis core is framework-agnostic and side-effect free; the React layer
only orchestrates the pipeline and renders prepared data. See
[ARCHITECTURE.md](ARCHITECTURE.md) for details.

## Screenshots

_Screenshots will be added here._

## Known limitations

- Analyzes a single file at a time, not a whole project.
- Security detection is name-based and does not resolve scopes or aliases.
- Legacy TypeScript angle-bracket casts (`<T>value`) are not supported; use
  `value as T`.
- Comment ratio is measured per line, and the scoring weights are an opinionated
  starting point rather than an industry standard.

## Roadmap

- Multi-file and whole-project analysis
- Additional languages
- Off-main-thread analysis for very large inputs
- Saved history and trend comparisons
- Configurable scoring weights and thresholds

## License

Released under the [MIT License](LICENSE).
