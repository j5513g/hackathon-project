import { Link, useSearchParams } from 'react-router-dom'
import { Chat } from '../chat/Chat.tsx'
import { articleBySlug } from '../content/articles.ts'

export function AskPage() {
  const article = articleBySlug(useSearchParams()[0].get('article') ?? undefined)

  return (
    <main className="page">
      <p className="kicker">Assistant</p>
      <h1>Ask</h1>
      <p className="lede">
        Answers come from the articles on this site first, then from a{' '}
        <Link to="/sources">library of official .gov sources</Link>.
      </p>
      <Chat articleSlug={article?.slug} />
    </main>
  )
}
