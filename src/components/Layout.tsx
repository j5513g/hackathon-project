import { useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { ChatPanel } from '../chat/ChatPanel.tsx'
import { ChatProvider } from '../chat/ChatProvider.tsx'
import { site } from '../site.ts'
import { useReveal } from '../useReveal.ts'
import { ThemeToggle } from './ThemeToggle.tsx'
import { TrustMarquee } from './TrustMarquee.tsx'

const nav = [
  { to: '/topics', label: 'Topics' },
  { to: '/ask', label: 'Ask' },
  { to: '/search', label: 'Search' },
  { to: '/about', label: 'About' },
]

function useScrollToHash() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname, hash])
}

export function Layout() {
  useScrollToHash()
  useReveal()

  return (
    <ChatProvider>
      <div className="shell">
        <header className="topbar">
          <NavLink to="/" className="wordmark" end>
            {site.name}
          </NavLink>
          <nav className="nav" aria-label="Primary">
            {nav.map((item) => (
              <NavLink key={item.to} to={item.to}>
                {item.label}
              </NavLink>
            ))}
            <ThemeToggle />
          </nav>
        </header>
        <TrustMarquee />
        <Outlet />
        <footer className="footer">
          <NavLink to="/sources" end>
            Sources
          </NavLink>
          <NavLink to="/sources#disclaimer">Disclaimer</NavLink>
          <a href={site.githubHref} target="_blank" rel="noreferrer">
            GitHub
          </a>
          {site.instagramHref && (
            <a href={site.instagramHref} target="_blank" rel="noreferrer">
              Instagram
            </a>
          )}
        </footer>
        <ChatPanel />
      </div>
    </ChatProvider>
  )
}
