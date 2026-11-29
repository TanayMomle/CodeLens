import { describe, expect, it } from 'vitest'
import { composeExport } from '../../export/composeExport'
import { csvExport } from '../../export/csvExport'
import { htmlExport } from '../../export/htmlExport'
import { jsonExport } from '../../export/jsonExport'
import type { Finding } from '../../types/analysis'
import type { DashboardModel } from '../../types/dashboard'
import type { Recommendation } from '../../types/recommendations'

const DANGEROUS = 'He said "hi", then <script>alert(1)</script>'

const finding = (): Finding => ({
  id: 'security-0001',
  category: 'security',
  rule: 'eval',
  severity: 'high',
  location: { start: { line: 4, column: 0 }, end: { line: 4, column: 4 } },
  evidence: DANGEROUS,
})

const recommendation = (): Recommendation => ({
  id: 'recommendation-0001',
  rule: 'security-high',
  title: 'Remove eval',
  description: 'description',
  category: 'security',
  priority: 'high',
  estimatedScoreGain: 40,
  evidence: 'evidence',
  actionItems: ['first action', 'second action'],
})

const model = (overrides: Partial<DashboardModel> = {}): DashboardModel => ({
  overall: { key: 'overall', label: 'Overall', score: 88, band: 'good' },
  categories: [{ key: 'security', label: 'Security', score: 60, band: 'fair', weight: 15 }],
  statGroups: [
    { title: 'Repository', items: [{ label: 'Functions', value: '1' }, { label: 'Total lines', value: '6' }] },
  ],
  findings: [],
  securityFindings: [finding()],
  recommendations: [recommendation()],
  ...overrides,
})

describe('jsonExport', () => {
  it('produces pretty, deterministic, parseable JSON', () => {
    const file = jsonExport(model())
    expect(file.filename).toBe('codelens-report.json')
    expect(file.mimeType).toContain('application/json')
    expect(file.content).toContain('\n  ')
    const parsed = JSON.parse(file.content)
    expect(parsed.overall.score).toBe(88)
    expect(parsed.recommendations[0].estimatedScoreGain).toBe(40)
    expect(parsed.securityFindings[0].evidence).toBe(DANGEROUS)
    expect(jsonExport(model()).content).toBe(file.content)
  })
})

describe('csvExport', () => {
  it('uses raw numbers and escapes commas and quotes', () => {
    const file = csvExport(model())
    expect(file.filename).toBe('codelens-report.csv')
    expect(file.content).toContain('Overall,Overall,88')
    expect(file.content).toContain('"He said ""hi"", then <script>alert(1)</script>"')
    expect(csvExport(model()).content).toBe(file.content)
  })

  it('neutralizes formula-like text cells and quotes carriage returns', () => {
    const formula = { ...finding(), evidence: '=HYPERLINK("http://x","y")' }
    const atSign = { ...finding(), evidence: '@SUM(A1)' }
    const carriage = { ...finding(), evidence: 'a\rb' }
    const content = csvExport(model({ securityFindings: [formula, atSign, carriage] })).content
    expect(content).toContain(`"'=HYPERLINK(""http://x"",""y"")"`)
    expect(content).toContain(",'@SUM(A1)")
    expect(content).toContain('"a\rb"')
    expect(content).toContain('Category,Security,60,15')
  })
})

describe('htmlExport', () => {
  it('produces self-contained HTML with escaped content', () => {
    const file = htmlExport(model())
    expect(file.filename).toBe('codelens-report.html')
    expect(file.content.startsWith('<!doctype html>')).toBe(true)
    expect(file.content).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(file.content).not.toContain('<script>alert(1)')
    expect(file.content).not.toMatch(/https?:\/\//)
    expect(htmlExport(model()).content).toBe(file.content)
  })
})

describe('composeExport', () => {
  it('dispatches by format', () => {
    expect(composeExport(model(), 'json').mimeType).toContain('json')
    expect(composeExport(model(), 'csv').mimeType).toContain('csv')
    expect(composeExport(model(), 'html').mimeType).toContain('html')
  })
})
