import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { localeFor, routeFor } from './lib/routes'

const root = document.getElementById('root')!
const route = routeFor(location.pathname)
const app = <StrictMode><App route={route} /></StrictMode>

if (root.hasChildNodes()) {
  hydrateRoot(root, app)
} else {
  // The Vite development server renders the unbuilt template.
  document.documentElement.lang = localeFor(route.language).hreflang
  createRoot(root).render(app)
}
