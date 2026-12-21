export type Citation = { n: number; title: string; url: string; slug?: string }
export type CitationSource = Omit<Citation, 'n'>

const MARKER = /\s*\[(\d+(?:\s*,\s*\d+)*)\]/g

/**
 * Turns the model's passage numbers into a clean source list: drops numbers
 * that don't exist, merges passages from the same source, and renumbers from 1.
 */
export function resolveCitations(text: string, sources: CitationSource[]) {
  const citations: Citation[] = []
  const clean = text.replace(MARKER, (_, list: string) => {
    const numbers = new Set<number>()
    for (const raw of list.split(',')) {
      const source = sources[Number(raw) - 1]
      if (!source) continue
      let citation = citations.find((c) => c.url === source.url)
      if (!citation) {
        citation = { n: citations.length + 1, ...source }
        citations.push(citation)
      }
      numbers.add(citation.n)
    }
    return numbers.size ? ` ${[...numbers].map((n) => `[${n}]`).join('')}` : ''
  })
  return { text: clean.trim(), citations }
}
