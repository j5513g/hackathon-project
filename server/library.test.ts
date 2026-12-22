import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isAllowedUrl } from '../src/content/allowlist.ts'
import { buildKnowledgeSources } from '../src/content/knowledge.ts'
import { chunkBlocks, loadKnowledgeSources, loadReadingLinks } from './articles.ts'
import { resolveCitations } from './citations.ts'

test('allowlist accepts official hosts and rejects lookalikes', () => {
  for (const url of ['https://www.irs.gov/x', 'https://studentaid.gov', 'https://finaid.umich.edu/a'])
    assert.equal(isAllowedUrl(url), true, url)
  for (const url of [
    'https://irs.gov.example.com', 'https://fakeirsgov.com', 'https://uni.edu.au', 'http://irs.gov',
    'https://irs.gov@evil.com', 'https://evil.com/?u=irs.gov', 'https://evil.com#.gov', 'javascript:alert(1)', '',
  ])
    assert.equal(isAllowedUrl(url), false, url)
})

test('library includes article sources, skips non-allowlisted and duplicate links', () => {
  const articles = [
    { title: 'A', sources: [{ title: 'IRS', url: 'https://www.irs.gov/a' }, { title: 'Blog', url: 'https://blog.com/x' }] },
  ]
  const yaml = "- title: IRS again\n  url: https://www.irs.gov/a\n- title: FDIC\n  url: https://www.fdic.gov/b\n"
  assert.deepEqual(
    buildKnowledgeSources(articles, yaml).map((s) => [s.url, s.citedBy]),
    [['https://www.irs.gov/a', 'A'], ['https://www.fdic.gov/b', undefined]],
  )
})

test('the real library is allowlisted, includes article sources and skips link-only pages', () => {
  const library = loadKnowledgeSources()
  assert.ok(library.every((s) => isAllowedUrl(s.url)))
  assert.ok(library.some((s) => s.citedBy))
  const links = loadReadingLinks()
  assert.ok(links.length > 0)
  assert.ok(!library.some((s) => links.some((l) => l.url === s.url)))
})

test('chunks never split a block and stay near the target size', () => {
  const blocks = Array.from({ length: 10 }, (_, i) => `block${i} ${'word '.repeat(60)}`)
  const chunks = chunkBlocks(blocks, 180)
  assert.equal(chunks.join('\n\n'), blocks.join('\n\n'))
  assert.ok(chunks.every((c) => c.split(/\s+/).length <= 200))
})

test('citations are merged, renumbered, and invalid ones dropped', () => {
  const a = { title: 'A', url: '/a' }
  const b = { title: 'B', url: '/b' }
  const r = resolveCitations('One [3]. Two [1, 2]. Three [9].', [a, a, b])
  assert.equal(r.text, 'One [1]. Two [2]. Three.')
  assert.deepEqual(r.citations.map((c) => c.url), ['/b', '/a'])
})
