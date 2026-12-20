import { Link, useSearchParams } from 'react-router-dom'
import { articleBySlug } from '../content/articles.ts'

export function AskPage() {
  const article = articleBySlug(useSearchParams()[0].get('article') ?? undefined)

  return (
    <main className="page">
      <p className="kicker">Assistant</p>
      <h1>Ask</h1>
      {article && (
        <p className="card">
          Asking about: <Link to={`/articles/${article.slug}`}>{article.title}</Link>
        </p>
      )}
      <p className="lede">
        Answers will come from the site articles first, then an allowlist.
      </p>
    </main>
  )
}
