import { useEffect, useState } from 'react'

type Theme = 'light' | 'dark'

// index.html sets data-theme before first paint, using the same key.
const STORAGE_KEY = 'money-questions-theme'
const current = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

function hasSavedChoice() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null
  } catch {
    return false
  }
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(current)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    // Follow the system setting until the visitor picks a theme.
    const system = matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => {
      if (!hasSavedChoice()) setTheme(system.matches ? 'dark' : 'light')
    }
    system.addEventListener('change', onChange)
    return () => system.removeEventListener('change', onChange)
  }, [])

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Blocked storage: the choice lasts for this visit only.
    }
  }

  return (
    <button type="button" className="theme-toggle" aria-pressed={theme === 'dark'} aria-label="Dark mode" title="Dark mode" onClick={toggle}>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {theme === 'dark' ? (
          <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.4 1.4 M17.6 17.6 19 19 M5 19l1.4-1.4 M17.6 6.4 19 5" />
        ) : (
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" />
        )}
      </svg>
    </button>
  )
}
