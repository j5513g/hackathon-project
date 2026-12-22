import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useChat } from '../chat/context.ts'
import { ComparisonTable } from '../components/ComparisonTable.tsx'
import { comparisons } from '../content/comparisons.ts'
import { ArticleCard } from '../components/ArticleCard.tsx'
import { articleBySlug } from '../content/articles.ts'
import { topicByName } from '../content/topics.ts'
import { site } from '../site.ts'
import { NotFoundPage } from './NotFoundPage.tsx'

export function ArticlePage() {
  const article = articleBySlug(useParams().slug)
  const { setPanelOpen } = useChat()

  useEffect(() => {
    if (!article) return
    document.title = `${article.title} | ${site.name}`
    return () => {
      document.title = site.name
    }
  }, [article])

  if (!article) return <NotFoundPage />

  const topic = topicByName(article.topic)
  const related = article.related.map((slug) => articleBySlug(slug)!)

  return (
    <main className="page">
      <p className="kicker">
        <Link to={`/topics?topic=${topic?.id ?? ''}`}>{article.topic}</Link>
      </p>
      <h1>{article.title}</h1>
      <p className="meta">
        {article.readingMinutes} min read
      </p>
      <p className="lede">{article.summary}</p>

      {/* Body HTML comes from our own markdown files in content/articles. */}
      <div className="prose" dangerouslySetInnerHTML={{ __html: article.html }} />

      {comparisons
        .filter((c) => c.articles.some((a) => a.slug === article.slug))
        .map((c) => (
          <ComparisonTable key={c.title} comparison={c} currentSlug={article.slug} />
        ))}

      <button type="button" className="button" onClick={() => setPanelOpen(true)}>
        Ask about this article
      </button>

      <section className="article-sources" aria-labelledby="sources-title">
        <h2 id="sources-title">Sources</h2>
        <ul className="source-list">
          {article.sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <p className="disclaimer">
        <em>{article.disclaimer}</em>
      </p>

      {related.length > 0 && (
        <section className="related" aria-labelledby="related-title">
          <h2 id="related-title">Related</h2>
          <div className="grid card-grid">
            {related.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
