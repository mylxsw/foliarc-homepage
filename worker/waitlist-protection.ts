import { ORIGIN } from '../src/lib/routes'

const TEN_MINUTES = 600
const ONE_DAY = 86400
const MAX_REQUESTS_PER_DAY = 50

export async function allowWaitlistRequest(db: D1Database, ip: string, scope: 'waitlist' | 'handbook' = 'waitlist') {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(scope === 'waitlist' ? ip : 'handbook:' + ip))
  const ipHash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
  const now = Math.floor(Date.now() / 1000)

  // The guarded INSERT counts and reserves a slot in the same write. Parallel
  // submissions cannot both use the last slot in either rolling window.
  const [, admission] = await db.batch([
    db.prepare('DELETE FROM waitlist_rate_limits WHERE created_at <= ?1').bind(now - ONE_DAY),
    db.prepare(`
      INSERT INTO waitlist_rate_limits (ip_hash, created_at)
      SELECT ?1, ?2
      WHERE (SELECT COUNT(*) FROM waitlist_rate_limits WHERE ip_hash = ?1 AND created_at > ?3) < 5
        AND (SELECT COUNT(*) FROM waitlist_rate_limits WHERE ip_hash = ?1 AND created_at > ?4) < ?5
    `).bind(ipHash, now, now - TEN_MINUTES, now - ONE_DAY, MAX_REQUESTS_PER_DAY),
  ])
  return admission.meta.changes === 1
}

const allowedHostnames = new Set([new URL(ORIGIN).hostname, 'foliarc-homepage.mylxsw.workers.dev'])

export async function verifyTurnstile(secret: string, token: string, ip: string): Promise<'verified' | 'failed' | 'unavailable'> {
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) return 'unavailable'

    const result = await response.json<{ success?: boolean; hostname?: string; 'error-codes'?: string[] }>()
    if (result.success === true && allowedHostnames.has(result.hostname ?? '')) return 'verified'
    if (result['error-codes']?.some(code => code === 'internal-error' || code === 'invalid-input-secret' || code === 'missing-input-secret')) {
      return 'unavailable'
    }
    return 'failed'
  } catch {
    return 'unavailable'
  }
}

const disposableDomains = new Set([
  'mailinator.com', 'guerrillamail.com', 'guerrillamail.net', 'guerrillamail.org',
  'guerrillamail.biz', 'guerrillamail.de', 'guerrillamailblock.com', 'grr.la',
  '10minutemail.com', '10minutemail.net', 'tempmail.com', 'temp-mail.org',
  'yopmail.com', 'sharklasers.com', 'trashmail.com', 'dispostable.com',
  'maildrop.cc', 'getnada.com', 'mohmal.com', 'fakeinbox.com', 'throwawaymail.com',
  'mailnesia.com', 'tempmailo.com', 'emailondeck.com', 'mintemail.com',
  'burnermail.io', 'inboxkitten.com',
])

export function isDisposableEmail(email: string) {
  let domain = email.slice(email.lastIndexOf('@') + 1)
  for (let dot = domain.indexOf('.'); dot !== -1; dot = domain.indexOf('.')) {
    if (disposableDomains.has(domain)) return true
    domain = domain.slice(dot + 1)
  }
  return false
}
