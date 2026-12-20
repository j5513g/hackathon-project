import { Link } from 'react-router-dom'
import type { Article } from '../content/articles.ts'
import { topicByName } from '../content/topics.ts'
import { TopicIcon } from './TopicIcon.tsx'

type Props = {
  article: Article
  /** Replaces the summary, for search results. */
  snippet?: string
}

export function ArticleCard({ article, snippet }: Props) {
  const topic = topicByName(article.topic)
  return (
    <article className="card article-card">
      <p className="kicker">
        {topic && <TopicIcon topicId={topic.id} />}
        {article.topic}
      </p>
      <h3>
        <Link to={`/articles/${article.slug}`}>{article.title}</Link>
      </h3>
      <p>{snippet || article.summary}</p>
      <p className="meta">{article.readingMinutes} min read</p>
    </article>
  )
}
