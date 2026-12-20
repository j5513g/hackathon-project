// Chunks the six articles, embeds them with Gemini and replaces everything in
// the articles and chunks tables. Run again after editing an article.
import { chunkArticle, loadArticles } from '../articles.ts'
import { requireConfig } from '../config.ts'
import { closePool, getPool, toVector } from '../db.ts'
import { embed } from '../embed.ts'

requireConfig()
const articles = loadArticles()
const rows = articles.flatMap((a) => chunkArticle(a.bodyMd).map((c) => ({ article: a, ...c })))

// The title gives each chunk context about which article it came from.
const vectors = await embed(rows.map((r) => `${r.article.title}\n\n${r.content}`), 'RETRIEVAL_DOCUMENT')

const client = await getPool().connect()
try {
  await client.query('begin')
  await client.query('delete from chunks')
  await client.query('delete from articles')
  for (const a of articles) {
    await client.query(
      'insert into articles (slug, title, topic, summary, reading_level) values ($1, $2, $3, $4, $5)',
      [a.slug, a.title, a.topic, a.summary, a.reading_level],
    )
  }
  for (const [i, r] of rows.entries()) {
    await client.query(
      'insert into chunks (article_slug, chunk_index, title, content, embedding) values ($1, $2, $3, $4, $5::vector)',
      [r.article.slug, r.index, r.article.title, r.content, toVector(vectors[i])],
    )
  }
  await client.query('commit')
} catch (err) {
  await client.query('rollback')
  throw err
} finally {
  client.release()
}

for (const a of articles) {
  console.log(`${a.slug}: ${rows.filter((r) => r.article.slug === a.slug).length} chunks`)
}
console.log(`Ingested ${articles.length} articles, ${rows.length} chunks.`)
await closePool()
