// Runs the assistant on fixed questions and checks what kind of reply each gets.
// Pass a kind to run part of the set: npm run eval:ask -- outside
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { isAllowedUrl } from '../../src/content/allowlist.ts'
import { ask, type AskInput } from '../ask.ts'
import { requireConfig } from '../config.ts'
import { closePool } from '../db.ts'

type Case = AskInput & { kind: string; article?: string }
const CONCURRENCY = 2 // stays under Gemini's per-minute limits

requireConfig()
const only = process.argv[2]
const all: Case[] = JSON.parse(readFileSync(join(import.meta.dirname, '..', 'eval', 'ask-questions.json'), 'utf8'))
const cases = all.filter((c) => !only || c.kind === only)
const lines: string[] = []
let passed = 0
let next = 0

async function worker() {
  while (next < cases.length) {
    const i = next++
    const { kind, article, ...input } = cases[i]
    const started = Date.now()
    try {
      const r = await ask(input)
      const ok =
        r.kind === kind &&
        (!article || r.articles.includes(article)) &&
        (kind !== 'outside' || (r.citations.length > 0 && r.citations.every((c) => isAllowedUrl(c.url)))) &&
        (input.mode !== 'tutor' || r.text.includes('Your turn:')) &&
        r.disclaimer.length > 0
      if (ok) passed++
      lines[i] = `${ok ? 'ok  ' : 'FAIL'} [${r.kind}] ${input.question} (${Date.now() - started} ms)\n${r.text}\n  sources: ${r.citations.map((c) => c.url).join(', ')}\n`
    } catch (err) {
      lines[i] = `FAIL [error] ${input.question}: ${String((err as Error).message).slice(0, 200)}\n`
    }
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker))
console.log(lines.join('\n'))
console.log(`Passed ${passed}/${cases.length}`)
await closePool()
if (passed < cases.length) process.exitCode = 1
