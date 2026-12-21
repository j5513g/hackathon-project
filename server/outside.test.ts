import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isAllowedUrl } from '../src/content/allowlist.ts'
import { resolveCitations } from './citations.ts'
import { outsidePages } from './outside-pages.ts'
import { checkOutsideAnswer } from './outside.ts'

test('allowlist accepts official hosts and rejects lookalikes', () => {
  for (const url of ['https://www.irs.gov/x', 'https://studentaid.gov', 'https://finaid.umich.edu/a'])
    assert.equal(isAllowedUrl(url), true, url)
  for (const url of [
    'https://irs.gov.example.com', 'https://fakeirsgov.com', 'https://uni.edu.au', 'http://irs.gov',
    'https://irs.gov@evil.com', 'https://evil.com/?u=irs.gov', 'https://evil.com#.gov', 'javascript:alert(1)', '',
  ])
    assert.equal(isAllowedUrl(url), false, url)
})

test('outside pages are allowlisted article sources with unique ids', () => {
  assert.ok(outsidePages.length > 0)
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

const irs = { title: 'IRS', url: 'https://www.irs.gov/a' }
const aid = { title: 'Aid', url: 'https://studentaid.gov/b' }

test('outside answers need pages that were opened and are allowlisted', () => {
  assert.equal(checkOutsideAnswer('Fact [1].', [irs], [irs.url])?.citations[0].url, irs.url)
  assert.equal(checkOutsideAnswer('Fact [1].', [irs], []), undefined)
  assert.equal(checkOutsideAnswer('Fact [2].', [irs, aid], [irs.url]), undefined)
  assert.equal(checkOutsideAnswer('Fact [1].', [irs], [irs.url, 'https://blog.com/x']), undefined)
  assert.equal(checkOutsideAnswer('NOT_FOUND', [irs], [irs.url]), undefined)
})

test('an outside answer without markers credits only the opened pages', () => {
  const r = checkOutsideAnswer('Fact.', [irs, aid], [aid.url])
  assert.equal(r?.text, 'Fact. [1]')
  assert.deepEqual(r?.citations.map((c) => c.url), [aid.url])
})
