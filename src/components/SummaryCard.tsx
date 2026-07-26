import type { StatGroup } from '../types/dashboard'

export function SummaryCard({ group }: { group: StatGroup }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
      <h3 className="text-sm font-semibold text-slate-200">{group.title}</h3>
      <dl className="mt-3 space-y-2">
        {group.items.map((item) => (
          <div key={item.label} className="flex justify-between text-sm">
            <dt className="text-slate-400">{item.label}</dt>
            <dd className="font-medium text-slate-100">{item.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
