import { Link } from 'react-router-dom'
import { ArticleCard } from '../components/ArticleCard.tsx'
import { ComparisonTable } from '../components/ComparisonTable.tsx'
import { CompoundCalculator } from '../components/CompoundCalculator.tsx'
import { SearchForm } from '../components/SearchForm.tsx'
import { TopicIcon } from '../components/TopicIcon.tsx'
import { articleBySlug } from '../content/articles.ts'
import { comparisons } from '../content/comparisons.ts'
import { topics } from '../content/topics.ts'

const featuredSlugs = ['what-is-a-budget', 'how-credit-works', 'money-scams']
const featured = featuredSlugs.map((slug) => articleBySlug(slug)!)

export function HomePage() {
  return (
    <main className="page wide home">
      <section className="hero">
        <div>
          <p className="kicker">Student finance</p>
          <h1>money questions, answered.</h1>
          <p className="lede">
            Plain-language articles for high school and college students. Not personal advice.
          </p>
          <SearchForm />
          <Link to="/ask" className="button button-secondary">
            Ask a question
          </Link>
        </div>
        <svg className="hero-art" viewBox="0 0 200 160" aria-hidden="true">
          <circle cx="70" cy="90" r="46" />
          <circle cx="120" cy="70" r="46" />
          <circle cx="150" cy="115" r="30" />
        </svg>
      </section>

      <ul className="trust-strip" aria-label="Why trust this site">
        <li>Every article cites a .gov source</li>
        <li>Outside answers stay on an allowlist</li>
        <li>No accounts</li>
        <li>
          General info, <Link to="/sources#disclaimer">not personal advice</Link>
        </li>
      </ul>

      <section aria-labelledby="topics-title">
        <h2 id="topics-title">Topics</h2>
        <ul className="grid topic-grid">
          {topics.map((topic) => (
            <li key={topic.id}>
              <Link to={`/topics?topic=${topic.id}`} className="card topic-card">
                <TopicIcon topicId={topic.id} />
                <span className="topic-name">{topic.name}</span>
                <span className="meta">{topic.blurb}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <CompoundCalculator />

      <section aria-labelledby="compare-title">
        <h2 id="compare-title">Side by side</h2>
        <div className="grid compare-grid">
          {comparisons.map((c) => (
            <ComparisonTable key={c.title} comparison={c} />
          ))}
        </div>
      </section>

      <section aria-labelledby="featured-title">
        <h2 id="featured-title">Start here</h2>
        <div className="grid card-grid">
          {featured.map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
      </section>
    </main>
  )
}
