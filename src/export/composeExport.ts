import type { DashboardModel } from '../types/dashboard'
import type { ExportFile, ExportFormat } from '../types/export'
import { csvExport } from './csvExport'
import { htmlExport } from './htmlExport'
import { jsonExport } from './jsonExport'

export function composeExport(model: DashboardModel, format: ExportFormat): ExportFile {
  switch (format) {
    case 'json':
      return jsonExport(model)
    case 'csv':
      return csvExport(model)
    case 'html':
      return htmlExport(model)
  }
}
