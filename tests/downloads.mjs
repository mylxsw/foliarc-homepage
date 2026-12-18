import assert from 'node:assert/strict'
import { createHash, createHmac, randomUUID } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { DatabaseSync } from 'node:sqlite'
import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'

registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') && !/\.[a-z]+$/.test(specifier)) specifier += '.ts'
    return next(specifier, context)
  },
})
const { default: worker } = await import('../worker/index.ts')
const { handleAppDownload } = await import('../worker/app-download.ts')
const sql = new DatabaseSync(':memory:')
sql.exec('PRAGMA foreign_keys = ON')
for (const path of readdirSync('migrations').sort()) {
  if (path.startsWith('0005')) {
    sql.exec(`
      INSERT INTO handbook_claims (id, recipient_hash, locale, source, created_at)
      VALUES ('legacy-claim', 'legacy-digest', 'en', 'direct', unixepoch());
      INSERT INTO download_events
      (object_type, object_id, version, platform, attempt_id, actor_id, entry, source, consented_claim_id, clicked_at)
      VALUES ('ebook', 'legacy', '1', 'pdf', 'legacy-book', 'handbook:legacy-digest', 'handbook-redemption', 'direct', 'legacy-claim', unixepoch()),
             ('app', 'legacy', '1', 'linux', 'legacy-app', 'app:legacy', 'app-page', 'direct', NULL, unixepoch());
    `)
  }
  sql.exec(readFileSync('migrations/' + path, 'utf8'))
}
assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM download_events WHERE object_type = 'ebook' AND actor_id IS NULL AND consented_claim_id IS NULL").get().n, 1)
assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM download_events WHERE object_type = 'app' AND actor_id = 'app:legacy'").get().n, 1)
sql.exec("DELETE FROM download_events WHERE object_id = 'legacy'; DELETE FROM handbook_claims WHERE id = 'legacy-claim';")

// Execute the actual migration SQL through a local SQLite adapter for D1.
function prepare(query, params = []) {
  const stmt = sql.prepare(query.replace(/\?(\d+)/g, ':p$1'))
  const args = Object.fromEntries(params.map((value, index) => ['p' + (index + 1), value]))
  const invoke = method => params.length ? stmt[method](args) : stmt[method]()
  return {
    bind: (...values) => prepare(query, values),
    first: async column => {
      const row = invoke('get')
      return column ? row?.[column] ?? null : row ?? null
    },
    run: async () => ({ meta: invoke('run') }),
    execute: () => stmt.columns().length ? { results: invoke('all') } : { meta: invoke('run') },
  }
}
const db = {
  prepare,
  batch: async statements => {
    sql.exec('BEGIN')
    try {
      const results = statements.map(stmt => stmt.execute())
      sql.exec('COMMIT')
      return results
    } catch (error) {
      sql.exec('ROLLBACK')
      throw error
    }
  },
}
const env = {
  DB: db, HANDBOOK_ENABLED: 'true', TURNSTILE_SECRET_KEY: 'offline-captcha-fixture',
  HANDBOOK_TOKEN_SECRET: 'offline-token-fixture-with-32-plus-characters',
  HANDBOOK_EMAIL_KEY: 'ef'.repeat(32),
  HANDBOOK_R2_ACCOUNT_ID: 'a'.repeat(32), HANDBOOK_R2_BUCKET: 'fixture-bucket',
  HANDBOOK_R2_ACCESS_KEY_ID: 'fixture-r2-key', HANDBOOK_R2_SECRET_ACCESS_KEY: 'fixture-r2-secret',
  HANDBOOK_RESEND_API_KEY: 'offline-mail-fixture', HANDBOOK_MAIL_FROM: 'books@example.test',
}
const origin = 'https://foliarc.app'
const request = (path, body, ip = '192.0.2.1') => new Request(origin + path, {
  method: 'POST',
  headers: { Origin: origin, 'CF-Connecting-IP': ip, 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})
const capture = new Map()
let rejectNext = false
globalThis.fetch = async (input, init) => {
  if (input === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
    const { response } = JSON.parse(init.body)
    return Response.json({ success: response !== 'invalid', hostname: 'foliarc.app' })
  }
  assert.equal(input, 'https://api.resend.com/emails')
  if (rejectNext) {
    rejectNext = false
    return new Response(null, { status: 502 })
  }
  capture.set(init.headers['Idempotency-Key'], JSON.parse(init.body))
  return Response.json({ id: 'fixture-accepted' })
}
const claimPath = '/api/handbook/claim'
const downloadPath = '/api/handbook/download'
const perform = (path, body, ip, bindings = env) => worker.fetch(request(path, body, ip), bindings, {})
const userOne = { email: 'first@example.test', turnstileToken: 'valid', downloadNotice: true, emailLookupConsent: true, source: 'twitter', locale: 'en' }
const userTwo = { ...userOne, email: 'second@example.test', emailLookupConsent: false, locale: 'zh-TW' }
const redeem = email => {
  const mail = [...capture.values()].filter(item => item.to[0] === email).at(-1)
  return new URL(mail.text.match(/https:\/\/\S+\/handbook\/redeem#\S+/)[0])
}
assert.equal((await perform(claimPath, userOne, undefined, { ...env, HANDBOOK_ENABLED: undefined })).status, 503)
assert.equal((await perform(claimPath, { ...userOne, downloadNotice: false })).status, 400)
assert.equal((await perform(claimPath, { ...userOne, turnstileToken: 'invalid' })).status, 403)
rejectNext = true
assert.equal((await perform(claimPath, userOne)).status, 503)
assert.equal(capture.size, 0)
assert.equal((await perform(claimPath, userOne)).status, 202)
assert.equal((await perform(claimPath, userOne)).status, 202)
assert.equal(capture.size, 1)
assert.equal((await perform(claimPath, userOne)).status, 429)
assert.equal((await perform(claimPath, userTwo, '192.0.2.2')).status, 202)
const first = redeem(userOne.email)
assert.equal(first.pathname, '/en/handbook/redeem')
assert.equal(redeem(userTwo.email).pathname, '/zh-tw/handbook/redeem')
assert.equal((await worker.fetch(new Request(origin + downloadPath), env, {})).status, 405)
const count = table => sql.prepare('SELECT COUNT(*) AS n FROM ' + table).get().n
assert.equal(count('download_events'), 0)
assert.equal(count('waitlist_signups'), 0)
const post = (link, attemptId) => perform(downloadPath, { token: link.hash.slice(1), attemptId })
const retryId = randomUUID()
const [download, parallel] = await Promise.all([post(first, retryId), post(first, retryId)])
assert.equal(download.status, 303)
assert.equal(parallel.status, 303)
assert.equal(download.headers.get('referrer-policy'), 'no-referrer')
assert.equal(count('download_events'), 1)

// Verify the presigned GET against independent SigV4 calculation before the
// local fixture returns the original bytes. Zero requests go to Cloudflare.
const signed = new URL(download.headers.get('Location'))
assert.equal(signed.hostname, env.HANDBOOK_R2_ACCOUNT_ID + '.r2.cloudflarestorage.com')
assert.equal(signed.pathname, '/fixture-bucket/handbooks/anthropic-ai-agent-engineering-handbook-zh/2026-12-8c5cf7b9/handbook-zh.pdf')
assert.equal(signed.searchParams.get('X-Amz-Expires'), '120')
const signature = signed.searchParams.get('X-Amz-Signature')
signed.searchParams.delete('X-Amz-Signature')
signed.searchParams.sort()
const signedQuery = signed.searchParams.toString()
const stamp = signed.searchParams.get('X-Amz-Date')
const scope = stamp.slice(0, 8) + '/auto/s3/aws4_request'
const canonical = ['GET', signed.pathname, signedQuery, 'host:' + signed.host + '\n', 'host', 'UNSIGNED-PAYLOAD'].join('\n')
const hash = value => createHash('sha256').update(value).digest('hex')
const hmac = (key, value) => createHmac('sha256', key).update(value).digest()
const signing = scope.split('/').reduce(hmac, 'AWS4' + env.HANDBOOK_R2_SECRET_ACCESS_KEY)
assert.equal(hmac(signing, ['AWS4-HMAC-SHA256', stamp, scope, hash(canonical)].join('\n')).toString('hex'), signature)
if (process.env.HANDBOOK_FIXTURE_FILE) {
  const get = new Request(download.headers.get('Location'), { method: 'GET' })
  const object = new URL(get.url)
  const fixtureObjects = new Map([[
    '/fixture-bucket/handbooks/anthropic-ai-agent-engineering-handbook-zh/2026-12-8c5cf7b9/handbook-zh.pdf',
    process.env.HANDBOOK_FIXTURE_FILE,
  ]])
  const file = fixtureObjects.get(object.pathname)
  const fixtureResponse = file && get.method === 'GET'
    ? new Response(readFileSync(file), { headers: { 'Content-Type': 'application/pdf' } })
    : new Response(null, { status: 404 })
  assert.equal(fixtureResponse.status, 200)
  const downloaded = Buffer.from(await fixtureResponse.arrayBuffer())
  assert.equal(downloaded.length, 13724270)
  assert.equal(hash(downloaded), '8c5cf7b9f82dd28745508678e3bf37caf1a0bdc82227ad25f1ad00d6ea5b4ca2')
  console.log('Captured mail → explicit POST → independent 120s SigV4 check → mock R2 GET returned the 88-page fixture with matching bytes and SHA-256')
}

assert.equal((await post(first)).status, 303)
assert.equal((await post(first, 'bad-id')).status, 303)
assert.equal((await post(redeem(userTwo.email), randomUUID())).status, 303)
assert.equal((await perform(downloadPath, { token: 'invalid' })).status, 410)
sql.exec('UPDATE handbook_claims SET created_at = unixepoch() - 7 * 86400 - 60')
assert.equal((await post(first, randomUUID())).status, 410)
assert.equal((await perform(claimPath, userOne, '192.0.2.4')).status, 202)
assert.equal((await post(redeem(userOne.email), randomUUID())).status, 303)
assert.equal((await perform('/api/waitlist', userOne)).status, 201)
assert.equal((await perform('/api/waitlist', userOne)).status, 200)
assert.equal(count('waitlist_signups'), 1)

const appPath = '/api/download/app'
const appTargets = [
  { app: 'app-fixture', version: '1.2.3', platform: 'macos', url: 'https://downloads.example.test/fixture' },
  { app: 'other-fixture', version: '2.0.0', platform: 'windows', url: 'https://downloads.example.test/other' },
]
const appBody = { app: 'app-fixture', platform: 'macos', version: 'client-value', attemptId: randomUUID(), url: 'https://untrusted.example.test', email: userOne.email, userId: 'untrusted' }
const app = (body, actor) => handleAppDownload(request(appPath, body), db, appTargets, actor)
assert.equal((await perform(appPath, appBody)).status, 404)
assert.equal((await app({ ...appBody, app: 'unknown' })).status, 404)
assert.equal((await app(appBody, 'fixture-one')).headers.get('Location'), appTargets[0].url)
await app(appBody, 'fixture-one')
await app({ ...appBody, attemptId: undefined }, 'fixture-one')
await app({ ...appBody, attemptId: 'bad-id' }, 'fixture-two')
await app({ ...appBody, attemptId: randomUUID() })
await app({ ...appBody, app: 'other-fixture', platform: 'windows' })
const query = (name, ...params) => sql.prepare(readFileSync('scripts/ops/' + name + '.sql', 'utf8').replace(/\?(\d+)/g, ':p$1')).all(
  Object.fromEntries(params.map((value, index) => ['p' + (index + 1), value])),
).map(row => ({ ...row }))
const now = Math.ceil(Date.now() / 1000)
sql.exec("UPDATE download_events SET clicked_at = clicked_at - 200 WHERE actor_id = 'app:fixture-two'")
const ebook = 'anthropic-ai-agent-engineering-handbook-zh'
assert.deepEqual(query('download-summary', 'ebook', ebook, now - 100, now + 2), [
  { clicks: 5, identified_subjects: 3, anonymous_clicks: 0, links_issued: 5 },
])
assert.deepEqual(query('download-summary', 'app', 'app-fixture', now - 100, now + 2), [
  { clicks: 3, identified_subjects: 1, anonymous_clicks: 1, links_issued: 3 },
])
assert.deepEqual(query('download-summary', 'app', 'app-fixture', now - 500, now + 2), [
  { clicks: 4, identified_subjects: 2, anonymous_clicks: 1, links_issued: 4 },
])
assert.equal(query('download-summary', 'app', 'other-fixture', now - 500, now + 2)[0].clicks, 1)
const subjects = query('download-subjects', 'app', 'app-fixture', now - 500, now + 2)
assert.deepEqual(subjects.map(row => [row.actor_id, row.clicks]), [['app:fixture-two', 1], ['app:fixture-one', 2]])
assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM download_events WHERE version = 'client-value'").get().n, 0)
assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM download_events WHERE version = '1.2.3'").get().n, 4)
assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM download_events WHERE object_type = 'ebook' AND version = '2026-12-8c5cf7b9'").get().n, 5)
const consented = query('handbook-consented-claims', now - 100, now + 2)
assert.equal(consented.length, 1)
assert.ok(consented.every(row => !('recipient_hash' in row) && !('actor_id' in row)))
const decrypted = spawnSync(process.execPath, [resolve('scripts/ops/open-consented-email.mjs')], {
  input: JSON.stringify(consented), env: { HANDBOOK_EMAIL_KEY: env.HANDBOOK_EMAIL_KEY }, encoding: 'utf8',
})
assert.equal(decrypted.status, 0)
assert.ok(decrypted.stdout.trim().split('\n').every(line => JSON.parse(line).email === userOne.email))
assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM handbook_claims WHERE email_encrypted IS NOT NULL').get().n, 2)
sql.exec("UPDATE handbook_claims SET created_at = unixepoch() - 8 * 86400")
await worker.scheduled({}, env)
assert.equal(query('handbook-consented-claims', now - 100, now + 2).length, 0)
assert.equal(count('download_events'), 10)
console.log('PASS: validation, cooldown, abuse limits, mail retry, scanner GET, expiry, repeated click, version, attribution, consent, retention, and waitlist isolation')

assert.deepEqual(query('download-breakdown', 'ebook', ebook, now - 100, now + 2), [
  { platform: 'pdf', source: 'x', clicks: 5, identified_subjects: 3, anonymous_clicks: 0, links_issued: 5 },
])
assert.deepEqual(query('download-breakdown', 'app', 'app-fixture', now - 500, now + 2), [
  { platform: 'macos', source: 'direct', clicks: 4, identified_subjects: 2, anonymous_clicks: 1, links_issued: 4 },
])

// A failed opt-in cannot confer consent on a retry that declines it.
const refusal = { ...userOne, locale: 'zh-CN', emailLookupConsent: false }
const privacyIP = '192.0.2.12'
rejectNext = true
assert.equal((await perform(claimPath, userOne, privacyIP)).status, 503)
assert.equal((await perform(claimPath, refusal, privacyIP)).status, 202)
const sentAfterDecline = capture.size
assert.equal((await post(redeem(userOne.email), randomUUID())).status, 303)
assert.equal(query('handbook-consented-claims', now - 100, now + 180).length, 0)
assert.equal((await perform(claimPath, userOne, privacyIP)).status, 202)
assert.equal(capture.size, sentAfterDecline)
assert.equal((await post(redeem(userOne.email), randomUUID())).status, 303)
assert.equal(query('handbook-consented-claims', now - 100, now + 180).length, 0)

// Concurrent differing requests use one accepted provider idempotency key.
// A refusal also applies if an accepted opt-in already exists in the window.
const concurrentOptIn = { ...userOne, email: 'concurrent@example.test' }
const concurrentDecline = { ...concurrentOptIn, emailLookupConsent: false }
const beforeConcurrent = capture.size
await Promise.all([
  perform(claimPath, concurrentOptIn, '192.0.2.13'),
  perform(claimPath, concurrentDecline, '192.0.2.14'),
])
assert.equal(capture.size, beforeConcurrent + 1)
assert.equal((await post(redeem(concurrentOptIn.email), randomUUID())).status, 303)
assert.equal(query('handbook-consented-claims', now - 100, now + 180).length, 0)

const laterOptIn = { ...userOne, email: 'later@example.test' }
const laterDecline = { ...laterOptIn, emailLookupConsent: false }
assert.equal((await perform(claimPath, laterDecline, '192.0.2.15')).status, 202)
const declinedAttempt = randomUUID()
assert.equal((await post(redeem(laterOptIn.email), declinedAttempt)).status, 303)
sql.exec('UPDATE handbook_claims SET created_at = unixepoch() - 601')
assert.equal((await perform(claimPath, laterOptIn, '192.0.2.15')).status, 202)
const later = redeem(laterOptIn.email)
const optedInAttempt = randomUUID()
assert.equal((await post(later, optedInAttempt)).status, 303)
assert.equal((await post(later, optedInAttempt)).status, 303)
const lookupEvent = sql.prepare('SELECT actor_id, consented_claim_id FROM download_events WHERE attempt_id = ?')
const declinedEvent = lookupEvent.get(declinedAttempt)
const optedInEvent = lookupEvent.get(optedInAttempt)
assert.equal(declinedEvent.consented_claim_id, null)
assert.ok(optedInEvent.consented_claim_id)
assert.notEqual(declinedEvent.actor_id, optedInEvent.actor_id)
assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM download_events e JOIN handbook_claims c ON e.actor_id = 'handbook:' || c.recipient_hash").get().n, 0)
assert.equal(query('handbook-consented-claims', now - 100, now + 180)[0].clicks, 1)
const acceptedCount = capture.size
assert.equal((await perform(claimPath, laterDecline, '192.0.2.15')).status, 202)
assert.equal(capture.size, acceptedCount)
assert.equal(lookupEvent.get(optedInAttempt).consented_claim_id, null)
assert.equal(query('handbook-consented-claims', now - 100, now + 180).length, 0)
assert.equal((await post(later, randomUUID())).status, 303)
assert.equal(query('handbook-consented-claims', now - 100, now + 180).length, 0)

// The site's dedicated response excludes the analytics origin, keeps form-action
// same-origin, and offers JSON issuance for a browser-driven top-level GET.
const assets = { fetch: async () => new Response('<button>Download fixture</button>', {
  headers: { 'Content-Type': 'text/html; charset=utf-8', ETag: 'fixture' },
}) }
const privatePage = await worker.fetch(new Request(origin + '/en/handbook/redeem'), { ...env, ASSETS: assets }, {})
assert.equal(privatePage.status, 200)
assert.equal(privatePage.headers.get('cache-control'), 'no-store, no-transform')
assert.equal(privatePage.headers.get('referrer-policy'), 'no-referrer')
assert.equal(privatePage.headers.get('etag'), null)
assert.match(privatePage.headers.get('content-security-policy'), /form-action 'self'/)
assert.doesNotMatch(privatePage.headers.get('content-security-policy'), /cloudflareinsights/)
const browserPost = request(downloadPath, { token: later.hash.slice(1), attemptId: randomUUID() })
browserPost.headers.set('Accept', 'application/json')
const browserIssue = await worker.fetch(browserPost, env, {})
assert.equal(browserIssue.status, 200)
assert.match((await browserIssue.json()).url, /\.r2\.cloudflarestorage\.com\//)

const retained = count('download_events')
sql.exec("UPDATE download_events SET clicked_at = unixepoch() - 91 * 86400 WHERE actor_id = 'app:fixture-two'")
sql.exec('UPDATE handbook_claims SET created_at = unixepoch() - 8 * 86400')
await worker.scheduled({}, env)
assert.equal(count('download_events'), retained - 1)
assert.equal(count('handbook_claims'), 0)
assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM download_events WHERE consented_claim_id IS NOT NULL').get().n, 0)
assert.equal(lookupEvent.get(declinedAttempt).actor_id, declinedEvent.actor_id)
assert.equal(lookupEvent.get(optedInAttempt).actor_id, optedInEvent.actor_id)
console.log('PASS: legacy ebook digest removed, app actor preserved, same attempt deduplicated, separate claim actors across cooldown, withdrawal detached, and cleanup preserved unlinked click groups')
console.log('PASS: consent refusal on failed, accepted, and concurrent claims; scoped lists, grouped statistics, private site headers, JSON issuance, and 7/90-day cleanup')

await worker.scheduled({}, { ...env, HANDBOOK_ENABLED: undefined })
sql.exec('DROP TABLE download_events; DROP TABLE handbook_claims;')
await worker.scheduled({}, { ...env, HANDBOOK_ENABLED: undefined })
console.log('PASS: disabled cron safely skips an unmigrated D1 database')
