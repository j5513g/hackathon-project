// Shared by the server (ingest) and the Sources page.
import { parse as parseYaml } from 'yaml'
import { isAllowedUrl } from './allowlist.ts'
import type { Source } from './parse.ts'

export type KnowledgeSource = Source & { citedBy?: string }

/**
 * The assistant's library: every allowlisted source cited under an article,
 * then the extra pages in content/knowledge-sources.yaml. Duplicates and
 * non-allowlisted links are dropped.
 */
export function buildKnowledgeSources(
  articles: { title: string; sources: Source[] }[],
  yamlText: string,
): KnowledgeSource[] {
  const extra = (parseYaml(yamlText) ?? []) as Source[]
  const all: KnowledgeSource[] = [
    ...articles.flatMap((a) => a.sources.map((s) => ({ ...s, citedBy: a.title }))),
    ...extra,
  ]
  const seen = new Set<string>()
  return all.filter((s) => {
    if (typeof s?.url !== 'string' || typeof s.title !== 'string' || !isAllowedUrl(s.url) || seen.has(s.url)) return false
    seen.add(s.url)
    return true
  })
}

export type ReadingLink = { title: string; url: string; about: string }

/** Link-only pages from content/further-reading.yaml. They are never fetched. */
export function parseReadingLinks(yamlText: string): ReadingLink[] {
  const links = (parseYaml(yamlText) ?? []) as ReadingLink[]
  const seen = new Set<string>()
  return links.filter((l) => {
    const ok =
      typeof l?.title === 'string' && typeof l.about === 'string' && typeof l.url === 'string' &&
      l.url.startsWith('https://') && !seen.has(l.url)
    if (ok) seen.add(l.url)
    return ok
  })
}
