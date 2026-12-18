import { AwsClient } from 'aws4fetch'
import { LANGUAGES, ORIGIN, localeFor, type Language } from '../src/lib/routes'
import { downloadAttempt, downloadRedirect, downloadSource, startDownload } from './download-events'
import { normalizeEmail, isValidEmail } from './email'
import { sealClaimEmail } from './handbook-identity'
import { resendMailer } from './handbook-mail'
import { readBody, type Json } from './request-body'
import { allowWaitlistRequest, isDisposableEmail, verifyTurnstile } from './waitlist-protection'

export interface HandbookEnv {
  DB?: D1Database
  TURNSTILE_SECRET_KEY?: string
  HANDBOOK_ENABLED?: string
  HANDBOOK_TOKEN_SECRET?: string
  HANDBOOK_EMAIL_KEY?: string
  HANDBOOK_R2_ACCOUNT_ID?: string
  HANDBOOK_R2_BUCKET?: string
  HANDBOOK_R2_ACCESS_KEY_ID?: string
  HANDBOOK_R2_SECRET_ACCESS_KEY?: string
  HANDBOOK_RESEND_API_KEY?: string
  HANDBOOK_MAIL_FROM?: string
}

const CLAIM_SECONDS = 7 * 24 * 3600
const RESEND_COOLDOWN = 600
const DOWNLOAD_SECONDS = 120
const BOOK_ID = 'anthropic-ai-agent-engineering-handbook-zh'
const BOOK_VERSION = '2026-12-8c5cf7b9'
const OBJECT_KEY = `handbooks/${BOOK_ID}/${BOOK_VERSION}/handbook-zh.pdf`
const encoder = new TextEncoder()
const privateHeaders = {
  'Cache-Control': 'no-store',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow',
}

function json(body: Json, status: number) {
  return Response.json(body, { status, headers: privateHeaders })
}

function fail(error: string, status: number) {
  return json({ ok: false, error }, status)
}

function r2Config(env: HandbookEnv) {
  const { HANDBOOK_R2_ACCOUNT_ID: account, HANDBOOK_R2_BUCKET: bucket,
    HANDBOOK_R2_ACCESS_KEY_ID: accessKeyId, HANDBOOK_R2_SECRET_ACCESS_KEY: secretAccessKey } = env
  if (!account || !/^[0-9a-f]{32}$/.test(account)
    || !bucket || !/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(bucket)
    || !accessKeyId || !secretAccessKey) return null
  return { account, bucket, accessKeyId, secretAccessKey }
}

async function signingKey(secret: string) {
  return crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'])
}

async function mac(key: CryptoKey, value: string) {
  const bytes = await crypto.subtle.sign('HMAC', key, encoder.encode(value))
  return Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, '0')).join('')
}

type Claim = { id: string; locale: Language; mail_accepted_at: number | null }

export function handbookAvailable(env: HandbookEnv) {
  return env.HANDBOOK_ENABLED === 'true' && !!env.DB && !!env.TURNSTILE_SECRET_KEY
    && (env.HANDBOOK_TOKEN_SECRET?.length ?? 0) >= 32
    && /^[0-9a-f]{64}$/.test(env.HANDBOOK_EMAIL_KEY ?? '')
    && !!r2Config(env) && !!env.HANDBOOK_RESEND_API_KEY && !!env.HANDBOOK_MAIL_FROM
}

export function handbookStatus(env: HandbookEnv) {
  return json({ available: handbookAvailable(env) }, 200)
}

export async function handleHandbookClaim(request: Request, env: HandbookEnv) {
  const { DB: db, TURNSTILE_SECRET_KEY: captcha, HANDBOOK_TOKEN_SECRET: secret,
    HANDBOOK_EMAIL_KEY: emailKey, HANDBOOK_RESEND_API_KEY: apiKey, HANDBOOK_MAIL_FROM: from } = env
  if (!handbookAvailable(env) || !db || !captcha || !secret || !apiKey || !from) {
    return fail('unavailable', 503)
  }

  const ip = request.headers.get('CF-Connecting-IP')
  if (!ip) return fail('bad_request', 400)

  try {
    if (!await allowWaitlistRequest(db, ip, 'handbook')) return fail('rate_limited', 429)
    const body = await readBody(request)
    if (!body) return fail('bad_request', 400)
    if (body.downloadNotice !== true) return fail('notice_required', 400)
    const email = normalizeEmail(body.email)
    if (!isValidEmail(email)) return fail('invalid_email', 422)
    if (isDisposableEmail(email)) return fail('disposable_email', 400)
    if (typeof body.company === 'string' && body.company.trim()) return fail('bad_request', 400)
    const token = typeof body.turnstileToken === 'string' ? body.turnstileToken.trim() : ''
    if (!token || token.length > 2048) return fail('captcha_required', 400)
    const verification = await verifyTurnstile(captcha, token, ip)
    if (verification === 'unavailable') return fail('captcha_unavailable', 503)
    if (verification !== 'verified') return fail('captcha_failed', 403)

    const language = LANGUAGES.find(item => item.code === body.locale)?.code ?? 'zh-CN'
    const key = await signingKey(secret)
    const recipient = await mac(key, 'recipient:' + email)
    const now = Math.floor(Date.now() / 1000)
    const recent = now - RESEND_COOLDOWN
    const claimId = crypto.randomUUID()
    const encrypted = body.emailLookupConsent === true
      ? await sealClaimEmail(email, claimId, emailKey)
      : null
    // D1 executes the conditional insert and lookup atomically. A transient mail
    // failure can retry the same claim inside the cooldown using provider idempotency.
    // A refusal wins for the entire cooldown, even when a claim was accepted
    // or another submission is still sending. An opt-in cannot attach to a
    // link originally requested without consent. The mail payload stays stable.
    const [, , , lookup] = await db.batch<Claim>([
      db.prepare(`
        INSERT INTO handbook_claims (id, recipient_hash, locale, source, created_at, email_encrypted)
        SELECT ?1, ?2, ?3, ?4, ?5, ?7
        WHERE NOT EXISTS (SELECT 1 FROM handbook_claims WHERE recipient_hash = ?2 AND created_at > ?6)
      `).bind(claimId, recipient, language, downloadSource(body.source), now, recent, encrypted),
      db.prepare(`
        UPDATE handbook_claims SET email_encrypted = NULL
        WHERE recipient_hash = ?1 AND created_at > ?2 AND ?3 = 0 AND email_encrypted IS NOT NULL
      `).bind(recipient, recent, body.emailLookupConsent === true ? 1 : 0),
      db.prepare(`
        UPDATE download_events SET consented_claim_id = NULL
        WHERE object_type = 'ebook' AND ?3 = 0 AND consented_claim_id IN (
          SELECT id FROM handbook_claims WHERE recipient_hash = ?1 AND created_at > ?2
        )
      `).bind(recipient, recent, body.emailLookupConsent === true ? 1 : 0),
      db.prepare(`
        SELECT id, locale, mail_accepted_at FROM handbook_claims
        WHERE recipient_hash = ?1 AND created_at > ?2 ORDER BY created_at DESC LIMIT 1
      `).bind(recipient, recent),
    ])
    const claim = lookup.results[0]
    if (!claim) return fail('unavailable', 503)
    if (claim.mail_accepted_at === null) {
      const signature = await mac(key, 'claim:' + claim.id)
      const link = ORIGIN + localeFor(claim.locale).prefix + '/handbook/redeem#' + claim.id + '.' + signature
      if (!await resendMailer(apiKey, from)({ email, id: claim.id, language: claim.locale, link })) return fail('mail_unavailable', 503)
      await db.prepare('UPDATE handbook_claims SET mail_accepted_at = COALESCE(mail_accepted_at, ?1) WHERE id = ?2')
        .bind(now, claim.id).run()
    }
    return json({ ok: true, status: 'accepted' }, 202)
  } catch {
    return fail('unavailable', 503)
  }
}

export async function handleHandbookDownload(request: Request, env: HandbookEnv) {
  const { DB: db, HANDBOOK_TOKEN_SECRET: secret } = env
  const r2 = r2Config(env)
  if (env.HANDBOOK_ENABLED !== 'true' || !db || !secret || secret.length < 32 || !r2) return fail('unavailable', 503)
  if (request.headers.get('Origin') !== new URL(request.url).origin) return fail('bad_request', 400)

  try {
    const body = await readBody(request)
    const token = typeof body?.token === 'string' ? body.token : ''
    const match = /^([0-9a-f-]{36})\.([0-9a-f]{64})$/.exec(token)
    if (!match) return fail('invalid_or_expired', 410)
    const [, id, signature] = match
    const key = await signingKey(secret)
    const bytes = Uint8Array.from(signature.match(/../g)!, hex => Number.parseInt(hex, 16))
    if (!await crypto.subtle.verify('HMAC', key, bytes, encoder.encode('claim:' + id))) {
      return fail('invalid_or_expired', 410)
    }

    const claim = await db.prepare(`
      SELECT source, email_encrypted IS NOT NULL AS consented FROM handbook_claims WHERE id = ?1 AND created_at > ?2
    `).bind(id, Math.floor(Date.now() / 1000) - CLAIM_SECONDS)
      .first<{ consented: number; source: ReturnType<typeof downloadSource> }>()
    if (!claim) return fail('invalid_or_expired', 410)
    const attempt = downloadAttempt(body?.attemptId)
    const issued = await startDownload(db, {
      type: 'ebook', object: BOOK_ID, version: BOOK_VERSION, platform: 'pdf',
      attempt, actor: 'handbook-claim:' + await mac(key, 'download-claim:' + id), entry: 'handbook-redemption', source: claim.source,
      consentedClaim: claim.consented ? id : undefined,
    })

    const url = new URL(`https://${r2.account}.r2.cloudflarestorage.com/${r2.bucket}/${OBJECT_KEY}`)
    url.searchParams.set('X-Amz-Expires', String(DOWNLOAD_SECONDS))
    const client = new AwsClient({ ...r2, service: 's3', region: 'auto' })
    const signed = await client.sign(url, { method: 'GET', aws: { signQuery: true } })

    await issued()
    // Browser clients explicitly ask for JSON then start a top-level GET.
    // A cross-origin POST redirect can be blocked by the site's form-action CSP.
    if (request.headers.get('Accept') === 'application/json') return json({ url: signed.url }, 200)
    return downloadRedirect(signed.url)
  } catch {
    return fail('unavailable', 503)
  }
}
