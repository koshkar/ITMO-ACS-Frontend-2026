import { fileURLToPath, URL } from 'node:url'
import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import jsonServer from 'json-server'

function mountApi(server) {
  const db = '.data/db.json'
  mkdirSync('.data', { recursive: true })
  if (!existsSync(db)) copyFileSync('seed.json', db)

  const api = jsonServer.create()
  api.use(jsonServer.router(db))
  server.middlewares.use('/api', api)
}

export default defineConfig({
  plugins: [
    vue(),
    {
      name: 'notes-api',
      configureServer: mountApi,
      configurePreviewServer: mountApi,
    },
  ],
  server: { watch: { ignored: ['**/.data/**'] } },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
})
