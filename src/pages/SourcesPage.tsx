import { Link } from 'react-router-dom'
import { articles } from '../content/articles.ts'

const allowlist = [
  '.gov',
  '.edu',
  'consumerfinance.gov',
  'studentaid.gov',
  'investor.gov',
]

export function SourcesPage() {
  return (
    <main className="page">
      <p className="kicker">Trust</p>
      <h1>Sources</h1>
      <p className="lede">
        When an answer leaves the articles on this site, it stays inside this
        allowlist.
      </p>
      <ul className="source-list">
        {allowlist.map((source) => (
          <li key={source}>{source}</li>
        ))}
      </ul>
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
