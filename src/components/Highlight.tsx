import type { ReactElement } from 'react'
import { termPattern } from '../content/textSearch.ts'

/** Wraps the search words in <mark>. Builds elements, never raw HTML. */
export function Highlight({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return text
  const pattern = termPattern(terms)
  const parts: (string | ReactElement)[] = []
  let last = 0
  for (const m of text.matchAll(pattern)) {
    parts.push(text.slice(last, m.index), <mark key={m.index}>{m[0]}</mark>)
    last = m.index + m[0].length
  }
  parts.push(text.slice(last))
  return parts
}
