export function EmptyState() {
  return (
    <div className="rounded-lg border border-dashed border-slate-800 bg-slate-900/50 p-8 text-center">
      <h2 className="text-lg font-medium text-slate-200">No analysis yet</h2>
      <p className="mt-1 text-sm text-slate-400">
        Paste or upload source code, then run the analysis.
      </p>
    </div>
  )
}
