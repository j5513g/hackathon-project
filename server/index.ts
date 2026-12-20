import { buildApp } from './app.ts'
import { config, missingConfig } from './config.ts'

const app = await buildApp()
const missing = missingConfig()
if (missing.length) app.log.warn(`Search disabled until these are set in .env: ${missing.join(', ')}`)

await app.listen({ port: config.port, host: config.host })
