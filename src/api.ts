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
