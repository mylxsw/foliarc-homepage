import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { cloudflare } from '@cloudflare/vite-plugin'

// The Cloudflare plugin runs worker/index.ts (with a local D1) inside `vite dev`
// and `vite preview`, so /api/* behaves exactly as it will on Workers.
export default defineConfig({
  plugins: [react(), tailwindcss(), cloudflare()],
})
