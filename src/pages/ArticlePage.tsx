import { useParams } from 'react-router-dom'

export function ArticlePage() {
  const { slug } = useParams()

  return (
    <main className="page">
      <p className="kicker">Article</p>
      <h1>
        <span className="slug">{slug}</span>
      </h1>
      <p className="lede">This route is ready for the article body.</p>
    </main>
  )
}
