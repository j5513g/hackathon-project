import { useEffect, type CSSProperties } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Fades and slides in every [data-reveal] element as it scrolls into view.
 * The hidden starting state only applies once this runs, so the page still
 * shows everything without JS, and reduced-motion users get no movement (CSS).
 */
export function useReveal() {
  const { pathname } = useLocation()

  useEffect(() => {
    const root = document.documentElement
    if (!('IntersectionObserver' in window)) return
    root.classList.add('reveal-ready')

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    document.querySelectorAll('[data-reveal]:not(.is-visible)').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [pathname])
}

/** Inline style for staggering siblings: delay = index × step. */
export function stagger(index: number) {
  return { '--i': index } as CSSProperties
}
