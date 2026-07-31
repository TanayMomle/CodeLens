import { type ReactNode } from 'react'

interface ChartCardProps {
  title: string
  isEmpty?: boolean
  emptyLabel?: string
  children: ReactNode
}

export function ChartCard({ title, isEmpty = false, emptyLabel = 'No data', children }: ChartCardProps) {
  return (
    <div className="min-w-0 rounded-lg border border-slate-800 bg-slate-900 p-4">
      <h3 className="mb-3 text-sm font-semibold text-slate-200">{title}</h3>
      {isEmpty ? (
        <p className="py-10 text-center text-sm text-slate-400">{emptyLabel}</p>
      ) : (
        children
      )}
    </div>
  )
}
