// Empty in dev (Vite proxies /api). Set VITE_API_URL when the API is on another host.
const API_URL = import.meta.env.VITE_API_URL ?? ''

export type SearchHit = {
  slug: string
  title: string
  topic: string
  summary: string
  score: number
  similarity: number
  snippet: string
}

export async function searchApi(query: string, signal?: AbortSignal): Promise<SearchHit[]> {
  const res = await fetch(`${API_URL}/api/search`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ query, limit: 6 }),
    signal,
  })
  if (!res.ok) throw new Error(`search failed: ${res.status}`)
  return (await res.json()).articles
}

export type Mode = 'answer' | 'tutor'
export type Turn = { role: 'user' | 'assistant'; text: string }
export type Citation = { n: number; title: string; url: string; slug?: string }

export type AskReply = {
  kind: 'site' | 'outside' | 'refused' | 'none'
  text: string
  citations: Citation[]
  articles: string[]
  furtherReading?: { title: string; url: string }[]
  disclaimer: string
}

export class BusyError extends Error {}

export async function askApi(
  body: { question: string; mode: Mode; articleSlug?: string; history: Turn[] },
  signal?: AbortSignal,
): Promise<AskReply> {
  const res = await fetch(`${API_URL}/api/ask`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  })
  // 429: our own rate limit. 503: Gemini is busy.
  if (res.status === 429 || res.status === 503) throw new BusyError()
  if (!res.ok) throw new Error(`ask failed: ${res.status}`)
  return res.json()
}
