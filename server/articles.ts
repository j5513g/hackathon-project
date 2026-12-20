import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { markdownToText, parseArticleSource, type ParsedArticle } from '../src/content/parse.ts'

const ARTICLES_DIR = join(import.meta.dirname, '..', 'content', 'articles')

export function loadArticles(): ParsedArticle[] {
  return readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((f) => parseArticleSource(f, readFileSync(join(ARTICLES_DIR, f), 'utf8')))
}

export type Chunk = { index: number; content: string }

const TARGET_WORDS = 140
const MIN_WORDS = 40
const wordCount = (s: string) => s.split(/\s+/).filter(Boolean).length

/**
 * Splits an article body into chunks of about TARGET_WORDS words. Blocks
 * (paragraphs, lists) are never split, and a line ending in ":" stays with
 * the list that follows it.
 */
export function chunkArticle(bodyMd: string): Chunk[] {
  const blocks: string[] = []
  for (const block of bodyMd.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean)) {
    const prev = blocks.at(-1)
    if (prev?.endsWith(':') && block.startsWith('- ')) blocks[blocks.length - 1] = `${prev}\n${block}`
    else blocks.push(block)
  }

  const chunks: string[] = []
  let current: string[] = []
  let words = 0
  for (const block of blocks) {
    const n = wordCount(block)
    if (current.length && words + n > TARGET_WORDS) {
      chunks.push(current.join('\n\n'))
      current = []
      words = 0
    }
    current.push(block)
    words += n
  }
  if (current.length) chunks.push(current.join('\n\n'))

  // Fold very short chunks into a neighbour so each one has enough context.
  for (let i = 0; i < chunks.length && chunks.length > 1; i++) {
    if (wordCount(chunks[i]) >= MIN_WORDS) continue
    const j = i === chunks.length - 1 ? i - 1 : i + 1
    const [a, b] = j < i ? [j, i] : [i, j]
    chunks.splice(a, 2, `${chunks[a]}\n\n${chunks[b]}`)
    i = a - 1
  }

  return chunks.map((md, index) => ({ index, content: markdownToText(md.replace(/^- /gm, '• ')) }))
}
