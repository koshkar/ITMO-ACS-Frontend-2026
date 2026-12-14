import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  root: 'client',
  plugins: [vue()],
  server: {
    fs: { deny: ['**/.data/**', '**/api/seed.json', '**/.env*', '**/*.{crt,pem}', '**/.git/**'] },
  },
})
