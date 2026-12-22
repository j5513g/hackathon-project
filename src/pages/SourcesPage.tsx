import { Link } from 'react-router-dom'
import readingYaml from '../../content/further-reading.yaml?raw'
import libraryYaml from '../../content/knowledge-sources.yaml?raw'
import { articles } from '../content/articles.ts'
import { buildKnowledgeSources, parseReadingLinks } from '../content/knowledge.ts'

// Pages beyond the ones the articles cite
const library = buildKnowledgeSources(articles, libraryYaml).filter((s) => !s.citedBy)
const readingLinks = parseReadingLinks(readingYaml)

export function SourcesPage() {
  return (
    <main className="page">
      <p className="kicker">Trust</p>
      <h1>Sources</h1>
      <p className="lede">
        When the articles don’t cover a question, the assistant answers from a library of official .gov pages: the ones
        cited below, plus the extra pages listed at the end. Any other link is extra reading, and the assistant never uses it.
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
      <h2 className="section-gap">More pages in the assistant’s library</h2>
      <ul className="source-list">
        {library.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noreferrer">
              {s.title}
            </a>
          </li>
        ))}
      </ul>
      <h2 className="section-gap">Further reading</h2>
      <p>
        The assistant links to these when they fit a question, but never reads them. Some sites don’t allow automated
        access or AI use.
      </p>
      <ul className="source-list">
        {readingLinks.map((l) => (
          <li key={l.url}>
            <a href={l.url} target="_blank" rel="noreferrer">
              {l.title}
            </a>
          </li>
        ))}
      </ul>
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
