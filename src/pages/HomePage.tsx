import { Link } from 'react-router-dom'
import { HeroArt } from '../components/Art.tsx'
import { Calculators } from '../components/Calculators.tsx'
import { SearchForm } from '../components/SearchForm.tsx'
import { TopicIcon } from '../components/TopicIcon.tsx'
import { articleBySlug, articles } from '../content/articles.ts'
import { topicByName, topics } from '../content/topics.ts'
import { stagger } from '../useReveal.ts'

const featuredSlugs = ['what-is-a-budget', 'how-credit-works', 'money-scams']
const featured = featuredSlugs.map((slug) => articleBySlug(slug)!)
const popular = ['credit score', 'W-4', 'emergency fund']

// Flow: find something → browse → read → run the numbers. The footer closes with "ask".
export function HomePage() {
  return (
    <main className="page wide home">
      <section className="hero grid-12">
        <div className="hero-copy">
          <p className="kicker" data-reveal style={stagger(0)}>
            Student finance, plainly put
          </p>
          <h1 className="display" data-reveal style={stagger(1)}>
            money questions, <em>answered.</em>
          </h1>
          <p className="lede" data-reveal style={stagger(2)}>
            Plain-language articles for high school and college students, so every cent makes sense. Not personal advice.
          </p>
          <div data-reveal style={stagger(3)}>
            <SearchForm />
            <p className="meta hero-hints">
              Popular:{' '}
              {popular.map((q, i) => (
                <span key={q}>
                  {i > 0 && ' · '}
                  <Link to={`/search?q=${encodeURIComponent(q)}`}>{q}</Link>
                </span>
              ))}
            </p>
          </div>
        </div>
        <figure className="hero-figure" data-reveal style={stagger(2)}>
          <div className="ledger">
            <HeroArt />
            <figcaption className="meta">Every cent, sensibly explained.</figcaption>
          </div>
        </figure>
      </section>

      <section aria-labelledby="topics-title">
        <div className="section-head" data-reveal>
          <div>
            <p className="kicker">Six topics</p>
            <h2 id="topics-title">Browse by topic</h2>
          </div>
          <Link to="/topics">
            See all articles <span className="arrow" aria-hidden="true">→</span>
          </Link>
        </div>
        <ul className="bento grid-12">
          {topics.map((topic, i) => (
            <li key={topic.id} data-reveal style={stagger(i)}>
              <Link to={`/topics?topic=${topic.id}`} className="card card-link topic-card">
                <TopicIcon topicId={topic.id} />
                <span className="topic-name">{topic.name}</span>
                <span className="meta">
                  {topic.blurb}
                  <span className="arrow" aria-hidden="true">→</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="split grid-12" aria-labelledby="featured-title">
        <div className="split-intro" data-reveal>
          <p className="kicker">Start here</p>
          <h2 id="featured-title">Three reads that cover the basics.</h2>
          <p>Each takes a few minutes and cites official .gov sources.</p>
          <Link to="/topics">
            All {articles.length} articles <span className="arrow" aria-hidden="true">→</span>
          </Link>
        </div>
        <ol className="index-list split-body">
          {featured.map((a, i) => (
            <li key={a.slug} data-reveal style={stagger(i)}>
              <Link to={`/articles/${a.slug}`} className="index-row">
                <span className="index-num" aria-hidden="true">
                  0{i + 1}
                </span>
                <span>
                  <span className="kicker">{topicByName(a.topic)?.name}</span>
                  <span className="index-title">{a.title}</span>
                  <span className="meta">
                    {a.summary} · {a.readingMinutes} min read
                  </span>
                </span>
                <span className="arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="split split-reverse grid-12" aria-labelledby="tools-title">
        <div className="split-intro" data-reveal>
          <p className="kicker">Tools</p>
          <h2 id="tools-title">Run the numbers.</h2>
          <p>See how saving grows over time, or what a loan really costs each month and in total.</p>
        </div>
        <div className="split-body" data-reveal>
          <Calculators />
        </div>
      </section>
    </main>
  )
}
