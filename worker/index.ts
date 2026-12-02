/**
 * Foliarc homepage Worker.
 *
 * Static assets (the React site) are served by Workers Static Assets; this
 * Worker only runs for `/api/*` (see `run_worker_first` in wrangler.jsonc).
 *
 *   GET  /api/health    → liveness + whether D1 is bound and migrated
 *   POST /api/waitlist  → join the early-bird waitlist (email only)
 */
import { normalizeEmail, isValidEmail } from './email'

export interface Env {
  DB?: D1Database
  ASSETS?: Fetcher
}

type Json = Record<string, unknown>

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
}

const MAX_BODY_BYTES = 4 * 1024
const MAX_FIELD = 256

export const MESSAGES = {
  joined: '已加入早鸟队列，已为你锁定 $9.99 全平台买断价。上线时邮件通知你。',
  already: '已在早鸟队列中，已锁定 $9.99 早鸟价。',
  invalid: '请输入有效的邮箱地址',
  badRequest: '请求格式不正确',
  noDb: '早鸟队列暂时不可用，请稍后再试。',
  server: '服务暂时繁忙，请稍后再试。',
} as const

function json(body: Json, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS })
}

/** Trim, drop control characters and cap the length of optional metadata. */
function clip(value: unknown, max = MAX_FIELD): string | null {
  if (typeof value !== 'string') return null
  // eslint-disable-next-line no-control-regex
  const cleaned = value.replace(/[\u0000-\u001f\u007f]/g, '').trim()
  return cleaned ? cleaned.slice(0, max) : null
}

async function readBody(request: Request): Promise<Json | null> {
  const declared = Number(request.headers.get('Content-Length') ?? 0)
  if (declared > MAX_BODY_BYTES) return null
  const text = await request.text()
  if (text.length > MAX_BODY_BYTES) return null
  const type = request.headers.get('Content-Type') ?? ''
  try {
    if (type.includes('application/x-www-form-urlencoded')) {
      return Object.fromEntries(new URLSearchParams(text))
    }
    const parsed: unknown = JSON.parse(text || '{}')
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Json) : null
  } catch {
    return null
  }
}

export async function handleWaitlist(request: Request, env: Env): Promise<Response> {
  const body = await readBody(request)
  if (!body) return json({ ok: false, error: 'bad_request', message: MESSAGES.badRequest }, 400)

  // Honeypot: real visitors never see or fill `company`. Pretend success so
  // bots get no signal, but store nothing.
  if (clip(body.company)) return json({ ok: true, status: 'joined', message: MESSAGES.joined })

  const email = normalizeEmail(body.email)
  if (!email || !isValidEmail(email)) {
    return json({ ok: false, error: 'invalid_email', message: MESSAGES.invalid }, 422)
  }

  if (!env.DB) {
    console.warn('[waitlist] D1 binding "DB" is missing. Run `npm run db:migrate:local` and use `npm run dev`.')
    return json({ ok: false, error: 'storage_unavailable', message: MESSAGES.noDb }, 503)
  }

  const cf = (request as Request & { cf?: { country?: string } }).cf
  const row = {
    locale: clip(body.locale, 35) ?? clip(request.headers.get('Accept-Language')?.split(',')[0], 35),
    referer: clip(body.referrer) ?? clip(request.headers.get('Referer')),
    utm_source: clip(body.utm_source, 100),
    utm_medium: clip(body.utm_medium, 100),
    utm_campaign: clip(body.utm_campaign, 100),
    country: clip(cf?.country, 8),
    user_agent: clip(request.headers.get('User-Agent'), 512),
  }

  try {
    // ON CONFLICT DO NOTHING: a repeat sign-up is not an error, and we never
    // reveal anything about the existing row.
    const result = await env.DB.prepare(
      `INSERT INTO waitlist_signups (email, locale, referer, utm_source, utm_medium, utm_campaign, country, user_agent)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
       ON CONFLICT(email) DO NOTHING`,
    )
      .bind(email, row.locale, row.referer, row.utm_source, row.utm_medium, row.utm_campaign, row.country, row.user_agent)
      .run()

    if (result.meta.changes === 0) {
      return json({ ok: true, status: 'already_joined', message: MESSAGES.already })
    }
    return json({ ok: true, status: 'joined', message: MESSAGES.joined }, 201)
  } catch (error) {
    const message = String(error)
    if (message.includes('no such table')) {
      console.error('[waitlist] Table missing. Apply migrations: npm run db:migrate:local / db:migrate:remote')
      return json({ ok: false, error: 'storage_unavailable', message: MESSAGES.noDb }, 503)
    }
    console.error('[waitlist] insert failed', message)
    return json({ ok: false, error: 'server_error', message: MESSAGES.server }, 500)
  }
}

async function handleHealth(env: Env): Promise<Response> {
  let database: 'ok' | 'missing_binding' | 'not_migrated' | 'error' = 'missing_binding'
  if (env.DB) {
    try {
      await env.DB.prepare('SELECT 1 FROM waitlist_signups LIMIT 1').first()
      database = 'ok'
    } catch (error) {
      database = String(error).includes('no such table') ? 'not_migrated' : 'error'
    }
  }
  return json({ ok: database === 'ok', service: 'foliarc-homepage', database, time: new Date().toISOString() })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url)

    if (pathname === '/api/health') {
      if (request.method !== 'GET' && request.method !== 'HEAD') return methodNotAllowed('GET, HEAD')
      return handleHealth(env)
    }

    if (pathname === '/api/waitlist') {
      if (request.method !== 'POST') return methodNotAllowed('POST')
      return handleWaitlist(request, env)
    }

    if (pathname.startsWith('/api/')) return json({ ok: false, error: 'not_found' }, 404)

    // Anything else falls through to the static site.
    return env.ASSETS ? env.ASSETS.fetch(request) : new Response('Not found', { status: 404 })
  },
} satisfies ExportedHandler<Env>

function methodNotAllowed(allow: string): Response {
  return new Response(JSON.stringify({ ok: false, error: 'method_not_allowed' }), {
    status: 405,
    headers: { ...JSON_HEADERS, Allow: allow },
  })
}
