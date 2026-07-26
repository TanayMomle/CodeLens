import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { scoreBand } from '../../utils/format'
import { ChartCard } from './ChartCard'
import type { ChartDatum } from './chartData'
import { BAND_COLOR, TOOLTIP_STYLE } from './palette'

const AXIS_TICK = { fill: '#94a3b8', fontSize: 12 }

export function CategoryChart({ data }: { data: ChartDatum[] }) {
  return (
    <ChartCard title="Category scores">
      <div role="img" aria-label="Category scores">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={false} />
            <YAxis domain={[0, 100]} tick={AXIS_TICK} tickLine={false} axisLine={false} />
            <Tooltip cursor={{ fill: '#1e293b' }} contentStyle={TOOLTIP_STYLE} />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {data.map((datum) => (
                <Cell key={datum.key} fill={BAND_COLOR[scoreBand(datum.value)]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}
