import { Link } from 'react-router-dom'
import { articles } from '../content/articles.ts'

export function SourcesPage() {
  return (
    <main className="page">
      <p className="kicker">Trust</p>
      <h1>Sources</h1>
      <p className="lede">
        When the assistant can’t answer from an article, it reads only the .gov and .edu pages listed here. Any other link
        is extra reading, and the assistant never uses it.
      </p>
      <h2 className="section-gap">Sources used in the articles</h2>
      {articles.map((a) => (
        <section key={a.slug} className="source-group">
          <h3>
            <Link to={`/articles/${a.slug}`}>{a.title}</Link>
          </h3>
          <ul className="source-list">
            {a.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noreferrer">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section className="disclaimer" id="disclaimer">
        <h2>Disclaimer</h2>
        <p>
          This site is general information, not personal financial, tax or
          investment advice. Your situation is different from anyone else's.
          Check your own terms, or talk to a licensed professional about your
          money.
        </p>
      </section>
    </main>
  )
}
