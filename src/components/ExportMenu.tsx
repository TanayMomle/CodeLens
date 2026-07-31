import { composeExport } from '../export/composeExport'
import { printReport } from '../export/printReport'
import type { DashboardModel } from '../types/dashboard'
import type { ExportFile } from '../types/export'

const BUTTON_CLASS =
  'rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm font-medium text-slate-100 hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950'

function downloadFile(file: ExportFile): void {
  const blob = new Blob([file.content], { type: file.mimeType })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = file.filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

export function ExportMenu({ model }: { model: DashboardModel }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        className={BUTTON_CLASS}
        onClick={() => {
          downloadFile(composeExport(model, 'json'))
        }}
      >
        Export JSON
      </button>
      <button
        type="button"
        className={BUTTON_CLASS}
        onClick={() => {
          downloadFile(composeExport(model, 'csv'))
        }}
      >
        Export CSV
      </button>
      <button
        type="button"
        className={BUTTON_CLASS}
        onClick={() => {
          printReport(composeExport(model, 'html').content)
        }}
      >
        Print report
      </button>
    </div>
  )
}
