import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isAllowedUrl } from '../src/content/allowlist.ts'
import { resolveCitations } from './citations.ts'
import { outsidePages } from './outside-pages.ts'
import { keepAllowedSegments } from './outside.ts'

test('allowlist accepts official hosts and rejects lookalikes', () => {
  for (const url of ['https://www.irs.gov/x', 'https://studentaid.gov', 'https://finaid.umich.edu/a'])
    assert.equal(isAllowedUrl(url), true, url)
  for (const url of [
    'https://irs.gov.example.com', 'https://fakeirsgov.com', 'https://uni.edu.au', 'http://irs.gov',
    'https://irs.gov@evil.com', 'https://evil.com/?u=irs.gov', 'https://evil.com#.gov', 'javascript:alert(1)', '',
  ])
    assert.equal(isAllowedUrl(url), false, url)
})

test('every curated page is on the allowlist, with unique ids', () => {
  assert.ok(outsidePages.every((p) => isAllowedUrl(p.url)))
  assert.equal(new Set(outsidePages.map((p) => p.id)).size, outsidePages.length)
})

test('citations are merged, renumbered, and invalid ones dropped', () => {
  const a = { title: 'A', url: '/a' }
  const b = { title: 'B', url: '/b' }
  const r = resolveCitations('One [3]. Two [1, 2]. Three [9].', [a, a, b])
  assert.equal(r.text, 'One [1]. Two [2]. Three.')
  assert.deepEqual(r.citations.map((c) => c.url), ['/b', '/a'])
})

const text = 'Café limits exist.\nBlog claim here. Nobody sourced this.'
const at = (s: string) => {
  const startIndex = Buffer.from(text.slice(0, text.indexOf(s))).length
  return { startIndex, endIndex: startIndex + Buffer.from(s).length }
}
const metadata = {
  groundingChunks: [{ web: { title: 'irs.gov' } }, { web: { title: 'blog.com' } }],
  groundingSupports: [
    { segment: at('Café limits exist.'), groundingChunkIndices: [0, 1] },
    { segment: at('Blog claim here.'), groundingChunkIndices: [1] },
  ],
}

test('search answers keep only text backed by allowlisted pages', () => {
  const r = keepAllowedSegments(text, metadata, ['https://www.irs.gov/a', 'https://blog.com/b'])
  assert.equal(r?.text, 'Café limits exist. [1]')
  assert.deepEqual(r?.citations.map((c) => c.url), ['https://www.irs.gov/a'])
})

test('search answers with no allowlisted source are dropped', () => {
  assert.equal(keepAllowedSegments(text, metadata, [undefined, 'https://blog.com/b']), undefined)
})
