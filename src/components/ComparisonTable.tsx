import { Link } from 'react-router-dom'

export type Comparison = {
  title: string
  columns: [string, string]
  rows: { label: string; values: [string, string] }[]
  articles: { slug: string; label: string }[]
}

export function ComparisonTable({ comparison, currentSlug }: { comparison: Comparison; currentSlug?: string }) {
  const { title, columns, rows } = comparison
  // On an article page, only link to the other articles.
  const articles = comparison.articles.filter((a) => a.slug !== currentSlug)
  return (
    <section className="card comparison">
      <h3>{title}</h3>
      <table>
        <thead>
          <tr>
            <td />
            <th scope="col">{columns[0]}</th>
            <th scope="col">{columns[1]}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              <td>{row.values[0]}</td>
              <td>{row.values[1]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {articles.length > 0 && (
        <p className="meta">
          Read more:{' '}
          {articles.map((a, i) => (
            <span key={a.slug}>
              {i > 0 && ', '}
              <Link to={`/articles/${a.slug}`}>{a.label}</Link>
            </span>
          ))}
        </p>
      )}
    </section>
  )
}
