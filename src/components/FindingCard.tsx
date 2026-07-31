import type { Finding, Severity } from '../types/analysis'
import { capitalize } from '../utils/format'

const SEVERITY_CLASS: Record<Severity, string> = {
  high: 'bg-red-500/15 text-red-300',
  medium: 'bg-amber-500/15 text-amber-300',
  low: 'bg-slate-500/15 text-slate-300',
}

export function FindingCard({ finding }: { finding: Finding }) {
  return (
    <article className="rounded-lg border border-slate-800 bg-slate-900 p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0 break-all font-mono text-sm text-slate-100">{finding.rule}</span>
        <span
          className={`shrink-0 rounded px-2 py-0.5 text-xs font-medium ${SEVERITY_CLASS[finding.severity]}`}
        >
          {capitalize(finding.severity)}
        </span>
      </div>
      <p className="mt-2 text-sm text-slate-300">{finding.evidence}</p>
      <p className="mt-1 text-xs text-slate-500">Line {finding.location.start.line}</p>
    </article>
  )
}
