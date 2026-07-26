import type { ScoreBand, ScoreView } from '../types/dashboard'
import { capitalize } from '../utils/format'

const BAND_CLASS: Record<ScoreBand, string> = {
  excellent: 'text-emerald-400',
  good: 'text-lime-400',
  fair: 'text-amber-400',
  poor: 'text-red-400',
}

export function ScoreCard({ score, highlight = false }: { score: ScoreView; highlight?: boolean }) {
  return (
    <div
      className={`rounded-lg border border-slate-800 bg-slate-900 p-4 ${
        highlight ? 'ring-1 ring-indigo-500/40' : ''
      }`}
    >
      <div className="flex items-baseline justify-between">
        <span className="text-sm text-slate-300">{score.label}</span>
        {typeof score.weight === 'number' && (
          <span className="text-xs text-slate-500">{score.weight}%</span>
        )}
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <span className={`text-3xl font-semibold ${BAND_CLASS[score.band]}`}>{score.score}</span>
        <span className="text-sm text-slate-500">/ 100</span>
      </div>
      <p className="mt-1 text-xs text-slate-400">{capitalize(score.band)}</p>
    </div>
  )
}
