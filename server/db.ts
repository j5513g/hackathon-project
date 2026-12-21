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
      connectionTimeoutMillis: 10_000,
    })
    // Supabase can drop idle connections. Without a listener that would crash the server.
    pool.on('error', (err) => console.warn('Idle database connection dropped:', err.message))
  }
  return pool
}

/** Runs a read-only query, once more if the connection was dropped. */
export async function readQuery(sql: string, params: unknown[] = []) {
  try {
    return await getPool().query(sql, params)
  } catch (err) {
    // Errors from Postgres itself have a severity; the rest are connection problems.
    if (err instanceof Error && 'severity' in err) throw err
    return getPool().query(sql, params)
  }
}

/** Formats a JS array as a pgvector literal. */
export function toVector(values: number[]) {
  return `[${values.join(',')}]`
}

export async function closePool() {
  await pool?.end()
  pool = undefined
}
