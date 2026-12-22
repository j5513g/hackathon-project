// Keyword search over the articles: an article shows up only if it contains
// the whole phrase or at least one of its words. Pure, so it's unit-tested.

const STOP_WORDS = new Set(
  'a an and are as at be but by can could do does for from get got has have how i if in into is it its me my of on or our should so than that the their them then there these they this to was we what when where which who why will with would you your about am im'.split(' '),
)

export type Searchable = { title: string; summary: string; text: string }

export function queryTerms(query: string) {
  const words = query
    .toLowerCase()
    .split(/[^a-z0-9-]+/)
    .map((t) => t.replace(/^-+|-+$/g, ''))
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t))
  return [...new Set(words)]
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Matches a word that starts with the term, so "tax" also finds "taxes". */
export function termPattern(terms: string[]) {
  return new RegExp(`\\b(?:${terms.map(escape).join('|')})[a-z]*`, 'gi')
}

export function searchText<T extends Searchable>(items: T[], query: string) {
  const terms = queryTerms(query)
  if (!terms.length) return []
  const phrase = terms.length > 1 ? query.trim().toLowerCase().replace(/\s+/g, ' ') : ''

  return items
    .map((item) => {
      const all = `${item.title} ${item.summary} ${item.text}`.toLowerCase()
      const matched = terms.filter((t) => termPattern([t]).test(all))
      const phraseHit = Boolean(phrase) && all.includes(phrase)
      const inTitle = terms.filter((t) => termPattern([t]).test(item.title)).length
      const hits = Math.min(all.match(termPattern(terms))?.length ?? 0, 15)
      // Whole phrase first, then articles with more of the words, then title hits.
      const score = (phraseHit ? 1000 : 0) + matched.length * 100 + inTitle * 20 + hits
      return { item, score, matched, phraseHit, snippet: snippetFor(item, phrase, terms) }
    })
    .filter((r) => r.matched.length > 0)
    .sort((a, b) => b.score - a.score)
}

function snippetFor(item: Searchable, phrase: string, terms: string[]) {
  const text = item.text
  const lower = text.toLowerCase()
  let at = phrase ? lower.indexOf(phrase) : -1
  if (at < 0) at = lower.search(termPattern(terms))
  if (at < 0) return item.summary
  const start = Math.max(0, text.lastIndexOf(' ', Math.max(0, at - 70)) + 1)
  const end = Math.min(text.length, at + 170)
  return `${start > 0 ? '…' : ''}${text.slice(start, end).trim()}${end < text.length ? '…' : ''}`
}
