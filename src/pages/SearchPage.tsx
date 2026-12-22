import { useSearchParams } from 'react-router-dom'
import { ArticleCard } from '../components/ArticleCard.tsx'
import { SearchForm } from '../components/SearchForm.tsx'
import { articles } from '../content/articles.ts'
import { queryTerms, searchText } from '../content/textSearch.ts'

export function SearchPage() {
  const query = useSearchParams()[0].get('q')?.trim() ?? ''
  const terms = queryTerms(query)
  const results = searchText(articles, query)

  return (
    <main className="page">
      <p className="kicker">Find</p>
      <h1>Search</h1>
      <SearchForm key={query} initialQuery={query} />
      {query && (
        <p className="meta" aria-live="polite">
          {results.length} {results.length === 1 ? 'article contains' : 'articles contain'} “{query}” or part of it
          {query && !terms.length && ' (try more specific words)'}
        </p>
      )}
      <div className="grid">
        {results.map((r) => (
          <ArticleCard key={r.item.slug} article={r.item} snippet={r.snippet} terms={terms} />
        ))}
      </div>
    </main>
  )
}
