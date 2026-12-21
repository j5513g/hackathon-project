// Answers from outside the site. Google Search grounding can't be told to use
// only certain domains, so the allowlist is enforced here on what comes back.
import type { Content, GroundingMetadata } from '@google/genai'
import { isAllowedUrl } from '../src/content/allowlist.ts'
import { resolveCitations, type Citation, type CitationSource } from './citations.ts'
import { errorStatus, generate } from './gemini.ts'
import { outsidePages } from './outside-pages.ts'

export type OutsideAnswer = {
  text: string
  citations: Citation[]
  /** Google's Search Suggestions markup, shown with search-grounded answers. */
  searchSuggestions?: string
}

const REDIRECT_HOST = 'vertexaisearch.cloud.google.com'
const SEARCH_RETRY_MS = 10 * 60_000
let searchBlockedUntil = 0

export async function answerFromOutside(
  contents: Content[],
  system: string,
  pageIds: string[],
): Promise<OutsideAnswer | undefined> {
  if (Date.now() >= searchBlockedUntil) {
    try {
      const found = await answerFromSearch(contents, system)
      if (found) return found
    } catch (err) {
      // Without billing, search has no quota. Don't retry it on every question.
      if (errorStatus(err) === 429) searchBlockedUntil = Date.now() + SEARCH_RETRY_MS
    }
  }
  return answerFromPages(contents, system, pageIds)
}

async function answerFromSearch(contents: Content[], system: string) {
  const searchConfig = {
    systemInstruction: `${system}\nSearch only official US sources. Add this to every search: (site:.gov OR site:.edu). Do not write citation markers.`,
    tools: [{ googleSearch: {} }],
  }
  const res = await generate(contents, searchConfig, false)
  const metadata = res.candidates?.[0]?.groundingMetadata
  if (!res.text || !metadata) return undefined
  const urls = await Promise.all((metadata.groundingChunks ?? []).map((c) => resolveUrl(c.web?.uri)))
  return keepAllowedSegments(res.text, metadata, urls)
}

/** Grounding links are Google redirects; read the real address without visiting it. */
async function resolveUrl(uri: string | undefined) {
  if (!uri) return undefined
  try {
    if (new URL(uri).hostname !== REDIRECT_HOST) return uri
    const res = await fetch(uri, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(5000) })
    return res.headers.get('location') ?? undefined
  } catch {
    return undefined
  }
}

/**
 * Keeps only the parts of a search answer that an allowlisted page supports.
 * Text with no source, or only other sources, is dropped.
 */
export function keepAllowedSegments(
  text: string,
  metadata: GroundingMetadata,
  urls: (string | undefined)[],
): OutsideAnswer | undefined {
  const bytes = Buffer.from(text) // segment offsets are in bytes
  const sources: CitationSource[] = urls.map((url, i) => ({
    title: metadata.groundingChunks?.[i]?.web?.title ?? url ?? '',
    url: url ?? '',
  }))
  let out = ''
  let end = 0
  const segments = (metadata.groundingSupports ?? [])
    .map((s) => ({
      start: s.segment?.startIndex ?? 0,
      end: s.segment?.endIndex ?? 0,
      allowed: (s.groundingChunkIndices ?? []).filter((i) => isAllowedUrl(urls[i] ?? '')),
    }))
    .filter((s) => s.allowed.length > 0)
    .sort((a, b) => a.start - b.start)

  for (const s of segments) {
    const start = Math.max(s.start, end)
    if (s.end <= start) continue
    const newLine = out && bytes.subarray(end, start).includes('\n')
    const marker = `[${s.allowed.map((i) => i + 1).join(',')}]`
    out += `${out ? (newLine ? '\n' : ' ') : ''}${bytes.subarray(start, s.end).toString().trim()} ${marker}`
    end = s.end
  }
  if (!out) return undefined
  return { ...resolveCitations(out, sources), searchSuggestions: metadata.searchEntryPoint?.renderedContent }
}

/** Reads up to two official pages picked from our own list. */
async function answerFromPages(contents: Content[], system: string, pageIds: string[]) {
  const pages = outsidePages.filter((p) => pageIds.includes(p.id)).slice(0, 2)
  if (!pages.length) return undefined
  const list = pages.map((p, i) => `[${i + 1}] ${p.title}: ${p.url}`).join('\n')
  // Gemini only opens links that are in the user's turn, not the system prompt.
  const last = contents.at(-1)!
  const withPages = [
    ...contents.slice(0, -1),
    { ...last, parts: [...(last.parts ?? []), { text: `Read these pages first:\n${list}` }] },
  ]
  const res = await generate(withPages, {
    systemInstruction: `${system}\nUse only what the linked pages say. Cite the page after each fact, like [1]. If the pages can't be read or don't answer the question, reply with exactly NOT_FOUND.`,
    tools: [{ urlContext: {} }],
  })
  const read = (res.candidates?.[0]?.urlContextMetadata?.urlMetadata ?? []).filter(
    (m) => m.urlRetrievalStatus === 'URL_RETRIEVAL_STATUS_SUCCESS',
  )
  // A page can redirect, so check where Gemini actually ended up.
  if (!read.length || !read.every((m) => isAllowedUrl(m.retrievedUrl ?? ''))) return undefined
  if (!res.text || res.text.includes('NOT_FOUND')) return undefined
  const wasRead = (url: string) => read.some((m) => m.retrievedUrl === url)
  const sources = pages.map(({ title, url }) => ({ title, url }))
  const answer = resolveCitations(res.text, sources)
  if (answer.citations.length) return answer.citations.every((c) => wasRead(c.url)) ? answer : undefined
  // The model sometimes forgets the markers. Credit the pages it verifiably opened.
  const markers = sources.flatMap((s, i) => (wasRead(s.url) ? `[${i + 1}]` : [])).join('')
  return markers ? resolveCitations(`${res.text.trim()} ${markers}`, sources) : undefined
}
