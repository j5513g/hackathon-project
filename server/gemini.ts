import { setTimeout as sleep } from 'node:timers/promises'
import { ApiError, GoogleGenAI, type Content, type GenerateContentConfig } from '@google/genai'
import { config } from './config.ts'

let client: GoogleGenAI | undefined
const TIMEOUT_MS = 15_000
const RETRY_DELAY_MS = 1500

export function errorStatus(err: unknown) {
  return err instanceof ApiError ? err.status : undefined
}

/** Rate limited or overloaded: worth telling the user to try again shortly. */
export function isBusy(err: unknown) {
  const status = errorStatus(err)
  return status === 429 || status === 503 || (err instanceof Error && /abort|timeout/i.test(`${err.name} ${err.message}`))
}

/** Another model may still work: busy, a server fault, or this model is gone (404). */
function canFallBack(err: unknown) {
  const status = errorStatus(err)
  return isBusy(err) || status === 404 || (status !== undefined && status >= 500)
}

/** Calls the chat model. If that fails, tries the fallback model, then the first one again. */
export async function generate(contents: Content[], options: GenerateContentConfig, retry = true) {
  client ??= new GoogleGenAI({ apiKey: config.geminiApiKey })
  const call = (model: string) =>
    client!.models.generateContent({
      model,
      contents,
      config: { temperature: 0.2, ...options, abortSignal: AbortSignal.timeout(TIMEOUT_MS) },
    })
  try {
    return await call(config.chatModel)
  } catch (err) {
    if (!retry || !canFallBack(err)) throw err
  }
  try {
    return await call(config.chatFallbackModel)
  } catch (err) {
    if (!canFallBack(err)) throw err
  }
  await sleep(RETRY_DELAY_MS)
  return call(config.chatModel)
}
