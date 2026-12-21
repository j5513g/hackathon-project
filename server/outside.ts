// Answers from outside the site, read from the official pages the articles cite.
import type { Content } from '@google/genai'
import { isAllowedUrl } from '../src/content/allowlist.ts'
import { resolveCitations, type Citation, type CitationSource } from './citations.ts'
import { generate } from './gemini.ts'
import { outsidePages } from './outside-pages.ts'

export type OutsideAnswer = { text: string; citations: Citation[] }

const MAX_PAGES = 2

export async function answerFromOutside(
  contents: Content[],
  system: string,
  pageIds: string[],
): Promise<OutsideAnswer | undefined> {
  const pages = outsidePages.filter((p) => pageIds.includes(p.id)).slice(0, MAX_PAGES)
  if (!pages.length) return undefined

  // Gemini only opens links that are in the user's turn, not the system prompt.
  const list = pages.map((p, i) => `[${i + 1}] ${p.title}: ${p.url}`).join('\n')
  const last = contents.at(-1)!
  const res = await generate(
    [
      ...contents.slice(0, -1),
      { ...last, parts: [...(last.parts ?? []), { text: `Read these pages first:\n${list}` }] },
    ],
    {
      systemInstruction: `${system}\nUse only what the linked pages say. Cite the page after each fact, like [1]. If only some pages open, answer from those. If no page that opened answers the question, reply with exactly NOT_FOUND.`,
      tools: [{ urlContext: {} }],
    },
  )
  const readUrls = (res.candidates?.[0]?.urlContextMetadata?.urlMetadata ?? [])
    .filter((m) => m.urlRetrievalStatus === 'URL_RETRIEVAL_STATUS_SUCCESS')
    .map((m) => m.retrievedUrl ?? '')
  return checkOutsideAnswer(res.text ?? '', pages.map(({ title, url }) => ({ title, url })), readUrls)
}

/** Accepts an answer only if it's backed by allowlisted pages that Gemini verifiably opened. */
export function checkOutsideAnswer(
  text: string,
  sources: CitationSource[],
  readUrls: string[],
): OutsideAnswer | undefined {
  // A page can redirect, so check where Gemini actually ended up.
  if (!text || text.includes('NOT_FOUND') || !readUrls.length || !readUrls.every(isAllowedUrl)) return undefined
  const answer = resolveCitations(text, sources)
  if (answer.citations.length) return answer.citations.every((c) => readUrls.includes(c.url)) ? answer : undefined
  // The model sometimes forgets the markers. Credit the pages it opened.
  const markers = sources.flatMap((s, i) => (readUrls.includes(s.url) ? `[${i + 1}]` : [])).join('')
  return markers ? resolveCitations(`${text.trim()} ${markers}`, sources) : undefined
}
