export function downloadAttempt(value: unknown) {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(value)
    ? value
    : crypto.randomUUID()
}

export function downloadSource(value: unknown) {
  if (value === 'x' || value === 'twitter') return 'x'
  if (value === 'foliarc') return 'foliarc'
  return typeof value === 'string' && value.trim() ? 'other' : 'direct'
}

type DownloadEvent = {
  type: 'app' | 'ebook'
  object: string
  version: string
  platform: string
  attempt: string
  actor: string | null
  consentedClaim?: string
  entry: 'app-page' | 'handbook-redemption'
  source: ReturnType<typeof downloadSource>
}

export async function startDownload(db: D1Database | undefined, event: DownloadEvent) {
  // Resolve the opt-in at insert time so a concurrent withdrawal wins.
  const consentedClaim = event.consentedClaim
    ? '(SELECT id FROM handbook_claims WHERE id = ?9 AND email_encrypted IS NOT NULL)'
    : '?9'
  try {
    await db?.prepare(`
      INSERT INTO download_events (object_type, object_id, version, platform, attempt_id, actor_id, entry, source, consented_claim_id, clicked_at)
      VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8,
        ${consentedClaim}, unixepoch())
      ON CONFLICT (object_type, object_id, version, platform, attempt_id) DO NOTHING
    `).bind(event.type, event.object, event.version, event.platform, event.attempt, event.actor, event.entry, event.source, event.consentedClaim ?? null).run()
  } catch {
    console.warn('[downloads] event write failed')
  }

  return async () => {
    try {
      await db?.prepare(`
        UPDATE download_events SET issued_at = COALESCE(issued_at, unixepoch())
        WHERE object_type = ?1 AND object_id = ?2 AND version = ?3 AND platform = ?4 AND attempt_id = ?5 AND actor_id IS ?6
      `).bind(event.type, event.object, event.version, event.platform, event.attempt, event.actor).run()
    } catch {
      console.warn('[downloads] issuance write failed')
    }
  }
}

export function downloadRedirect(location: string) {
  return new Response(null, {
    status: 303,
    headers: {
      Location: location,
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  })
}

export async function pruneDownloadData(db: D1Database) {
  await db.batch([
    db.prepare('DELETE FROM handbook_claims WHERE created_at <= unixepoch() - 7 * 86400'),
    db.prepare('DELETE FROM download_events WHERE clicked_at <= unixepoch() - 90 * 86400'),
  ])
}
