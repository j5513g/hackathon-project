import { useSearchParams } from 'react-router-dom'
import { ArticleCard } from '../components/ArticleCard.tsx'
import { articles } from '../content/articles.ts'
import { topicById, topics } from '../content/topics.ts'

export function TopicsPage() {
  const [params, setParams] = useSearchParams()
  const topic = topicById(params.get('topic') ?? '')

  function update(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const shown = articles.filter((a) => !topic || a.topic === topic.name)

  return (
    <main className="page wide">
      <p className="kicker">Browse</p>
      <h1>Topics</h1>

      <div className="filters">
        <div className="chips" role="group" aria-label="Filter by topic">
          <button type="button" className="chip" aria-pressed={!topic} onClick={() => update('topic', '')}>
            All topics
          </button>
          {topics.map((t) => (
            <button
              key={t.id}
              type="button"
              className="chip"
              aria-pressed={topic?.id === t.id}
              onClick={() => update('topic', t.id)}
            >
              {t.name}
            </button>
          ))}
        </div>
      </div>

      <p className="meta" aria-live="polite">
        {shown.length} {shown.length === 1 ? 'article' : 'articles'}
      </p>
      <div className="grid card-grid">
        {shown.map((a) => (
          <ArticleCard key={a.slug} article={a} />
        ))}
      </div>
    </main>
  )
}
