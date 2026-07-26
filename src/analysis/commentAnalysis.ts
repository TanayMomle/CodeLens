import type { IRComment, IRFile } from '../types/ir'
import type { MetricResult } from '../types/metrics'
import type { CommentSummary } from '../types/analysis'

export function commentAnalysis(ir: IRFile, metrics: MetricResult): CommentSummary {
  const total = ir.comments.length
  const documentation = ir.comments.filter(isDocumentation).length
  const commentLines = countCommentLines(ir.comments)
  const { totalLines } = metrics.file
  const ratio = totalLines === 0 ? 0 : Math.round((commentLines / totalLines) * 100) / 100
  return { total, documentation, ratio }
}

function isDocumentation(comment: IRComment): boolean {
  return comment.kind === 'block' && comment.value.trimStart().startsWith('*')
}

function countCommentLines(comments: readonly IRComment[]): number {
  const lines = new Set<number>()
  for (const comment of comments) {
    for (let line = comment.loc.start.line; line <= comment.loc.end.line; line += 1) {
      lines.add(line)
    }
  }
  return lines.size
}
