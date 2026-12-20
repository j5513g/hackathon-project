import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { requireConfig } from '../config.ts'
import { closePool, getPool } from '../db.ts'

requireConfig()
await getPool().query(readFileSync(join(import.meta.dirname, '..', 'schema.sql'), 'utf8'))
console.log('Schema ready.')
await closePool()
