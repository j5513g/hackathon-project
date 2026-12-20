import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'

type Props = {
  initialQuery?: string
  label?: string
}

export function SearchForm({ initialQuery = '', label = 'Search the articles' }: Props) {
  const [query, setQuery] = useState(initialQuery)
  const navigate = useNavigate()

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    const q = query.trim()
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search')
  }

  return (
    <form className="search-form" role="search" onSubmit={onSubmit}>
      <label htmlFor="search-input" className="visually-hidden">
        {label}
      </label>
      <input
        id="search-input"
        type="search"
        placeholder="Try “credit score” or “W-4”"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <button type="submit" className="button">
        Search
      </button>
    </form>
  )
}
