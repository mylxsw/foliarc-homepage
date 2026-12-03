import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    ssr: 'scripts/prerender.tsx',
    outDir: 'dist/prerender',
    emptyOutDir: true,
  },
})
