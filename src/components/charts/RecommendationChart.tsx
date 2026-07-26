import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Priority } from '../../types/recommendations'
import { ChartCard } from './ChartCard'
import type { ChartDatum } from './chartData'
import { ACCENT, PRIORITY_COLOR, TOOLTIP_STYLE } from './palette'

const AXIS_TICK = { fill: '#94a3b8', fontSize: 12 }

export function RecommendationChart({ priority, top }: { priority: ChartDatum[]; top: ChartDatum[] }) {
  return (
    <ChartCard title="Recommendations" isEmpty={top.length === 0} emptyLabel="No recommendations">
      <div className="space-y-5">
        <div role="img" aria-label="Recommendations by priority">
          <p className="mb-1 text-xs text-slate-400">By priority</p>
          <ResponsiveContainer width="100%" height={130}>
            <BarChart data={priority} margin={{ top: 4, right: 8, bottom: 0, left: -24 }}>
              <XAxis dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={false} />
              <YAxis allowDecimals={false} tick={AXIS_TICK} tickLine={false} axisLine={false} />
              <Tooltip cursor={{ fill: '#1e293b' }} contentStyle={TOOLTIP_STYLE} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {priority.map((datum) => (
                  <Cell key={datum.key} fill={PRIORITY_COLOR[datum.key as Priority]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div role="img" aria-label="Top recommendations by estimated score gain">
          <p className="mb-1 text-xs text-slate-400">Top by score gain</p>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart layout="vertical" data={top} margin={{ top: 0, right: 8, bottom: 0, left: 8 }}>
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="label"
                width={150}
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip cursor={{ fill: '#1e293b' }} contentStyle={TOOLTIP_STYLE} />
              <Bar dataKey="value" fill={ACCENT} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </ChartCard>
  )
}
