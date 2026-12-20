// Shared by the browser bundle and the server ingest script. Keep it free of
// Vite- and DOM-only APIs.
import { parse as parseYaml } from 'yaml'

export type Source = { title: string; url: string }

export type ArticleMeta = {
  title: string
  slug: string
  topic: string
  reading_level: string
  summary: string
  sources: Source[]
  related: string[]
}

export type ParsedArticle = ArticleMeta & {
  /** Markdown body, without the Sources section and disclaimer. */
  bodyMd: string
  disclaimer: string
}

function fail(path: string, message: string): never {
  throw new Error(`${path}: ${message}`)
}

export function parseArticleSource(path: string, raw: string): ParsedArticle {
  const match = raw.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if (!match) fail(path, 'missing frontmatter')

  const meta = parseYaml(match[1]) as Partial<ArticleMeta>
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

  return {
    title: meta.title!,
    slug: meta.slug!,
    topic: meta.topic!,
    reading_level: meta.reading_level!,
    summary: meta.summary!,
    sources: meta.sources,
    related: meta.related ?? [],
    bodyMd: bodyMd.trim(),
    disclaimer: disclaimerLine.slice(1, -1),
  }
}

/** Markdown to plain text, good enough for search and word counts. */
export function markdownToText(md: string) {
  return md.replace(/[#*_`>]/g, ' ').replace(/\s+/g, ' ').trim()
}
