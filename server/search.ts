import { embedQuery } from './embed.ts'
import { readQuery, toVector } from './db.ts'

export type ChunkHit = {
  slug: string
  title: string
  content: string
  /** Cosine similarity to the query, 0–1. Step 5 uses it to decide if retrieval is weak. */
  similarity: number
  score: number
}

export type ArticleHit = {
  slug: string
  title: string
  topic: string
  summary: string
  score: number
  similarity: number
  snippet: string
}

// Reciprocal rank fusion of full-text and vector rankings.
// Full-text ORs the query words, so natural questions still match.
const HYBRID_SQL = `
with q as (
  select to_tsquery('english', replace(plainto_tsquery('english', $1)::text, '&', '|')) as tsq
),
fts as (
  select c.id, row_number() over (order by ts_rank_cd(c.fts, q.tsq) desc) as rank
  from chunks c, q
  where c.fts @@ q.tsq
  order by rank
  limit $3
),
sem as (
  select c.id, row_number() over (order by c.embedding <=> $2::vector) as rank
  from chunks c
  order by c.embedding <=> $2::vector
  limit $3
)
select c.article_slug as slug,
       c.title,
       c.content,
       1 - (c.embedding <=> $2::vector) as similarity,
       coalesce(1.0 / ($4 + fts.rank), 0) * $5 + coalesce(1.0 / ($4 + sem.rank), 0) * $6 as score
from fts
full outer join sem on fts.id = sem.id
join chunks c on c.id = coalesce(fts.id, sem.id)
order by score desc
limit $3
`

const RRF_K = 50
const FULL_TEXT_WEIGHT = 1
const SEMANTIC_WEIGHT = 1.5
const CANDIDATES = 20

export async function hybridSearch(query: string, limit = 5) {
  const vector = await embedQuery(query)
  const { rows } = await readQuery(HYBRID_SQL, [
    query,
    toVector(vector),
    CANDIDATES,
    RRF_K,
    FULL_TEXT_WEIGHT,
    SEMANTIC_WEIGHT,
  ])
  const chunks: ChunkHit[] = rows.map((r) => ({
    slug: r.slug,
    title: r.title,
    content: r.content,
    similarity: Number(r.similarity),
    score: Number(r.score),
  }))

  // Article score = its best chunk. Adding up chunks would favor longer articles.
  const meta = await articleMeta()
  const bySlug = new Map<string, ArticleHit>()
  for (const c of chunks) {
    const hit = bySlug.get(c.slug)
    if (hit) {
      hit.similarity = Math.max(hit.similarity, c.similarity)
    } else {
      const m = meta.get(c.slug)
      bySlug.set(c.slug, {
        slug: c.slug,
        title: c.title,
        topic: m?.topic ?? '',
        summary: m?.summary ?? '',
        score: c.score,
        similarity: c.similarity,
        snippet: c.content,
      })
    }
  }
  const articles = [...bySlug.values()].sort((a, b) => b.score - a.score).slice(0, limit)
  return { articles, chunks: chunks.slice(0, limit * 2) }
}

let metaCache: Map<string, { topic: string; summary: string }> | undefined

async function articleMeta() {
  if (!metaCache) {
    const { rows } = await readQuery('select slug, topic, summary from articles')
    metaCache = new Map(rows.map((r) => [r.slug, { topic: r.topic, summary: r.summary }]))
  }
  return metaCache
}

/** Every passage of one article, in order, for "ask about this article". */
export async function articleChunks(slug: string): Promise<ChunkHit[]> {
  const { rows } = await readQuery(
    'select article_slug as slug, title, content from chunks where article_slug = $1 order by chunk_index',
    [slug],
  )
  return rows.map((r) => ({ slug: r.slug, title: r.title, content: r.content, similarity: 1, score: 1 }))
}
