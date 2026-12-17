/**
 * Foliarc homepage Worker.
 *
 * The Worker serves the prerendered site through Workers Static Assets.
 *
 *   GET  /api/health    → liveness + whether D1 is bound and migrated
 *   POST /api/waitlist  → join the early-bird waitlist (email only)
 */
import { pruneDownloadData } from './download-events'
import { APP_DOWNLOAD_TARGETS, handleAppDownload } from './app-download'
import { handbookStatus, handleHandbookClaim, handleHandbookDownload, type HandbookEnv } from './handbook'
import { readBody, type Json } from './request-body'
import { serveSite } from './site'
import { normalizeEmail, isValidEmail } from './email'
import { allowWaitlistRequest, isDisposableEmail, verifyTurnstile } from './waitlist-protection'

export interface Env extends HandbookEnv {
  ASSETS?: Fetcher
  APPRISE_URL?: string
  APPRISE_TAG?: string
  APPRISE_BASIC_AUTH?: string
}

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
}

const MAX_FIELD = 256

export const MESSAGES = {
  joined: '预约成功！已为你锁定 $9.99 全平台首发买断价，上线时会发邮件通知你。',
  already: '这个邮箱已预约，$9.99 首发买断价已为你保留。',
  invalid: '请输入有效的邮箱地址',
  disposable: '请使用常用邮箱，暂不支持一次性临时邮箱。',
  limited: '请求过于频繁，请稍后再试。',
  captchaRequired: '请先完成人机验证。',
  captchaFailed: '验证未通过，请重试。',
  captchaUnavailable: '暂时无法加载验证，请稍后再试。',
  badRequest: '请求格式不正确',
  noDb: '暂时无法预约，请稍后再试。',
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

async function notifyNewSignup(
  db: D1Database,
  apprise: { url: string; basicAuth: string; tag: string },
  signup: { email: string; source: string | null; country: string | null },
) {
  try {
    const time = new Date().toISOString()
    const count = await db.prepare('SELECT COUNT(*) AS total FROM waitlist_signups').first<{ total: number }>()
    const form = new FormData()
    form.set('tag', apprise.tag)
    form.set('body', [
      '🎉 Foliarc 新早鸟用户加入',
      `邮箱: ${signup.email}`,
      `当前总人数: ${count?.total ?? '未知'}`,
      `来源: ${signup.source ?? '未标记'} | 地区: ${signup.country ?? '未知'}`,
      `时间: ${time}`,
    ].join('\n'))

    const response = await fetch(apprise.url, {
      method: 'POST',
      headers: { Authorization: `Basic ${btoa(apprise.basicAuth)}` },
      body: form,
      redirect: 'manual',
      signal: AbortSignal.timeout(5000),
    })
    if (!response.ok) console.warn('[waitlist] Apprise returned HTTP', response.status)
    await response.body?.cancel()
  } catch {
    console.warn('[waitlist] Apprise notification failed')
  }
}

export async function handleWaitlist(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { DB: db, TURNSTILE_SECRET_KEY: turnstileSecret } = env
  if (!db) return json({ ok: false, error: 'storage_unavailable', message: MESSAGES.noDb }, 503)

  const ip = request.headers.get('CF-Connecting-IP')
  if (!ip) return json({ ok: false, error: 'bad_request', message: MESSAGES.badRequest }, 400)

  try {
    if (!await allowWaitlistRequest(db, ip)) {
      return json({ ok: false, error: 'rate_limited', message: MESSAGES.limited }, 429)
    }
  } catch {
    console.error('[waitlist] rate limit storage unavailable')
    return json({ ok: false, error: 'storage_unavailable', message: MESSAGES.noDb }, 503)
  }

  const body = await readBody(request)
  if (!body) return json({ ok: false, error: 'bad_request', message: MESSAGES.badRequest }, 400)

  const email = normalizeEmail(body.email)
  if (!isValidEmail(email)) return json({ ok: false, error: 'invalid_email', message: MESSAGES.invalid }, 422)
  if (isDisposableEmail(email)) return json({ ok: false, error: 'disposable_email', message: MESSAGES.disposable }, 400)

  const token = typeof body.turnstileToken === 'string' ? body.turnstileToken.trim() : ''
  if (!token) return json({ ok: false, error: 'captcha_required', message: MESSAGES.captchaRequired }, 400)
  if (token.length > 2048) return json({ ok: false, error: 'captcha_failed', message: MESSAGES.captchaFailed }, 403)

  const verification = turnstileSecret ? await verifyTurnstile(turnstileSecret, token, ip) : 'unavailable'
  if (verification === 'unavailable') {
    return json({ ok: false, error: 'captcha_unavailable', message: MESSAGES.captchaUnavailable }, 503)
  }
  if (verification !== 'verified') {
    return json({ ok: false, error: 'captcha_failed', message: MESSAGES.captchaFailed }, 403)
  }

  // A honeypot match can look successful, but cannot write a signup.
  if (clip(body.company)) return json({ ok: true, status: 'joined', message: MESSAGES.joined })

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
    const result = await db.prepare(
      `INSERT INTO waitlist_signups (email, locale, referer, utm_source, utm_medium, utm_campaign, country, user_agent)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
       ON CONFLICT(email) DO NOTHING`,
    )
      .bind(email, row.locale, row.referer, row.utm_source, row.utm_medium, row.utm_campaign, row.country, row.user_agent)
      .run()

    if (result.meta.changes === 0) {
      return json({ ok: true, status: 'already_joined', message: MESSAGES.already })
    }
    if (env.APPRISE_URL && env.APPRISE_BASIC_AUTH) {
      ctx.waitUntil(notifyNewSignup(
        db,
        { url: env.APPRISE_URL, basicAuth: env.APPRISE_BASIC_AUTH, tag: env.APPRISE_TAG || 'event' },
        { email, source: row.utm_source, country: row.country },
      ))
    }
    return json({ ok: true, status: 'joined', message: MESSAGES.joined }, 201)
  } catch (error) {
    const message = String(error)
    if (message.includes('no such table')) {
      console.error('[waitlist] Table missing. Apply migrations: npm run db:migrate:local / db:migrate:remote')
      return json({ ok: false, error: 'storage_unavailable', message: MESSAGES.noDb }, 503)
    }
    console.error('[waitlist] insert failed')
    return json({ ok: false, error: 'server_error', message: MESSAGES.server }, 500)
  }
}

async function handleHealth(env: Env): Promise<Response> {
  let database: 'ok' | 'missing_binding' | 'not_migrated' | 'error' = 'missing_binding'
  if (env.DB) {
    try {
      await env.DB.batch([
        env.DB.prepare('SELECT 1 FROM waitlist_signups LIMIT 1'),
        env.DB.prepare('SELECT 1 FROM waitlist_rate_limits LIMIT 1'),
      ])
      database = 'ok'
    } catch (error) {
      database = String(error).includes('no such table') ? 'not_migrated' : 'error'
    }
  }
  return json({ ok: database === 'ok', service: 'foliarc-homepage', database, time: new Date().toISOString() })
}

export default {
  async scheduled(_controller, env: Env) {
    if (!env.DB) return
    if (env.HANDBOOK_ENABLED !== 'true' && APP_DOWNLOAD_TARGETS.length === 0) {
      const tables = await env.DB.prepare(`
        SELECT COUNT(*) AS total FROM sqlite_master
        WHERE type = 'table' AND name IN ('handbook_claims', 'download_events')
      `).first<number>('total')
      if (tables !== 2) return
    }
    await pruneDownloadData(env.DB)
  },

  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const { pathname } = new URL(request.url)

    if (pathname === '/api/health') {
      if (request.method !== 'GET' && request.method !== 'HEAD') return methodNotAllowed('GET, HEAD')
      return handleHealth(env)
    }

    if (pathname === '/api/waitlist') {
      if (request.method !== 'POST') return methodNotAllowed('POST')
      return handleWaitlist(request, env, ctx)
    }

    if (pathname === '/api/handbook/status') {
      if (request.method !== 'GET') return methodNotAllowed('GET')
      return handbookStatus(env)
    }

    if (pathname === '/api/handbook/claim') {
      if (request.method !== 'POST') return methodNotAllowed('POST')
      return handleHandbookClaim(request, env)
    }

    if (pathname === '/api/handbook/download') {
      if (request.method !== 'POST') return methodNotAllowed('POST')
      return handleHandbookDownload(request, env)
    }

    if (pathname === '/api/download/app') {
      if (request.method !== 'POST') return methodNotAllowed('POST')
      return handleAppDownload(request, env.DB, APP_DOWNLOAD_TARGETS)
    }

    if (pathname.startsWith('/api/')) return json({ ok: false, error: 'not_found' }, 404)

    return env.ASSETS ? serveSite(request, env.ASSETS) : new Response('Not found', { status: 404 })
  },
} satisfies ExportedHandler<Env>

function methodNotAllowed(allow: string): Response {
  return new Response(JSON.stringify({ ok: false, error: 'method_not_allowed' }), {
    status: 405,
    headers: { ...JSON_HEADERS, Allow: allow },
  })
}
