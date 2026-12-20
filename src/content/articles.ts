import { marked } from 'marked'
import { parse as parseYaml } from 'yaml'
import { topics } from './topics.ts'

export type Source = { title: string; url: string }

export type Article = {
  title: string
  slug: string
  topic: string
  reading_level: string
  summary: string
  sources: Source[]
  related: string[]
  /** Body HTML, without the Sources section and disclaimer. */
  html: string
  /** Plain text of the body, for search and reading time. */
  text: string
  disclaimer: string
  readingMinutes: number
}

const WORDS_PER_MINUTE = 200

const files = import.meta.glob('../../content/articles/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

function fail(path: string, message: string): never {
  throw new Error(`${path}: ${message}`)
}

function parseArticle(path: string, raw: string): Article {
  const match = raw.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if (!match) fail(path, 'missing frontmatter')

  const meta = parseYaml(match[1]) as Partial<Article>
  for (const key of ['title', 'slug', 'topic', 'reading_level', 'summary'] as const) {
    if (typeof meta[key] !== 'string' || !meta[key]) fail(path, `missing "${key}"`)
  }
  if (!Array.isArray(meta.sources) || meta.sources.length === 0) fail(path, 'missing "sources"')

  // The body ends with "## Sources" and an italic disclaimer. Sources come
  // from frontmatter, so only the disclaimer is kept from that tail.
  const [bodyMd, tail = ''] = match[2].split(/\n## Sources\n/)
  const disclaimerLine = tail
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /^\*[^*].*\*$/.test(line))
    .pop()
  if (!disclaimerLine) fail(path, 'missing italic disclaimer after "## Sources"')

  const text = bodyMd.replace(/[#*_`>]/g, ' ').replace(/\s+/g, ' ').trim()

  return {
    title: meta.title!,
    slug: meta.slug!,
    topic: meta.topic!,
    reading_level: meta.reading_level!,
    summary: meta.summary!,
    sources: meta.sources,
    related: meta.related ?? [],
    html: marked.parse(bodyMd, { async: false }),
    text,
    disclaimer: disclaimerLine.slice(1, -1),
    readingMinutes: Math.max(1, Math.round(text.split(' ').length / WORDS_PER_MINUTE)),
  }
}

const topicOrder = topics.map((t) => t.name)

export const articles: Article[] = Object.entries(files)
  .map(([path, raw]) => parseArticle(path, raw))
  .sort((a, b) => topicOrder.indexOf(a.topic) - topicOrder.indexOf(b.topic))

const bySlug = new Map(articles.map((a) => [a.slug, a]))

for (const a of articles) {
  if (!topicOrder.includes(a.topic)) fail(a.slug, `unknown topic "${a.topic}"`)
  for (const r of a.related) if (!bySlug.has(r)) fail(a.slug, `unknown related slug "${r}"`)
}

export function articleBySlug(slug: string | undefined) {
  return slug ? bySlug.get(slug) : undefined
}

export const readingLevels = [...new Set(articles.map((a) => a.reading_level))]

/** Simple keyword search over the local articles. Step 4 replaces this. */
export function searchArticles(query: string) {
  // Keep hyphens so terms like "w-4" survive; drop 1-letter words.
  const terms = query
    .toLowerCase()
    .split(/[^a-z0-9-]+/)
    .map((t) => t.replace(/^-+|-+$/g, ''))
    .filter((t) => t.length > 1)
  if (terms.length === 0) return []

  return articles
    .map((article) => {
      const title = article.title.toLowerCase()
      const summary = article.summary.toLowerCase()
      const body = article.text.toLowerCase()
      let score = 0
      for (const term of terms) {
        if (title.includes(term)) score += 5
        if (summary.includes(term)) score += 3
        score += Math.min(body.split(term).length - 1, 5)
      }
      return { article, score, snippet: snippetFor(article.text, terms) }
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
}

function snippetFor(text: string, terms: string[]) {
  const lower = text.toLowerCase()
  const hit = terms.map((t) => lower.indexOf(t)).filter((i) => i >= 0).sort((a, b) => a - b)[0]
  if (hit === undefined) return ''
  const start = Math.max(0, text.lastIndexOf(' ', hit - 60) + 1)
  const end = Math.min(text.length, hit + 160)
  return `${start > 0 ? '…' : ''}${text.slice(start, end).trim()}${end < text.length ? '…' : ''}`
}
