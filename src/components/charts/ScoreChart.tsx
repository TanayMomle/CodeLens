import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from 'recharts'
import type { ScoreBand } from '../../types/dashboard'
import { ChartCard } from './ChartCard'
import { BAND_COLOR } from './palette'

export function ScoreChart({ score, band }: { score: number; band: ScoreBand }) {
  return (
    <ChartCard title="Overall score">
      <div
        className="relative"
        style={{ height: 200 }}
        role="img"
        aria-label={`Overall score ${score} out of 100`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            data={[{ value: score }]}
            innerRadius="72%"
            outerRadius="100%"
            startAngle={90}
            endAngle={-270}
          >
            <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
            <RadialBar dataKey="value" background cornerRadius={8} fill={BAND_COLOR[band]} />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="text-3xl font-semibold text-slate-100">{score}</span>
        </div>
      </div>
    </ChartCard>
  )
}
