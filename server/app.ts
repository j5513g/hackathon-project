import cors from '@fastify/cors'
import Fastify from 'fastify'
import { config, missingConfig } from './config.ts'
import { getPool } from './db.ts'
import { hybridSearch } from './search.ts'

export async function buildApp() {
  // Queries go in POST bodies, which Fastify doesn't log, so questions
  // never end up in server logs. Chat history stays in the browser.
  const app = Fastify({ logger: { level: 'info' } })

  if (config.corsOrigins.length) {
    await app.register(cors, { origin: config.corsOrigins, methods: ['GET', 'POST'] })
  }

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

  return app
}
