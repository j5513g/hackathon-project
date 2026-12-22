// Checks, in parallel, that every page in the assistant's library still loads.
import { isAllowedUrl } from '../../src/content/allowlist.ts'
import { loadKnowledgeSources } from '../articles.ts'

const results = await Promise.all(
  loadKnowledgeSources().map(async (page) => {
    try {
      const res = await fetch(page.url, { signal: AbortSignal.timeout(15000) })
      // A dead page often redirects to the site's homepage.
      const wentHome = new URL(res.url).pathname === '/'
      const moved = res.url === page.url ? '' : ` -> ${res.url}`
      return { ok: res.ok && isAllowedUrl(res.url) && !wentHome, line: `${res.status} ${page.url}${moved}` }
    } catch (err) {
      return { ok: false, line: `ERR ${page.url}: ${(err as Error).message}` }
    }
  }),
)
for (const r of results.sort((a, b) => Number(a.ok) - Number(b.ok))) console.log(r.ok ? 'ok  ' : 'FAIL', r.line)
if (results.some((r) => !r.ok)) process.exitCode = 1
