// Pages the assistant may read when the articles don't cover a question: only
// the .gov and .edu sources already listed under the articles. Add a source to
// an article's frontmatter and it becomes available here.
import { isAllowedUrl } from '../src/content/allowlist.ts'
import { loadArticles } from './articles.ts'

export type OutsidePage = { id: string; title: string; url: string; article: string }

export const outsidePages: OutsidePage[] = loadArticles().flatMap((a) =>
  a.sources
    .filter((s) => isAllowedUrl(s.url))
    .map((s, i) => ({ id: `${a.slug}-${i + 1}`, title: s.title, url: s.url, article: a.title })),
)
