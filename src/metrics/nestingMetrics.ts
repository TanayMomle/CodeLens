import type { IRFile, Location, Position } from '../types/ir'

// The Phase 1 IR is flat, so declaration nesting is recovered from source-location
// containment: a scope's depth is the number of function/method scopes that
// strictly enclose it. A file with no nesting has depth 0.
export function maxNestingDepth(ir: IRFile): number {
  const scopes: Location[] = [
    ...ir.functions.map((fn) => fn.loc),
    ...ir.classes.flatMap((cls) => cls.methods.map((method) => method.loc)),
  ]

  let maximum = 0
  for (let inner = 0; inner < scopes.length; inner += 1) {
    let enclosing = 0
    for (let outer = 0; outer < scopes.length; outer += 1) {
      if (inner !== outer && contains(scopes[outer], scopes[inner])) {
        enclosing += 1
      }
    }
    if (enclosing > maximum) {
      maximum = enclosing
    }
  }
  return maximum
}

function contains(outer: Location, inner: Location): boolean {
  const startsAtOrBefore = comparePosition(outer.start, inner.start) <= 0
  const endsAtOrAfter = comparePosition(inner.end, outer.end) <= 0
  const strictlyLarger =
    comparePosition(outer.start, inner.start) < 0 || comparePosition(inner.end, outer.end) < 0
  return startsAtOrBefore && endsAtOrAfter && strictlyLarger
}

function comparePosition(a: Position, b: Position): number {
  return a.line - b.line || a.column - b.column
}
