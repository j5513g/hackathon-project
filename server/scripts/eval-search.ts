// Checks that hybrid search puts the expected article in the top 3.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { requireConfig } from '../config.ts'
import { closePool } from '../db.ts'
import { hybridSearch } from '../search.ts'

type Case = { question: string; expected: string }

requireConfig()
const cases: Case[] = JSON.parse(readFileSync(join(import.meta.dirname, '..', 'eval', 'questions.json'), 'utf8'))

let top1 = 0
let top3 = 0
for (const c of cases) {
  const { articles } = await hybridSearch(c.question, 3)
  const rank = articles.findIndex((a) => a.slug === c.expected) + 1
  if (rank === 1) top1++
  if (rank >= 1) top3++
  const mark = rank === 1 ? 'ok ' : rank ? `#${rank} ` : 'MISS'
  console.log(`${mark} ${c.question}\n     -> ${articles.map((a) => `${a.slug} (${a.similarity.toFixed(2)})`).join(', ')}`)
}
console.log(`\nTop-1: ${top1}/${cases.length}   Top-3: ${top3}/${cases.length}`)
await closePool()
if (top3 < cases.length) process.exitCode = 1
