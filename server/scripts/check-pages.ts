// Checks, in parallel, that every curated outside page still loads.
import { isAllowedUrl } from '../../src/content/allowlist.ts'
import { outsidePages } from '../outside-pages.ts'

const results = await Promise.all(
  outsidePages.map(async (page) => {
    try {
      const res = await fetch(page.url, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(15000) })
      const title = (await res.text()).match(/<title[^>]*>([^<]*)/i)?.[1].trim().slice(0, 70) ?? ''
      return { ok: res.ok && isAllowedUrl(res.url), line: `${res.status} ${page.id}: ${title}${res.url === page.url ? '' : ` -> ${res.url}`}` }
    } catch (err) {
      return { ok: false, line: `ERR ${page.id}: ${(err as Error).message}` }
    }
  }),
)
for (const r of results) console.log(r.ok ? 'ok  ' : 'FAIL', r.line)
if (results.some((r) => !r.ok)) process.exitCode = 1
