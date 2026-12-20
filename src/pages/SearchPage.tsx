import { useSearchParams } from 'react-router-dom'
import { ArticleCard } from '../components/ArticleCard.tsx'
import { SearchForm } from '../components/SearchForm.tsx'
import { searchArticles } from '../content/articles.ts'

export function SearchPage() {
  const [params] = useSearchParams()
  const query = params.get('q')?.trim() ?? ''
  const results = searchArticles(query)

  return (
    <main className="page">
      <p className="kicker">Find</p>
      <h1>Search</h1>
      <SearchForm key={query} initialQuery={query} />
      {query && (
        <p className="meta" aria-live="polite">
          {results.length} {results.length === 1 ? 'result' : 'results'} for “{query}”
        </p>
      )}
      <div className="grid">
        {results.map((r) => (
          <ArticleCard key={r.article.slug} article={r.article} snippet={r.snippet} />
        ))}
      </div>
    </main>
  )
}
