// Reads settings from the environment. `npm run api` loads .env first.
export const EMBED_DIM = 768 // must match vector(768) in schema.sql

export const config = {
  port: Number(process.env.PORT ?? 8787),
  host: process.env.HOST ?? '127.0.0.1',
  /** Render sets RENDER=true. */
  behindProxy: Boolean(process.env.RENDER),
  databaseUrl: process.env.DATABASE_URL ?? '',
  geminiApiKey: process.env.GEMINI_API_KEY ?? '',
  embedModel: process.env.GEMINI_EMBED_MODEL ?? 'gemini-embedding-001',
  chatModel: process.env.GEMINI_CHAT_MODEL ?? 'gemini-3.5-flash-lite',
  /** Used once when the main chat model is overloaded or too slow. */
  chatFallbackModel: process.env.GEMINI_CHAT_FALLBACK_MODEL ?? 'gemini-3.1-flash-lite',
  /** Comma-separated origins allowed to call the API from another host (step 6). */
  corsOrigins: (process.env.CORS_ORIGIN ?? '').split(',').map((s) => s.trim()).filter(Boolean),
}

export function missingConfig() {
  const missing: string[] = []
  if (!config.databaseUrl) missing.push('DATABASE_URL')
  if (!config.geminiApiKey) missing.push('GEMINI_API_KEY')
  return missing
}

export function requireConfig() {
  const missing = missingConfig()
  if (missing.length) {
    throw new Error(`Missing ${missing.join(', ')}. Copy .env.example to .env and fill it in.`)
  }
}
