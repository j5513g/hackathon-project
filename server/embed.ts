import { setTimeout as sleep } from 'node:timers/promises'
import { ApiError, GoogleGenAI } from '@google/genai'
import { config, EMBED_DIM } from './config.ts'

type TaskType = 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY'

let client: GoogleGenAI | undefined
const BATCH_SIZE = 50
const MAX_WAITS = 6

/** The free tier allows 100 embeddings a minute; on a 429, wait as long as Google asks. */
async function withRetry<T>(call: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await call()
    } catch (err) {
      if (!(err instanceof ApiError) || err.status !== 429 || attempt >= MAX_WAITS) throw err
      const seconds = Number(err.message.match(/retry in ([\d.]+)s/)?.[1] ?? 30)
      await sleep((seconds + 1) * 1000)
    }
  }
}

export async function embed(texts: string[], taskType: TaskType): Promise<number[][]> {
  client ??= new GoogleGenAI({ apiKey: config.geminiApiKey })
  const out: number[][] = []
  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE)
    const res = await withRetry(() =>
      client!.models.embedContent({
      model: config.embedModel,
      contents: batch,
      config: { taskType, outputDimensionality: EMBED_DIM },
      }),
    )
    const vectors = res.embeddings?.map((e) => e.values ?? []) ?? []
    if (vectors.length !== batch.length || vectors.some((v) => v.length !== EMBED_DIM)) {
      throw new Error(`Gemini returned ${vectors.length} embeddings for ${batch.length} texts, or the wrong size`)
    }
    out.push(...vectors)
  }
  return out
}

export async function embedQuery(text: string) {
  return (await embed([text], 'RETRIEVAL_QUERY'))[0]
}
