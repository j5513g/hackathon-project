import { marked } from 'marked'
import { markdownToText, parseArticleSource, type ParsedArticle } from './parse.ts'
import { topics } from './topics.ts'

export type { Source } from './parse.ts'

export type Article = Omit<ParsedArticle, 'bodyMd'> & {
  /** Body HTML, without the Sources section and disclaimer. */
  html: string
  /** Plain text of the body, for search and reading time. */
  text: string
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
  const { bodyMd, ...meta } = parseArticleSource(path, raw)
  const text = markdownToText(bodyMd)
  return {
    ...meta,
    html: marked.parse(bodyMd, { async: false }),
    text,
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
