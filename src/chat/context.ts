import { createContext, useContext } from 'react'
import type { AskReply, Mode } from '../api.ts'

export type Message = { id: string; role: 'user'; text: string } | { id: string; role: 'assistant'; reply: AskReply }

export type ChatState = {
  messages: Message[]
  mode: Mode
  setMode: (mode: Mode) => void
  pending: boolean
  error: string
  /** Resolves to false if the question wasn't answered, so the input can restore it. */
  send: (question: string, articleSlug?: string) => Promise<boolean>
  clear: () => void
  panelOpen: boolean
  setPanelOpen: (open: boolean) => void
}

export const ChatContext = createContext<ChatState | null>(null)

export function useChat() {
  const chat = useContext(ChatContext)
  if (!chat) throw new Error('useChat must be used inside ChatProvider')
  return chat
}
