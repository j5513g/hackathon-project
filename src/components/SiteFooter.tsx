import { Link, useLocation } from 'react-router-dom'
import { useChat } from '../chat/context.ts'
import { site } from '../site.ts'

export function SiteFooter() {
  const { setPanelOpen } = useChat()
  const onAskPage = useLocation().pathname === '/ask'

  return (
    <footer className="site-footer">
      <div className="footer-inner grid-12">
        {!onAskPage && (
          <section className="footer-cta" aria-labelledby="footer-cta-title">
            <h2 id="footer-cta-title">Still have a money question?</h2>
            <p>Ask it in your own words. Answers come from our articles and official sources, with citations.</p>
            <button type="button" className="button" onClick={() => setPanelOpen(true)}>
              Ask a question <span className="arrow" aria-hidden="true">→</span>
            </button>
          </section>
        )}
        <nav className="footer-cols" aria-label="Footer">
          <div>
            <h2>Explore</h2>
            <ul>
              <li><Link to="/topics">Topics</Link></li>
              <li><Link to="/search">Search</Link></li>
              <li><Link to="/ask">Ask</Link></li>
            </ul>
          </div>
          <div>
            <h2>About</h2>
            <ul>
              <li><Link to="/about">Who built this</Link></li>
              <li><Link to="/sources">Sources</Link></li>
              <li><Link to="/sources#disclaimer">Disclaimer</Link></li>
              <li><a href={site.githubHref} target="_blank" rel="noreferrer">GitHub</a></li>
              {site.instagramHref && (
                <li><a href={site.instagramHref} target="_blank" rel="noreferrer">Instagram</a></li>
              )}
            </ul>
          </div>
        </nav>
        <p className="footer-lockup" aria-hidden="true">
          Cents <em>&amp;</em> Sensibility
        </p>
        <p className="footer-legal">
          <span>General information, not personal financial, tax or investment advice.</span>
          <span>Made by Jia, 2026</span>
        </p>
      </div>
    </footer>
  )
}
