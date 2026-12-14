import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { once } from 'node:events'
import { createServer, preview } from 'vite'
import createApi from './api/server.cjs'

const db = '.data/db.json'
mkdirSync('.data', { recursive: true })
if (!existsSync(db)) copyFileSync('api/seed.json', db)

// ОС выбирает свободный порт для API. В браузере все запросы идут через /api.
const api = createApi(db).listen(0, '127.0.0.1')
await once(api, 'listening')
const target = 'http://127.0.0.1:' + api.address().port
const settings = { host: '127.0.0.1', port: 5178, proxy: { '/api': target } }

try {
  const app = process.argv.includes('--preview')
    ? await preview({ preview: settings })
    : await createServer({ server: settings })
  if (!app.httpServer.listening) await app.listen()
  app.httpServer.on('close', () => api.close())
  app.printUrls()
} catch (error) {
  api.close()
  throw error
}
