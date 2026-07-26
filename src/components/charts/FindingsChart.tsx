import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { Severity } from '../../types/analysis'
import { ChartCard } from './ChartCard'
import type { ChartDatum } from './chartData'
import { SEVERITY_COLOR, TOOLTIP_STYLE } from './palette'

export function FindingsChart({ data }: { data: ChartDatum[] }) {
  const total = data.reduce((sum, datum) => sum + datum.value, 0)
  return (
    <ChartCard title="Finding severity" isEmpty={total === 0} emptyLabel="No findings">
      <div role="img" aria-label="Finding severity distribution">
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="label" innerRadius="55%" outerRadius="80%" paddingAngle={2}>
              {data.map((datum) => (
                <Cell key={datum.key} fill={SEVERITY_COLOR[datum.key as Severity]} />
              ))}
            </Pie>
            <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}
