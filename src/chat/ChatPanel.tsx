import { useEffect, useRef } from 'react'
import { useLocation, useMatch } from 'react-router-dom'
import { Chat } from './Chat.tsx'
import { useChat } from './context.ts'

/** Slide-out assistant on every page except /ask, which shows the full chat. */
export function ChatPanel() {
  const { panelOpen, setPanelOpen } = useChat()
  const slug = useMatch('/articles/:slug')?.params.slug
  const onAskPage = useLocation().pathname === '/ask'
  const panel = useRef<HTMLElement>(null)
  const returnTo = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!panelOpen || onAskPage) return
    returnTo.current = document.activeElement as HTMLElement | null
    panel.current?.querySelector('textarea')?.focus({ preventScroll: true })
    return () => returnTo.current?.focus({ preventScroll: true })
  }, [panelOpen, onAskPage])

  if (onAskPage) return null

  return (
    <>
      <button
        type="button"
        className="button chat-launcher"
        aria-expanded={panelOpen}
        aria-controls="chat-panel"
        hidden={panelOpen}
        onClick={() => setPanelOpen(true)}
      >
        Ask a question
      </button>
      <aside
        id="chat-panel"
        ref={panel}
        className={panelOpen ? 'chat-panel is-open' : 'chat-panel'}
        role="dialog"
        aria-label="Ask a question"
        inert={!panelOpen}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setPanelOpen(false)
        }}
      >
        <div className="chat-panel-head">
          <h2>Ask</h2>
          <button type="button" className="link-button" onClick={() => setPanelOpen(false)}>
            Close
          </button>
        </div>
        <Chat articleSlug={slug} />
      </aside>
    </>
  )
}
