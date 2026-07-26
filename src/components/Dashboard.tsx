import { lazy, Suspense, useState } from 'react'
import { useCodeAnalysis } from '../hooks/useCodeAnalysis'
import type { DashboardModel } from '../types/dashboard'
import { EmptyState } from './EmptyState'
import { ErrorState } from './ErrorState'
import { ExportMenu } from './ExportMenu'
import { FindingCard } from './FindingCard'
import { LoadingState } from './LoadingState'
import { RecommendationCard } from './RecommendationCard'
import { ScoreCard } from './ScoreCard'
import { SummaryCard } from './SummaryCard'
import { UploadPanel } from './UploadPanel'

const DashboardCharts = lazy(() => import('./charts/DashboardCharts'))

const DEFAULT_FILENAME = 'input.tsx'

export function Dashboard() {
  const [code, setCode] = useState('')
  const [filename, setFilename] = useState(DEFAULT_FILENAME)
  const { status, model, error, analyze } = useCodeAnalysis()

  const handleUpload = (file: File) => {
    void file.text().then((text) => {
      setCode(text)
      setFilename(file.name)
    })
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight">CodeLens</h1>
          <p className="mt-1 text-slate-400">Static Code Quality &amp; Maintainability Analyzer</p>
        </header>

        <UploadPanel
          code={code}
          filename={filename}
          disabled={status === 'loading'}
          onCodeChange={setCode}
          onFilenameChange={setFilename}
          onUpload={handleUpload}
          onRun={() => {
            analyze(code, filename)
          }}
        />

        <main className="mt-8">
          {status === 'idle' && <EmptyState />}
          {status === 'loading' && <LoadingState />}
          {status === 'error' && <ErrorState message={error ?? 'Unknown error'} />}
          {status === 'success' && model && (
            <>
              <div className="mb-6 flex justify-end">
                <ExportMenu model={model} />
              </div>
              <Results model={model} />
              <Suspense
                fallback={
                  <div className="mt-8">
                    <LoadingState />
                  </div>
                }
              >
                <DashboardCharts model={model} />
              </Suspense>
            </>
          )}
        </main>
      </div>
    </div>
  )
}

function Results({ model }: { model: DashboardModel }) {
  return (
    <div className="space-y-8">
      <section aria-labelledby="scores-heading">
        <h2 id="scores-heading" className="mb-4 text-xl font-semibold">
          Scores
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <ScoreCard score={model.overall} highlight />
          {model.categories.map((category) => (
            <ScoreCard key={category.key} score={category} />
          ))}
        </div>
      </section>

      <section aria-labelledby="metrics-heading">
        <h2 id="metrics-heading" className="mb-4 text-xl font-semibold">
          Metrics
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {model.statGroups.map((group) => (
            <SummaryCard key={group.title} group={group} />
          ))}
        </div>
      </section>

      <FindingSection title="Findings" emptyLabel="No findings." findings={model.findings} />
      <FindingSection
        title="Security"
        emptyLabel="No security findings."
        findings={model.securityFindings}
      />

      <section aria-labelledby="recommendations-heading">
        <h2 id="recommendations-heading" className="mb-4 text-xl font-semibold">
          Recommendations
        </h2>
        {model.recommendations.length === 0 ? (
          <p className="text-slate-400">No recommendations.</p>
        ) : (
          <div className="space-y-3">
            {model.recommendations.map((recommendation) => (
              <RecommendationCard key={recommendation.id} recommendation={recommendation} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function FindingSection({
  title,
  emptyLabel,
  findings,
}: {
  title: string
  emptyLabel: string
  findings: DashboardModel['findings']
}) {
  const headingId = `${title.toLowerCase()}-heading`
  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="mb-4 text-xl font-semibold">
        {title}
      </h2>
      {findings.length === 0 ? (
        <p className="text-slate-400">{emptyLabel}</p>
      ) : (
        <div className="space-y-3">
          {findings.map((finding) => (
            <FindingCard key={finding.id} finding={finding} />
          ))}
        </div>
      )}
    </section>
  )
}
