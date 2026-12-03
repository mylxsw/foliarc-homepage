import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { cloudflare } from '@cloudflare/vite-plugin'
import { themeBootstrap } from './src/lib/theme.ts'
import { PUBLISHED_ROUTES } from './src/lib/routes.ts'

// Vite serves the shared template on known document paths in development.
export default defineConfig({
  plugins: [
    {
      name: 'foliarc-html',
      enforce: 'pre',
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          const url = new URL(req.url ?? '/', 'http://localhost')
          if ((req.method !== 'GET' && req.method !== 'HEAD')
              || !PUBLISHED_ROUTES.some(route => route.path === url.pathname)) return next()

          try {
            const template = await readFile(resolve(server.config.root, 'index.html'), 'utf8')
            const html = await server.transformIndexHtml('/index.html', template, req.url)
            res.setHeader('Content-Type', 'text/html; charset=utf-8')
            res.end(req.method === 'HEAD' ? undefined : html)
          } catch (error) {
            next(error)
          }
        })
      },
      transformIndexHtml(html) {
        return html.replace('<!--theme-bootstrap-->', () => '<script>' + themeBootstrap + '</script>')
      },
    },
    react(),
    tailwindcss(),
    cloudflare(),
  ],
})
