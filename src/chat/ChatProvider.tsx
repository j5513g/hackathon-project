import { useEffect, useRef, useState, type ReactNode } from 'react'
import { askApi, BusyError, type Mode, type Turn } from '../api.ts'
import { ChatContext, type Message } from './context.ts'

// Chat history lives only in this browser. The server never stores it.
const STORAGE_KEY = 'money-questions-chat'
const MAX_SAVED = 40
const MAX_HISTORY = 6

function load(): Message[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (!Array.isArray(saved)) return []
    const messages: Message[] = saved.filter((m) =>
      m?.role === 'user'
        ? typeof m.text === 'string'
        : typeof m?.reply?.text === 'string' && Array.isArray(m.reply.citations) && Array.isArray(m.reply.articles),
    )
    // The page was closed before this question got its answer.
    if (messages.at(-1)?.role === 'user') messages.pop()
    return messages
  } catch {
    return []
  }
}

function save(messages: Message[]) {
  try {
    if (messages.length) localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_SAVED)))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage can be full or blocked; the chat still works for this visit.
  }
}

const toTurn = (m: Message): Turn =>
  m.role === 'user'
    ? { role: 'user', text: m.text }
    : { role: 'assistant', text: m.reply.text.replace(/\s*\[\d+\]/g, '').slice(0, 4000) }

export function ChatProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<Message[]>(load)
  const [mode, setMode] = useState<Mode>('answer')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [panelOpen, setPanelOpen] = useState(false)
  const request = useRef<AbortController | null>(null)

  useEffect(() => save(messages), [messages])

  async function send(question: string, articleSlug?: string) {
    if (request.current) return false
    const controller = new AbortController()
    request.current = controller
    const userMessage: Message = { id: crypto.randomUUID(), role: 'user', text: question }
    const history = messages.slice(-MAX_HISTORY).map(toTurn)
    setMessages((all) => [...all, userMessage])
    setError('')
    setPending(true)
    try {
      const reply = await askApi({ question, mode, articleSlug, history }, controller.signal)
      setMessages((all) => [...all, { id: crypto.randomUUID(), role: 'assistant', reply }])
      return true
    } catch (err) {
      if (controller.signal.aborted) return true
      // Take the unanswered question back out so it can be sent again.
      setMessages((all) => all.filter((m) => m !== userMessage))
      setError(
        err instanceof BusyError
          ? 'The assistant is busy right now. Wait a minute, then try again.'
          : 'The assistant is unavailable right now. You can still search the articles.',
      )
      return false
    } finally {
      if (request.current === controller) {
        request.current = null
        setPending(false)
      }
    }
  }

  function clear() {
    request.current?.abort()
    request.current = null
    setPending(false)
    setMessages([])
    setError('')
  }

  return (
    <ChatContext value={{ messages, mode, setMode, pending, error, send, clear, panelOpen, setPanelOpen }}>
      {children}
    </ChatContext>
  )
}
