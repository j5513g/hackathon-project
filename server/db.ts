import pg from 'pg'
import { config } from './config.ts'

let pool: pg.Pool | undefined

export function getPool() {
  if (!pool) {
    const url = new URL(config.databaseUrl)
    const local = ['localhost', '127.0.0.1'].includes(url.hostname)
    // sslmode in the URL would override the ssl option below, so drop it.
    url.searchParams.delete('sslmode')
    pool = new pg.Pool({
      connectionString: url.toString(),
      // Supabase requires TLS; its certificate chain isn't in Node's default store.
      ssl: local ? false : { rejectUnauthorized: false },
      max: 5,
    })
  }
  return pool
}

/** Formats a JS array as a pgvector literal. */
export function toVector(values: number[]) {
  return `[${values.join(',')}]`
}

export async function closePool() {
  await pool?.end()
  pool = undefined
}
