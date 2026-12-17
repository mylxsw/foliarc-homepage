import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { build } from 'esbuild'
import { Miniflare, convertV4MiniflareOptions } from 'miniflare'

const bundle = await build({
  entryPoints: ['worker/index.ts'], bundle: true, format: 'esm', write: false,
})
let mailRequests = 0
const miniflare = new Miniflare(convertV4MiniflareOptions({
  modules: true,
  script: bundle.outputFiles[0].text,
  compatibilityDate: '2026-11-01',
  compatibilityFlags: ['nodejs_compat'],
  d1Databases: ['DB'],
  bindings: {
    HANDBOOK_ENABLED: 'true', TURNSTILE_SECRET_KEY: 'test-captcha',
    HANDBOOK_TOKEN_SECRET: 'test-token-secret-at-least-32-bytes',
    HANDBOOK_RESEND_API_KEY: 'test-mail-key', HANDBOOK_MAIL_FROM: 'books@example.test',
    HANDBOOK_R2_ACCOUNT_ID: 'a'.repeat(32), HANDBOOK_R2_BUCKET: 'fixture-bucket',
    HANDBOOK_R2_ACCESS_KEY_ID: 'test-r2-key', HANDBOOK_R2_SECRET_ACCESS_KEY: 'test-r2-secret',
  },
  outboundService: async request => {
    const url = new URL(request.url)
    if (url.hostname === 'challenges.cloudflare.com') {
      return Response.json({ success: true, hostname: 'foliarc.app' })
    }
    assert.equal(url.hostname, 'api.resend.com')
    assert.ok(request.headers.has('Idempotency-Key'))
    await request.arrayBuffer()
    mailRequests += 1
    if (mailRequests === 1) {
      return new Response(null, { status: 307, headers: { Location: 'https://redirect.example.test/' } })
    }
    return Response.json({ id: 'accepted-in-local-workerd' })
  },
}))

try {
  const db = await miniflare.getD1Database('DB')
  for (const migration of readdirSync('migrations').sort()) {
    const statements = readFileSync('migrations/' + migration, 'utf8')
      .replace(/^--.*$/gm, '').split(';').map(sql => sql.trim()).filter(Boolean)
    await db.batch(statements.map(sql => db.prepare(sql)))
  }
  const submit = () => miniflare.dispatchFetch('https://foliarc.app/api/handbook/claim', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '192.0.2.3' },
    body: JSON.stringify({ email: 'reader@example.test', turnstileToken: 'test-token', downloadNotice: true }),
  })

  const rejected = await submit()
  assert.equal(rejected.status, 503)
  assert.equal((await rejected.json()).error, 'mail_unavailable')
  assert.equal(mailRequests, 1)
  const accepted = await submit()
  assert.equal(accepted.status, 202)
  assert.equal((await accepted.json()).status, 'accepted')
  assert.equal(mailRequests, 2)
  assert.equal(await db.prepare('SELECT COUNT(*) AS n FROM handbook_claims WHERE mail_accepted_at IS NOT NULL').first('n'), 1)
  console.log('PASS: workerd returned 503 on mail redirect without following it, then accepted the retry in D1')
} finally {
  await miniflare.dispose()
}
