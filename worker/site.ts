import { assetPath, pagePath, routeFor } from '../src/lib/routes'
import { themeBootstrap } from '../src/lib/theme'

const mimeTypes: Readonly<Record<string, string>> = {
  '/llms.txt': 'text/plain; charset=utf-8',
  '/robots.txt': 'text/plain; charset=utf-8',
  '/sitemap.xml': 'application/xml; charset=utf-8',
  '/manifest.webmanifest': 'application/manifest+json',
}

const htmlSecurity: HeadersInit = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
}

const redemptionCsp = [
  "default-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
].join('; ')

let themeHash: Promise<string> | undefined
function themeSource() {
  themeHash ??= crypto.subtle.digest('SHA-256', new TextEncoder().encode(themeBootstrap))
    .then(digest => "'sha256-" + btoa(String.fromCharCode(...new Uint8Array(digest))) + "'")
  return themeHash
}

let csp: Promise<string> | undefined
function contentSecurityPolicy() {
  csp ??= themeSource().then(hash => {
    return [
      "default-src 'self'",
      // Cloudflare automatically injects its existing, versioned Web Analytics beacon.
      `script-src 'self' ${hash} https://static.cloudflareinsights.com/beacon.min.js https://static.cloudflareinsights.com/beacon.min.js/ https://challenges.cloudflare.com`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "connect-src 'self' https://challenges.cloudflare.com",
      "frame-src https://challenges.cloudflare.com",
      "object-src 'none'",
      "base-uri 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
    ].join('; ')
  })
  return csp
}

async function htmlResponse(asset: Response, status = asset.status) {
  const headers = new Headers(asset.headers)
  for (const [name, value] of Object.entries(htmlSecurity)) headers.set(name, value)
  headers.set('Content-Security-Policy', await contentSecurityPolicy())
  headers.set('Cache-Control', status === 404 ? 'no-store' : 'no-cache')
  if (status === 404) {
    headers.delete('ETag')
    headers.set('X-Robots-Tag', 'noindex')
  }
  return new Response(asset.body, { status, headers })
}

export async function serveSite(request: Request, assets: Fetcher) {
  const url = new URL(request.url)
  const route = routeFor(url.pathname)
  const method = request.method
  if (method !== 'GET' && method !== 'HEAD') return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } })

  const fetchPage = (path: string, headers?: Headers) => {
    const assetUrl = new URL(path, url)
    return assets.fetch(new Request(assetUrl, { method, headers }))
  }

  if (route.page === 'handbook-redeem') {
    const asset = await fetchPage(assetPath(route))
    if (asset.ok) {
      const headers = new Headers(asset.headers)
      for (const [name, value] of Object.entries(htmlSecurity)) headers.set(name, value)
      headers.set('Content-Security-Policy', redemptionCsp + "; script-src 'self' " + await themeSource())
      headers.set('Cache-Control', 'no-store, no-transform')
      headers.set('Referrer-Policy', 'no-referrer')
      headers.set('X-Robots-Tag', 'noindex, nofollow')
      headers.delete('ETag')
      return new Response(asset.body, { status: asset.status, headers })
    }
    await asset.body?.cancel()
    return htmlResponse(await fetchPage(assetPath({ ...route, page: '404' })), 404)
  }

  if (route.page !== '404') {
    return htmlResponse(await fetchPage(assetPath(route), request.headers))
  }

  // Canonicalize slash-only variants of known routes. Everything else must match an asset.
  const candidate = routeFor(url.pathname.endsWith('/') ? url.pathname.slice(0, -1) : url.pathname + '/')
  if (candidate.page !== '404') {
    url.pathname = pagePath(candidate.page, candidate.language)
    return Response.redirect(url.href, 308)
  }

  if (!url.pathname.toLowerCase().endsWith('.html')) {
    const asset = await assets.fetch(request)
    if (asset.status !== 404) {
      const mime = mimeTypes[url.pathname]
      const hashedAsset = /^\/assets\/.+-[\w-]{8,}\.(?:js|css)$/.test(url.pathname)
      const brandImage = /^\/(?:og-image|favicon(?:-\d+x\d+)?|apple-touch-icon|foliarc-icon)\.png$/.test(url.pathname)
      const handbookImage = /^\/handbook\/(?:cover|p\d+)\.webp$|^\/handbook\/share-og-1200x630-(?:zh|en|zhtw)\.png$/.test(url.pathname)
      if (mime || hashedAsset || brandImage || handbookImage) {
        const headers = new Headers(asset.headers)
        if (mime) headers.set('Content-Type', mime)
        if (hashedAsset) headers.set('Cache-Control', 'public, max-age=31536000, immutable')
        if (brandImage || handbookImage) headers.set('Cache-Control', 'public, max-age=604800')
        return new Response(asset.body, { status: asset.status, headers })
      }
      return asset
    }
  }

  return htmlResponse(await fetchPage(assetPath(route)), 404)
}
