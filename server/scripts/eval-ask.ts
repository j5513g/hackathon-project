// Runs the assistant on fixed questions and checks what kind of reply each gets.
// npm run eval:ask -- outside    only one kind
// npm run eval:ask -- articles   the 18 search questions; each must cite the expected article
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { isAllowedUrl } from '../../src/content/allowlist.ts'
import { ask, type AskInput } from '../ask.ts'
import { requireConfig } from '../config.ts'
import { closePool } from '../db.ts'

/** link: part of the further-reading URL expected; '' means no links should show. */
type Case = AskInput & { kind: string; article?: string; link?: string }
// The free tier allows 15 chat requests a minute per model, so questions are spaced out.
const GAP_MS = Number(process.env.EVAL_GAP_MS ?? 4500)

requireConfig()
const only = process.argv[2]
const readCases = (file: string) => JSON.parse(readFileSync(join(import.meta.dirname, '..', 'eval', file), 'utf8'))
const cases: Case[] =
  only === 'articles'
    ? readCases('questions.json').map((c: { question: string; expected: string }) => ({
        question: c.question,
        kind: 'site',
        article: c.expected,
      }))
    : readCases('ask-questions.json').filter((c: Case) => !only || c.kind === only)
const lines: string[] = []
let passed = 0
let next = 0

async function worker() {
  while (next < cases.length) {
    const i = next++
    const { kind, article, link, ...input } = cases[i]
    if (i > 0) await new Promise((r) => setTimeout(r, GAP_MS))
    const started = Date.now()
    try {
      const r = await ask(input)
      const ok =
        r.kind === kind &&
        (!article || r.articles.includes(article)) &&
        (kind !== 'outside' || (r.citations.length > 0 && r.citations.every((c) => isAllowedUrl(c.url)))) &&
        (link === undefined || (link ? r.furtherReading.some((l) => l.url.includes(link)) : r.furtherReading.length === 0)) &&
        (input.mode !== 'tutor' || r.text.includes('Your turn:')) &&
        r.disclaimer.length > 0
      if (ok) passed++
      lines[i] = `${ok ? 'ok  ' : 'FAIL'} [${r.kind}] ${input.question} (${Date.now() - started} ms)\n${r.text}\n  sources: ${r.citations.map((c) => c.url).join(', ')}\n  learn more: ${r.furtherReading.map((l) => l.url).join(', ')}\n`
    } catch (err) {
      lines[i] = `FAIL [error] ${input.question}: ${String((err as Error).message).slice(0, 200)}\n`
    }
  }
}
await worker()
console.log(lines.join('\n'))
console.log(`Passed ${passed}/${cases.length}`)
await closePool()
if (passed < cases.length) process.exitCode = 1
