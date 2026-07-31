import type { Priority, Recommendation } from '../types/recommendations'
import { capitalize } from '../utils/format'

const PRIORITY_CLASS: Record<Priority, string> = {
  critical: 'bg-red-500/15 text-red-300',
  high: 'bg-orange-500/15 text-orange-300',
  medium: 'bg-amber-500/15 text-amber-300',
  low: 'bg-slate-500/15 text-slate-300',
}

export function RecommendationCard({ recommendation }: { recommendation: Recommendation }) {
  return (
    <article className="rounded-lg border border-slate-800 bg-slate-900 p-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 break-words font-medium text-slate-100">{recommendation.title}</h3>
        <span
          className={`shrink-0 rounded px-2 py-0.5 text-xs font-medium ${
            PRIORITY_CLASS[recommendation.priority]
          }`}
        >
          {capitalize(recommendation.priority)}
        </span>
      </div>
      <p className="mt-1 text-xs text-slate-500">
        {capitalize(recommendation.category)} · +{recommendation.estimatedScoreGain} potential
      </p>
      <p className="mt-2 text-sm text-slate-300">{recommendation.description}</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-400">
        {recommendation.actionItems.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-slate-500">{recommendation.evidence}</p>
    </article>
  )
}
