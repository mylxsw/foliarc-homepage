import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { build } from 'esbuild'
import { Miniflare, convertV4MiniflareOptions } from 'miniflare'
import { serveBrowserAssets, verifyBrowser } from './handbook-browser.mjs'

const bundle = await build({
  entryPoints: ['worker/index.ts'], bundle: true, format: 'esm', write: false,
})
const inbox = new Map()
let mailRequests = 0
const closed = process.env.HANDBOOK_TEST_CLOSED === '1'
const miniflare = new Miniflare(convertV4MiniflareOptions({
  modules: true,
  script: bundle.outputFiles[0].text,
  compatibilityDate: '2026-11-01',
  compatibilityFlags: ['nodejs_compat'],
  d1Databases: ['DB'],
  serviceBindings: { ASSETS: serveBrowserAssets },
  bindings: {
    HANDBOOK_ENABLED: closed ? 'false' : 'true', TURNSTILE_SECRET_KEY: 'test-captcha',
    HANDBOOK_EMAIL_KEY: 'ef'.repeat(32),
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
    const message = await request.json()
    mailRequests += 1
    if (mailRequests === 1) {
      return new Response(null, { status: 307, headers: { Location: 'https://redirect.example.test/' } })
    }
    inbox.set(message.to[0], message)
    return Response.json({ id: 'accepted-in-local-workerd' })
  },
}))

async function checkShareImages() {
  const origin = 'https://foliarc.app'
  for (const [path, file] of [
    ['/agent-handbook', '/handbook/share-og-1200x630-zh.png'],
    ['/en/agent-handbook', '/handbook/share-og-1200x630-en.png'],
    ['/zh-tw/agent-handbook', '/handbook/share-og-1200x630-zhtw.png'],
    ['/', '/og-image.png'],
  ]) {
    const landing = await miniflare.dispatchFetch(origin + path)
    assert.equal(landing.status, 200)
    const html = await landing.text()
    for (const [attribute, key, expected] of [
      ['property', 'og:image', origin + file],
      ['name', 'twitter:image', origin + file],
      ['property', 'og:image:width', '1200'],
      ['property', 'og:image:height', '630'],
    ]) {
      const matches = html.matchAll(new RegExp(`<meta ${attribute}="${key}" content="([^"]+)"`, 'g'))
      assert.deepEqual(Array.from(matches, match => match[1]), [expected], path + ': ' + key)
    }
    if (path !== '/') {
      const image = await miniflare.dispatchFetch(origin + file)
      assert.equal(image.status, 200)
      assert.match(image.headers.get('content-type'), /^image\/png/)
      const png = Buffer.from(await image.arrayBuffer())
      assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
      assert.equal(png.toString('ascii', 12, 16), 'IHDR')
      assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630])
    }
    console.log(`PASS (${closed ? 'closed' : 'open'}): ${path} -> ${file} for OG and X, declared 1200×630${path === '/' ? '' : ', HTTP PNG and IHDR match'}`)
  }
}

try {
  if (process.env.HANDBOOK_SHARE_CHECK === '1') {
    const status = await miniflare.dispatchFetch('https://foliarc.app/api/handbook/status')
    assert.deepEqual(await status.json(), { available: !closed })
    await checkShareImages()
    assert.equal(mailRequests, 0)
  } else {
    await checkHandbook()
  }
} finally {
  await miniflare.dispose()
}

async function checkHandbook() {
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

  const status = await miniflare.dispatchFetch('https://foliarc.app/api/handbook/status')
  assert.deepEqual(await status.json(), { available: !closed })
  if (closed) {
    const rejected = await submit()
    assert.equal(rejected.status, 503)
    assert.equal((await rejected.json()).error, 'unavailable')
    assert.equal(mailRequests, 0)
    assert.equal(await db.prepare('SELECT COUNT(*) AS n FROM handbook_claims').first('n'), 0)
    console.log('PASS: closed Worker status, claim unavailable, no mail and no claim writes')
  } else {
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
  }
  if (process.env.HANDBOOK_SITE_CHECK || process.env.HANDBOOK_BROWSER_DRIVER) {
    await checkShareImages()
    for (const [prefix, lang] of [['', 'zh-Hans'], ['/en', 'en'], ['/zh-tw', 'zh-Hant']]) {
      const landing = await miniflare.dispatchFetch('https://foliarc.app' + prefix + '/agent-handbook')
      assert.equal(landing.status, 200)
      const html = await landing.text()
      assert.ok(html.includes('<html lang="' + lang + '"'))
      assert.doesNotMatch(html, /免费领取|免費領取|leave your email|handbook-email|emailLookupConsent/i)
      assert.doesNotMatch(html, /action="\/api\/handbook\/claim"/)
      assert.equal((html.match(/class="ch"/g) ?? []).length, 20)
      const module = html.match(/<script\b[^>]*type="module"[^>]*src="([^"]+)"/)?.[1]
      assert.ok(module)
      const script = await miniflare.dispatchFetch('https://foliarc.app' + module)
      assert.equal(script.status, 200)
      assert.match(script.headers.get('content-type'), /javascript/)
      assert.ok((await script.arrayBuffer()).byteLength > 1000)
      const image = await miniflare.dispatchFetch('https://foliarc.app/handbook/p13.webp')
      assert.equal(image.headers.get('content-type'), 'image/webp')
      assert.ok((await image.arrayBuffer()).byteLength > 1000)
      const redemption = await miniflare.dispatchFetch('https://foliarc.app' + prefix + '/handbook/redeem')
      assert.equal(redemption.status, 200)
      assert.equal(redemption.headers.get('referrer-policy'), 'no-referrer')
      assert.match(redemption.headers.get('x-robots-tag'), /noindex/)
      assert.doesNotMatch(redemption.headers.get('content-security-policy'), /cloudflareinsights/)
      await redemption.body?.cancel()
    }
    console.log('PASS: workerd served the three prerendered routes, client modules, original-page image, share metadata and private headers')
  }
  if (process.env.HANDBOOK_BROWSER_DRIVER) {
    await verifyBrowser(miniflare, email => inbox.get(email), { closed })
    if (closed) assert.equal(mailRequests, 0)
  }
}
