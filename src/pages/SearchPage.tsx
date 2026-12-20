import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { searchApi } from '../api.ts'
import { ArticleCard } from '../components/ArticleCard.tsx'
import { SearchForm } from '../components/SearchForm.tsx'
import { articleBySlug, searchArticles, type Article } from '../content/articles.ts'

type Result = { article: Article; snippet: string }
type State = { query: string; results: Result[]; fallback: boolean }

function clip(text: string, max = 220) {
  return text.length > max ? `${text.slice(0, text.lastIndexOf(' ', max))}…` : text
}

export function SearchPage() {
  const [params] = useSearchParams()
  const query = params.get('q')?.trim() ?? ''
  const [state, setState] = useState<State>({ query: '', results: [], fallback: false })

  useEffect(() => {
    if (!query) return
    const controller = new AbortController()
    searchApi(query, controller.signal)
      .then((hits) => {
        const results = hits.flatMap((h) => {
          const article = articleBySlug(h.slug)
          return article ? [{ article, snippet: clip(h.snippet) }] : []
        })
        setState({ query, results, fallback: false })
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        console.warn('Search API unavailable, using local keyword search.', err)
        const results = searchArticles(query).map((r) => ({ article: r.article, snippet: r.snippet }))
        setState({ query, results, fallback: true })
      })
    return () => controller.abort()
  }, [query])

  // Results belong to the query they were fetched for; anything else is still loading.
  const current = query && state.query === query ? state : undefined
  const loading = Boolean(query) && !current

  return (
    <main className="page">
      <p className="kicker">Find</p>
      <h1>Search</h1>
      <SearchForm key={query} initialQuery={query} />
      {loading && <p className="meta">Searching…</p>}
      {current && (
        <p className="meta" aria-live="polite">
          {current.results.length} {current.results.length === 1 ? 'result' : 'results'} for “{query}”
          {current.fallback && ' (basic keyword search; the search service is offline)'}
        </p>
      )}
      <div className="grid">
        {current?.results.map((r) => (
          <ArticleCard key={r.article.slug} article={r.article} snippet={r.snippet} />
        ))}
      </div>
    </main>
  )
}
