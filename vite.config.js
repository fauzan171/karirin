import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Dev: forward /api to Hono on wrangler dev (prod is same-origin via Worker)
      "/api": "http://localhost:8787",
    },
  },
})
