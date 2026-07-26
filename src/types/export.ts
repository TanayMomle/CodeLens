export type ExportFormat = 'json' | 'csv' | 'html'

export interface ExportFile {
  filename: string
  mimeType: string
  content: string
}
