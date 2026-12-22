// Fetches an official page for the assistant's library and extracts its main
// text. Runs only during `npm run ingest:sources`, never on the live site.
import { existsSync } from 'node:fs'
import { Readability } from '@mozilla/readability'
import { parseHTML } from 'linkedom'
import robotsParser from 'robots-parser'

// Some .gov firewalls reject crawler names, so requests use Node's own
// user agent. robots.txt is still checked for every page.
const ROBOTS_AGENT = 'MoneyQuestions'
const MIN_TEXT = 600 // less than this usually means the page is built by JavaScript
const BLOCKS = 'h2, h3, h4, p, li, dt, dd, td'

const robotsCache = new Map<string, Promise<ReturnType<typeof robotsParser> | undefined>>()

function robotsFor(url: URL) {
  let cached = robotsCache.get(url.origin)
  if (!cached) {
    const robotsUrl = `${url.origin}/robots.txt`
    cached = fetch(robotsUrl, { signal: AbortSignal.timeout(10_000) })
      .then(async (res) => (res.ok ? robotsParser(robotsUrl, await res.text()) : undefined))
      .catch(() => undefined)
    robotsCache.set(url.origin, cached)
  }
  return cached
}

export type PageText = { title: string; blocks: string[]; rendered: boolean }

export async function fetchPage(url: string): Promise<PageText> {
  const robots = await robotsFor(new URL(url))
  if (robots?.isDisallowed(url, ROBOTS_AGENT)) throw new Error('robots.txt disallows it')

  const res = await fetch(url, { signal: AbortSignal.timeout(20_000) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const page = extract(await res.text())
  if (page && page.blocks.join(' ').length >= MIN_TEXT) return { ...page, rendered: false }

  const rendered = extract(await renderInChrome(url))
  if (rendered && rendered.blocks.join(' ').length >= MIN_TEXT) return { ...rendered, rendered: true }
  throw new Error('no readable text')
}

/** Keeps the page's main content as blocks of text, each heading glued to what follows. */
function extract(html: string) {
  const article = new Readability(parseHTML(html).document).parse()
  if (!article?.content) return undefined
  const { document } = parseHTML(`<html><body>${article.content}</body></html>`)
  const blocks: string[] = []
  let heading = ''
  for (const el of document.querySelectorAll(BLOCKS)) {
    if (el.parentElement?.closest(BLOCKS)) continue // nested, already counted
    const text = el.textContent?.replace(/\s+/g, ' ').trim() ?? ''
    if (!text) continue
    if (/^H[234]$/.test(el.tagName)) {
      heading = text
      continue
    }
    blocks.push(heading ? `${heading}: ${text}` : text)
    heading = ''
  }
  return { title: article.title ?? '', blocks }
}

const CHROME_PATHS = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
]

let browser: Promise<import('puppeteer-core').Browser> | undefined

async function renderInChrome(url: string) {
  const executablePath = CHROME_PATHS.find((p) => p && existsSync(p))
  if (!executablePath) throw new Error('page needs a browser to render; set CHROME_PATH')
  const puppeteer = await import('puppeteer-core')
  browser ??= puppeteer.launch({ executablePath, headless: true })
  const page = await (await browser).newPage()
  try {
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30_000 })
    return await page.content()
  } finally {
    await page.close()
  }
}

export async function closeBrowser() {
  await (await browser)?.close()
  browser = undefined
}
