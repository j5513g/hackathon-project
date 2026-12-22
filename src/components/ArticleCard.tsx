import { Link } from 'react-router-dom'
import type { Article } from '../content/articles.ts'
import { topicByName } from '../content/topics.ts'
import { Highlight } from './Highlight.tsx'
import { TopicIcon } from './TopicIcon.tsx'

type Props = {
  article: Article
  /** Replaces the summary, for search results. */
  snippet?: string
  /** Search words to highlight in the snippet. */
  terms?: string[]
}

export function ArticleCard({ article, snippet, terms = [] }: Props) {
  const topic = topicByName(article.topic)
  return (
    <article className="card card-link article-card">
      <p className="kicker">
        {topic && <TopicIcon topicId={topic.id} />}
        {article.topic}
      </p>
      <h3>
        <Link to={`/articles/${article.slug}`}>
          <Highlight text={article.title} terms={terms} />
        </Link>
      </h3>
      <p>
        <Highlight text={snippet || article.summary} terms={terms} />
      </p>
      <p className="meta">{article.readingMinutes} min read</p>
    </article>
  )
}
