import { Link } from 'react-router-dom'
import { ArticleCard } from '../components/ArticleCard.tsx'
import { ComparisonTable } from '../components/ComparisonTable.tsx'
import { CompoundCalculator } from '../components/CompoundCalculator.tsx'
import { SearchForm } from '../components/SearchForm.tsx'
import { TopicIcon } from '../components/TopicIcon.tsx'
import { articleBySlug } from '../content/articles.ts'
import { comparisons } from '../content/comparisons.ts'
import { topics } from '../content/topics.ts'
import { stagger } from '../useReveal.ts'

const featuredSlugs = ['what-is-a-budget', 'how-credit-works', 'money-scams']
const featured = featuredSlugs.map((slug) => articleBySlug(slug)!)

// Flow: find something → browse → read → try the numbers → compare → still stuck? ask.
export function HomePage() {
  return (
    <main className="page wide home">
      <section className="hero">
        <div>
          <p className="kicker" data-reveal style={stagger(0)}>
            Student finance
          </p>
          <h1 data-reveal style={stagger(1)}>
            money questions, answered.
          </h1>
          <p className="lede" data-reveal style={stagger(2)}>
            Plain-language articles for high school and college students. Not personal advice.
          </p>
          <div data-reveal style={stagger(3)}>
            <SearchForm />
          </div>
        </div>
        <svg className="hero-art" viewBox="0 0 200 160" aria-hidden="true">
          <circle cx="70" cy="90" r="46" />
          <circle cx="120" cy="70" r="46" />
          <circle cx="150" cy="115" r="30" />
        </svg>
      </section>

      <section aria-labelledby="topics-title">
        <h2 id="topics-title" data-reveal>
          Browse by topic
        </h2>
        <ul className="grid topic-grid">
          {topics.map((topic, i) => (
            <li key={topic.id} data-reveal style={stagger(i)}>
              <Link to={`/topics?topic=${topic.id}`} className="card topic-card">
                <TopicIcon topicId={topic.id} />
                <span className="topic-name">{topic.name}</span>
                <span className="meta">{topic.blurb}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="featured-title">
        <h2 id="featured-title" data-reveal>
          Start here
        </h2>
        <div className="grid card-grid">
          {featured.map((a, i) => (
            <div key={a.slug} data-reveal style={stagger(i)}>
              <ArticleCard article={a} />
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Calculator" data-reveal>
        <CompoundCalculator />
      </section>

      <section aria-labelledby="compare-title">
        <h2 id="compare-title" data-reveal>
          Side by side
        </h2>
        <div className="grid compare-grid">
          {comparisons.map((c, i) => (
            <div key={c.title} data-reveal style={stagger(i)}>
              <ComparisonTable comparison={c} />
            </div>
          ))}
        </div>
      </section>

      <section className="ask-band" aria-labelledby="ask-title" data-reveal>
        <div>
          <h2 id="ask-title">Still have a question?</h2>
          <p>
            Ask it in your own words. Answers come from these articles first, with sources. General
            info only, not personal advice.
          </p>
        </div>
        <Link to="/ask" className="button button-light">
          Ask a question
        </Link>
      </section>
    </main>
  )
}
