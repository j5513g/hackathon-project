import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <main className="page">
      <p className="kicker">404</p>
      <h1>Page not found</h1>
      <p className="lede">
        That page doesn't exist. Try the <Link to="/topics">topics</Link> or{' '}
        <Link to="/search">search</Link>.
      </p>
    </main>
  )
}
