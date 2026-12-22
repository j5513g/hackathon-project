import cors from '@fastify/cors'
import rateLimit from '@fastify/rate-limit'
import fastifyStatic from '@fastify/static'
import Fastify from 'fastify'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { ask, type AskInput } from './ask.ts'
import { config, missingConfig } from './config.ts'
import { getPool } from './db.ts'
import { isBusy } from './gemini.ts'
import { hybridSearch } from './search.ts'

const DIST_DIR = join(import.meta.dirname, '..', 'dist')

export async function buildApp() {
  // Queries go in POST bodies, which Fastify doesn't log, so questions
  // never end up in server logs. Chat history stays in the browser.
  const app = Fastify({
    logger: { level: 'info' },
    // Behind a host's proxy, rate limits need the visitor's address, not the proxy's.
    trustProxy: config.behindProxy,
  })

  if (config.corsOrigins.length) {
    await app.register(cors, { origin: config.corsOrigins, methods: ['GET', 'POST'] })
  }

  await app.register(rateLimit, { global: false })

  app.get('/api/health', async () => {
    const missing = missingConfig()
    if (missing.length) return { ok: false, missing }
    try {
      const { rows } = await getPool().query('select count(*)::int as chunks from chunks')
      return { ok: true, chunks: rows[0].chunks }
    } catch (err) {
      app.log.error(err)
      return { ok: false, error: 'database unavailable' }
    }
  })

  app.post<{ Body: { query: string; limit?: number } }>(
    '/api/search',
    {
      schema: {
        body: {
          type: 'object',
          required: ['query'],
          additionalProperties: false,
          properties: {
            query: { type: 'string', minLength: 1, maxLength: 500 },
            limit: { type: 'integer', minimum: 1, maximum: 10, default: 5 },
          },
        },
      },
    },
    async (req, reply) => {
      const missing = missingConfig()
      if (missing.length) {
        return reply.code(503).send({ error: `Search is not configured (missing ${missing.join(', ')})` })
      }
      const query = req.body.query.trim()
      if (!query) return reply.code(400).send({ error: 'Empty query' })
      try {
        return await hybridSearch(query, req.body.limit)
      } catch (err) {
        req.log.error(err)
        return reply.code(502).send({ error: 'Search failed' })
      }
    },
  )

  app.post<{ Body: AskInput }>(
    '/api/ask',
    {
      // Each question costs one Gemini call and a search.
      config: { rateLimit: { max: 15, timeWindow: '1 minute' } },
      schema: {
        body: {
          type: 'object',
          required: ['question'],
          additionalProperties: false,
          properties: {
            question: { type: 'string', minLength: 1, maxLength: 1000 },
            mode: { type: 'string', enum: ['answer', 'tutor'], default: 'answer' },
            articleSlug: { type: 'string', maxLength: 100 },
            history: {
              type: 'array',
              maxItems: 8,
              default: [],
              items: {
                type: 'object',
                required: ['role', 'text'],
                additionalProperties: false,
                properties: {
                  role: { type: 'string', enum: ['user', 'assistant'] },
                  text: { type: 'string', maxLength: 4000 },
                },
              },
            },
          },
        },
      },
    },
    async (req, reply) => {
      const missing = missingConfig()
      if (missing.length) {
        return reply.code(503).send({ error: `The assistant is not configured (missing ${missing.join(', ')})` })
      }
      const question = req.body.question.trim()
      if (!question) return reply.code(400).send({ error: 'Empty question' })
      try {
        return await ask({ ...req.body, question })
      } catch (err) {
        req.log.error(err)
        if (isBusy(err)) return reply.code(503).send({ error: 'busy' })
        return reply.code(502).send({ error: 'The assistant could not answer' })
      }
    },
  )

  // In production this server also serves the built site. In dev, Vite does.
  if (existsSync(DIST_DIR)) {
    await app.register(fastifyStatic, {
      root: DIST_DIR,
      cacheControl: false,
      setHeaders: (res, path) => {
        // Files in assets/ have a content hash in their name, so they never change.
        res.header('cache-control', path.includes('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache')
      },
    })
  }
  app.setNotFoundHandler((req, reply) => {
    // Page addresses like /topics are handled by React in the browser.
    const isPage = req.method === 'GET' && !req.url.startsWith('/api/') && !req.url.startsWith('/assets/')
    if (isPage && existsSync(DIST_DIR)) return reply.sendFile('index.html')
    return reply.code(404).send({ error: 'Not found' })
  })

  return app
}
