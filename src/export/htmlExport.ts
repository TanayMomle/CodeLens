import type { Finding } from '../types/analysis'
import type { DashboardModel } from '../types/dashboard'
import type { ExportFile } from '../types/export'
import { capitalize } from '../utils/format'

export function htmlExport(model: DashboardModel): ExportFile {
  return {
    filename: 'codelens-report.html',
    mimeType: 'text/html;charset=utf-8',
    content: renderDocument(model),
  }
}

const STYLE = `
*{box-sizing:border-box}
body{font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#0f172a;background:#fff;margin:0;padding:32px;line-height:1.5}
header{border-bottom:2px solid #e2e8f0;padding-bottom:16px;margin-bottom:24px}
h1{margin:0;font-size:24px}
header p{margin:4px 0 0;color:#64748b}
h2{font-size:18px;margin:28px 0 12px}
h3{font-size:14px;margin:0 0 8px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px}
.card{border:1px solid #e2e8f0;border-radius:8px;padding:12px}
.score{display:flex;flex-direction:column;gap:4px}
.score .label{color:#64748b;font-size:13px}
.score .value{font-size:28px;font-weight:600}
.band{font-size:12px}
.band-excellent{color:#059669}.band-good{color:#65a30d}.band-fair{color:#d97706}.band-poor{color:#dc2626}
table{width:100%;border-collapse:collapse;font-size:13px}
td,th{text-align:left;padding:4px 6px;border-bottom:1px solid #f1f5f9}
.num{text-align:right;font-variant-numeric:tabular-nums}
.tag{border-radius:4px;padding:1px 6px;font-size:12px}
.sev-high,.pri-critical{background:#fee2e2;color:#b91c1c}
.sev-medium,.pri-high{background:#ffedd5;color:#c2410c}
.pri-medium{background:#fef3c7;color:#b45309}
.sev-low,.pri-low{background:#f1f5f9;color:#475569}
.rec{margin-bottom:12px}
.rec-head{display:flex;justify-content:space-between;gap:12px}
.meta{color:#64748b;font-size:12px;margin:4px 0}
.evidence{color:#94a3b8;font-size:12px;margin-top:6px}
.empty{color:#94a3b8}
@media print{body{padding:0}.card,.rec{break-inside:avoid}}
`

function renderDocument(model: DashboardModel): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>CodeLens Report</title>
<style>${STYLE}</style>
</head>
<body>
<header><h1>CodeLens</h1><p>Static Code Quality &amp; Maintainability Analyzer</p></header>
<main>
${scoresSection(model)}
${metricsSection(model)}
${findingsSection('Findings', model.findings)}
${findingsSection('Security', model.securityFindings)}
${recommendationsSection(model)}
</main>
</body>
</html>`
}

function scoreCard(label: string, score: number, band: string): string {
  return `<div class="card score"><span class="label">${esc(label)}</span><span class="value">${esc(score)}</span><span class="band band-${esc(band)}">${esc(capitalize(band))}</span></div>`
}

function scoresSection(model: DashboardModel): string {
  const cards = [
    scoreCard(model.overall.label, model.overall.score, model.overall.band),
    ...model.categories.map((category) => scoreCard(category.label, category.score, category.band)),
  ].join('')
  return `<section><h2>Scores</h2><div class="grid">${cards}</div></section>`
}

function metricsSection(model: DashboardModel): string {
  const groups = model.statGroups
    .map((group) => {
      const rows = group.items
        .map((item) => `<tr><td>${esc(item.label)}</td><td class="num">${esc(item.value)}</td></tr>`)
        .join('')
      return `<div class="card"><h3>${esc(group.title)}</h3><table>${rows}</table></div>`
    })
    .join('')
  return `<section><h2>Metrics</h2><div class="grid">${groups}</div></section>`
}

function findingsSection(title: string, findings: readonly Finding[]): string {
  if (findings.length === 0) {
    return `<section><h2>${esc(title)}</h2><p class="empty">No ${esc(title.toLowerCase())}.</p></section>`
  }
  const rows = findings
    .map(
      (finding) =>
        `<tr><td>${esc(finding.rule)}</td><td><span class="tag sev-${esc(finding.severity)}">${esc(capitalize(finding.severity))}</span></td><td>${esc(finding.location.start.line)}</td><td>${esc(finding.evidence)}</td></tr>`,
    )
    .join('')
  return `<section><h2>${esc(title)}</h2><table><thead><tr><th>Rule</th><th>Severity</th><th>Line</th><th>Evidence</th></tr></thead><tbody>${rows}</tbody></table></section>`
}

function recommendationsSection(model: DashboardModel): string {
  if (model.recommendations.length === 0) {
    return `<section><h2>Recommendations</h2><p class="empty">No recommendations.</p></section>`
  }
  const items = model.recommendations
    .map((recommendation) => {
      const actions = recommendation.actionItems.map((item) => `<li>${esc(item)}</li>`).join('')
      return `<div class="card rec"><div class="rec-head"><strong>${esc(recommendation.title)}</strong><span class="tag pri-${esc(recommendation.priority)}">${esc(capitalize(recommendation.priority))}</span></div><p class="meta">${esc(capitalize(recommendation.category))} &middot; +${esc(recommendation.estimatedScoreGain)} potential</p><p>${esc(recommendation.description)}</p><ul>${actions}</ul><p class="evidence">${esc(recommendation.evidence)}</p></div>`
    })
    .join('')
  return `<section><h2>Recommendations</h2>${items}</section>`
}

const ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

function esc(value: string | number): string {
  return String(value).replace(/[&<>"']/g, (character) => ENTITIES[character])
}
