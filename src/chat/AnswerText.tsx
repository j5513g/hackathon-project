import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Citation } from '../api.ts'

export function CitationLink({ citation, children }: { citation: Citation; children: ReactNode }) {
  return citation.slug ? (
    <Link to={citation.url}>{children}</Link>
  ) : (
    <a href={citation.url} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}

/**
 * Renders the few formats the assistant may use: paragraphs, "- " lists,
 * **bold** and [1] citations. Builds elements, never raw HTML.
 */
export function AnswerText({ text, citations }: { text: string; citations: Citation[] }) {
  const inline = (line: string) =>
    line.split(/(\*\*[^*]+\*\*|\s*\[\d+\])/).map((part, i) => {
      if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>
      const n = part.match(/^\s*\[(\d+)\]$/)?.[1]
      const citation = n && citations.find((c) => c.n === Number(n))
      if (!citation) return part
      return (
        <sup key={i} className="cite">
          <CitationLink citation={citation}>
            <span className="visually-hidden">Source </span>
            {n}
          </CitationLink>
        </sup>
      )
    })

  const blocks: { list: boolean; lines: string[] }[] = []
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    const list = /^[-*•] /.test(line)
    const last = blocks.at(-1)
    if (list && last?.list) last.lines.push(line.slice(2))
    else blocks.push({ list, lines: [list ? line.slice(2) : line] })
  }
  return blocks.map((b, i) =>
    b.list ? (
      <ul key={i}>
        {b.lines.map((line, j) => (
          <li key={j}>{inline(line)}</li>
        ))}
      </ul>
    ) : (
      <p key={i}>{inline(b.lines[0])}</p>
    ),
  )
}
