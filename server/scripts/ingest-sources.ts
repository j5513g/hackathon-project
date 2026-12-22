// Builds the assistant's library: fetches every page in
// content/knowledge-sources.yaml plus the sources cited under the articles,
// chunks and embeds them, and stores them in Supabase. Unchanged pages are
// skipped, and pages removed from the list are deleted.
import { createHash } from 'node:crypto'
import { chunkBlocks, loadKnowledgeSources, loadReadingLinks } from '../articles.ts'
import { requireConfig } from '../config.ts'
import { closePool, getPool, toVector } from '../db.ts'
import { embed } from '../embed.ts'
import { closeBrowser, fetchPage } from '../fetch-page.ts'

const CONCURRENCY = 2
const MAX_CHUNKS = 60 // keeps very long pages (IRS publications) from crowding out the rest
const force = process.argv.includes('--force')

requireConfig()
const sources = loadKnowledgeSources()
const pool = getPool()
const known = new Map(
  (await pool.query('select url, content_hash from sources')).rows.map((r) => [r.url as string, r.content_hash as string]),
)
const report: string[] = []
let failed = 0
let next = 0

async function ingest(source: { title: string; url: string }) {
  const page = await fetchPage(source.url)
  const chunks = chunkBlocks(page.blocks, 180).slice(0, MAX_CHUNKS)
  const hash = createHash('sha256').update(chunks.join('\n')).digest('hex')
  if (!force && known.get(source.url) === hash) return `same   ${source.url}`

  // The source title gives each chunk context about where it came from.
  const vectors = await embed(chunks.map((c) => `${source.title}\n\n${c}`), 'RETRIEVAL_DOCUMENT')
  const client = await pool.connect()
  try {
    await client.query('begin')
    await client.query('delete from sources where url = $1', [source.url])
    await client.query('insert into sources (url, title, content_hash) values ($1, $2, $3)', [source.url, source.title, hash])
    for (const [i, content] of chunks.entries()) {
      await client.query(
        'insert into source_chunks (source_url, chunk_index, title, content, embedding) values ($1, $2, $3, $4, $5::vector)',
        [source.url, i, source.title, content, toVector(vectors[i])],
      )
    }
    await client.query('commit')
  } catch (err) {
    await client.query('rollback')
    throw err
  } finally {
    client.release()
  }
  return `${String(chunks.length).padStart(3)} ch ${page.rendered ? '(browser) ' : ''}${source.url}`
}

async function worker() {
  while (next < sources.length) {
    const source = sources[next++]
    try {
      report.push(await ingest(source))
    } catch (err) {
      failed++
      report.push(`FAIL   ${source.url}: ${(err as Error).message.slice(0, 160)}`)
    }
  }
}

try {
  await Promise.all(Array.from({ length: CONCURRENCY }, worker))
  const urls = sources.map((s) => s.url)
  const removed = await pool.query('delete from sources where not (url = any($1)) returning url', [urls])
  for (const r of removed.rows) report.push(`gone   ${r.url}`)
  await saveReadingLinks()
} finally {
  await closeBrowser()
}
/** Embeds the descriptions of link-only pages. The pages themselves are never fetched. */
async function saveReadingLinks() {
  const links = loadReadingLinks()
  const vectors = links.length ? await embed(links.map((l) => `${l.title}\n${l.about}`), 'RETRIEVAL_DOCUMENT') : []
  const client = await pool.connect()
  try {
    await client.query('begin')
    await client.query('delete from reading_links')
    for (const [i, l] of links.entries()) {
      await client.query('insert into reading_links (url, title, about, embedding) values ($1, $2, $3, $4::vector)', [
        l.url, l.title, l.about, toVector(vectors[i]),
      ])
    }
    await client.query('commit')
  } catch (err) {
    await client.query('rollback')
    throw err
  } finally {
    client.release()
  }
  report.push(`links  ${links.length} link-only pages (descriptions only)`)
}

console.log(report.sort().join('\n'))
const { rows } = await pool.query('select count(distinct source_url)::int as pages, count(*)::int as chunks from source_chunks')
console.log(`\nLibrary: ${rows[0].pages} pages, ${rows[0].chunks} chunks. ${failed} failed.`)
await closePool()
if (failed) process.exitCode = 1
