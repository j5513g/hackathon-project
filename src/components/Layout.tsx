import { useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { ChatPanel } from '../chat/ChatPanel.tsx'
import { ChatProvider } from '../chat/ChatProvider.tsx'
import { site } from '../site.ts'
import { useReveal } from '../useReveal.ts'
import { CoinMark } from './Art.tsx'
import { SiteFooter } from './SiteFooter.tsx'
import { ThemeToggle } from './ThemeToggle.tsx'
import { TrustMarquee } from './TrustMarquee.tsx'

const nav = [
  { to: '/', label: 'Home' },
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

/** Keeps --header-h equal to the sticky header's height, so anchor links land below it. */
function useHeaderHeight() {
  const header = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = header.current
    if (!el) return
    const update = () => document.documentElement.style.setProperty('--header-h', `${el.offsetHeight}px`)
    const observer = new ResizeObserver(update)
    observer.observe(el)
    update()
    return () => observer.disconnect()
  }, [])
  return header
}

export function Layout() {
  useScrollToHash()
  useReveal()
  const header = useHeaderHeight()
  const isHome = useLocation().pathname === '/'

  return (
    <ChatProvider>
      <div className="shell">
        <header className="site-header" ref={header}>
          <div className="topbar">
            <NavLink to="/" className="wordmark" end aria-label={site.name}>
              <CoinMark />
              <span aria-hidden="true">
                Cents <em>&amp;</em> Sensibility
              </span>
            </NavLink>
            <nav className="nav" aria-label="Primary">
              {nav.map((item) => (
                <NavLink key={item.to} to={item.to} end={item.to === '/'}>
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <ThemeToggle />
          </div>
          {isHome && <TrustMarquee />}
        </header>
        <Outlet />
        <SiteFooter />
        <ChatPanel />
      </div>
    </ChatProvider>
  )
}
