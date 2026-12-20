import { NavLink, Outlet } from 'react-router-dom'

const nav = [
  { to: '/topics', label: 'Topics' },
  { to: '/ask', label: 'Ask' },
  { to: '/search', label: 'Search' },
  { to: '/about', label: 'About' },
]

export function Layout() {
  return (
    <div className="shell">
      <header className="topbar">
        <NavLink to="/" className="wordmark" end>
          Money questions
        </NavLink>
        <nav className="nav" aria-label="Primary">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <Outlet />
      <footer className="footer">
        <NavLink to="/sources">Sources</NavLink>
        <NavLink to="/sources#disclaimer">Disclaimer</NavLink>
        <span className="placeholder">[email or form URL]</span>
        <span className="placeholder">[repo URL]</span>
      </footer>
    </div>
  )
}
