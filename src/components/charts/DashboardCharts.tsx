import type { DashboardModel } from '../../types/dashboard'
import { CategoryChart } from './CategoryChart'
import { categoryData, priorityData, severityData, topRecommendationData } from './chartData'
import { FindingsChart } from './FindingsChart'
import { RecommendationChart } from './RecommendationChart'
import { ScoreChart } from './ScoreChart'

export default function DashboardCharts({ model }: { model: DashboardModel }) {
  return (
    <section aria-labelledby="visualizations-heading" className="mt-8">
      <h2 id="visualizations-heading" className="mb-4 text-xl font-semibold">
        Visualizations
      </h2>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ScoreChart score={model.overall.score} band={model.overall.band} />
        <CategoryChart data={categoryData(model)} />
        <FindingsChart data={severityData(model)} />
        <RecommendationChart priority={priorityData(model)} top={topRecommendationData(model)} />
      </div>
    </section>
  )
}
