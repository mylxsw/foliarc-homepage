import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { mkdir, readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'

const types = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json',
}
const dist = resolve('dist/client')

export async function serveBrowserAssets(request) {
  const path = resolve(dist, '.' + new URL(request.url).pathname)
  if (!path.startsWith(dist + sep) || !types[extname(path)]) return new Response(null, { status: 404 })
  try {
    return new Response(await readFile(path), { headers: { 'Content-Type': types[extname(path)] } })
  } catch (error) {
    if (error.code === 'ENOENT') return new Response(null, { status: 404 })
    throw error
  }
}

const turnstileFixture = `
window.turnstile = {
  ready: (callback) => callback(),
  render: (_element, config) => { config.callback('offline-browser-turnstile'); return 'local-fixture'; },
  execute: () => {},
  remove: () => {},
}
`

// Drive the built site over a loopback HTTP socket so the browser receives
// the real Worker response headers. Browser routing only mocks external hosts.
export async function verifyBrowser(miniflare, getCapturedMail, { closed = false } = {}) {
  let fixtureOrigin
  const server = createServer(async (incoming, outgoing) => {
    const url = new URL(incoming.url, fixtureOrigin)
    try {
      const headers = { 'CF-Connecting-IP': '192.0.2.8' }
      for (const name of ['origin', 'content-type', 'accept', 'accept-language']) {
        if (incoming.headers[name]) headers[name] = incoming.headers[name]
      }
      const chunks = []
      for await (const chunk of incoming) chunks.push(chunk)
      // Asset serving through workerd is checked separately in the static
      // probe. Read built assets locally to avoid burst proxy connections.
      const staticAsset = url.pathname.startsWith('/assets/') || /\.(?:png|webp|webmanifest)$/.test(url.pathname)
      const reply = staticAsset && incoming.method === 'GET'
        ? await serveBrowserAssets(new Request(url))
        : await miniflare.dispatchFetch(url.href, {
            method: incoming.method, headers, body: chunks.length ? Buffer.concat(chunks) : undefined,
          })
      const payload = Buffer.from(await reply.arrayBuffer())
      const delivered = Object.fromEntries(reply.headers)
      delete delivered['content-encoding']
      delete delivered['transfer-encoding']
      outgoing.writeHead(reply.status, { ...delivered, 'content-length': payload.length }).end(payload)
    } catch (error) {
      outgoing.writeHead(500).end()
      console.error('Local Worker transport failed:', incoming.method, url.pathname, error.cause?.code ?? error.message)
    }
  }).listen(0, '127.0.0.1')
  await once(server, 'listening')
  fixtureOrigin = 'http://127.0.0.1:' + server.address().port

  let browser
  const evidence = process.env.HANDBOOK_EVIDENCE_DIR

  async function createContext(colorScheme, width, height, injectDownloadFailure = false) {
    const context = await browser.newContext({ colorScheme, viewport: { width, height }, acceptDownloads: true })
    let r2Requests = 0
    let waitlistGate
    const attempts = []
    function holdWaitlist() {
      let release
      waitlistGate = new Promise(resolve => { release = resolve })
      return () => { release(); waitlistGate = undefined }
    }
    await context.route('**/*', async route => {
      const request = route.request()
      const url = new URL(request.url())
      if (url.origin === fixtureOrigin) {
        if (url.pathname === '/api/waitlist') await waitlistGate
        if (url.pathname === '/api/handbook/download') {
          attempts.push(request.postDataJSON().attemptId)
          if (injectDownloadFailure && attempts.length === 1) {
            return route.fulfill({ status: 503, json: { ok: false, error: 'unavailable' } })
          }
        }
        return route.continue()
      }
      if (url.origin === 'https://challenges.cloudflare.com') {
        return route.fulfill({ contentType: 'text/javascript', body: turnstileFixture })
      }
      assert.equal(url.hostname, 'a'.repeat(32) + '.r2.cloudflarestorage.com')
      assert.equal(url.pathname, '/fixture-bucket/handbooks/anthropic-ai-agent-engineering-handbook-zh/2026-12-8c5cf7b9/handbook-zh.pdf')
      assert.equal(request.method(), 'GET')
      assert.equal(request.headers().referer, undefined)
      assert.ok(url.searchParams.get('X-Amz-Signature'))
      r2Requests++
      return route.fulfill({
        path: process.env.HANDBOOK_FIXTURE_FILE,
        headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': 'attachment; filename="handbook-zh.pdf"' },
      })
    })
    return { context, attempts, holdWaitlist, r2Requests: () => r2Requests }
  }

  try {
    const probe = await fetch(fixtureOrigin + '/agent-handbook')
    assert.equal(probe.status, 200)
    assert.match(await probe.text(), /Anthropic AI Agent/)
    const { chromium } = await import(process.env.HANDBOOK_BROWSER_DRIVER)
    browser = await chromium.launch({ executablePath: process.env.HANDBOOK_CHROME_PATH, headless: true, timeout: 60000 })
    if (evidence) await mkdir(evidence, { recursive: true })
    const { context, attempts, holdWaitlist, r2Requests } = await createContext('light', 390, 844, true)
    const tab = await context.newPage()
    tab.setDefaultTimeout(15000)
    tab.setDefaultNavigationTimeout(45000)
    if (closed || process.env.HANDBOOK_BROWSER_AVAILABILITY_ONLY) {
      const updated = tab.waitForResponse(response => response.url().endsWith('/api/handbook/status'))
      await tab.goto(fixtureOrigin + '/en/agent-handbook', { waitUntil: 'domcontentloaded' })
      assert.deepEqual(await (await updated).json(), { available: !closed })
      assert.equal(await tab.locator('#contents .ch').count(), 20)
      assert.ok(await tab.locator('#pages img').count())
      assert.equal(await tab.locator('#foliarc form input[type=email]').isEnabled(), true)
      if (closed) {
        await tab.getByText('Handbook requests are currently unavailable.').waitFor()
        assert.equal(await tab.locator('#claim input, #claim button').count(), 0)
        await tab.getByRole('button', { name: 'View the cover' }).click()
        assert.equal(await tab.getByRole('dialog').getByRole('link', { name: 'Contents' }).count(), 1)
        await tab.keyboard.press('Escape')
        await tab.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
        if (evidence) await tab.screenshot({ path: resolve(evidence, 'handbook-closed-en-mobile.png'), fullPage: true })
        console.log('PASS: closed browser has the notice, original pages, contents and independent waitlist with no claim controls')
      } else {
        await tab.locator('#handbook-email').fill('availability@example.test')
        await tab.getByRole('button', { name: 'Email me the PDF' }).click()
        await tab.getByText('Check your inbox', { exact: true }).waitFor()
        assert.ok(getCapturedMail('availability@example.test'))
        console.log('PASS: enabled browser renders the form and accepts a mocked claim')
      }
      await context.close()
      return
    }
    const locales = process.env.HANDBOOK_BROWSER_INTERACTIONS_ONLY
      ? []
      : [['zh', ''], ['en', '/en'], ['zhtw', '/zh-tw']]
    for (const [locale, prefix] of locales) {
      for (const theme of ['light', 'dark']) {
        for (const [width, height] of [[390, 844], [768, 900], [1440, 900]]) {
          await tab.emulateMedia({ colorScheme: theme })
          await tab.setViewportSize({ width, height })
          const started = performance.now()
          const landing = await tab.goto(fixtureOrigin + prefix + '/agent-handbook', { waitUntil: 'domcontentloaded' })
          assert.equal(landing.status(), 200)
          await tab.locator('#handbook-email').waitFor()
          await tab.waitForFunction(dark => document.documentElement.classList.contains('dark') === dark, theme === 'dark')
          const metrics = await tab.evaluate(() => ({
            width: document.documentElement.scrollWidth,
            chapters: document.querySelectorAll('.ch').length,
            button: document.querySelector('.fc-join button').getBoundingClientRect().width,
            email: document.querySelector('.fc-join input[type=email]').getBoundingClientRect().width,
          }))
          assert.ok(metrics.width <= width, JSON.stringify({ locale, theme, width, metrics }))
          assert.equal(metrics.chapters, 20)
          assert.ok(metrics.email >= 110, JSON.stringify({ locale, theme, width, metrics }))
          const ready = Math.round(performance.now() - started)
          if (evidence && width !== 768) await tab.screenshot({ path: resolve(evidence, `handbook-${locale}-${theme}-${width}.jpg`), type: 'jpeg', quality: 82 })
          console.log(`Landing ${locale} ${theme} ${width}px: ready in ${ready} ms (local fixture, excludes screenshot)`)
        }
      }
    }

    await tab.emulateMedia({ colorScheme: 'light' })
    await tab.setViewportSize({ width: 390, height: 844 })
    const db = await miniflare.getD1Database('DB')
    const existingWaitlistEmail = 'test@example.co'
    await db.prepare('INSERT INTO waitlist_signups (email) VALUES (?1)').bind(existingWaitlistEmail).run()
    await tab.goto(fixtureOrigin + '/en/agent-handbook?utm_source=x', { waitUntil: 'domcontentloaded' })
    await tab.evaluate(email => localStorage.setItem('foliarc.waitlist', JSON.stringify({ email, status: 'joined' })), existingWaitlistEmail)
    await tab.reload({ waitUntil: 'domcontentloaded' })
    if (evidence) {
      await tab.locator('#contents-title').scrollIntoViewIfNeeded()
      await tab.screenshot({ path: resolve(evidence, 'handbook-en-mobile-contents.jpg'), type: 'jpeg', quality: 82 })
      await tab.locator('.pg-cap').first().scrollIntoViewIfNeeded()
      await tab.locator('.pg img').first().evaluate(img => img.decode())
      await tab.screenshot({ path: resolve(evidence, 'handbook-en-mobile-gallery.jpg'), type: 'jpeg', quality: 82 })
      await tab.locator('.fc-join').scrollIntoViewIfNeeded()
      await tab.screenshot({ path: resolve(evidence, 'handbook-en-mobile-price.jpg'), type: 'jpeg', quality: 82 })
    }
    const cover = tab.getByRole('button', { name: 'View the cover' })
    await cover.click()
    await tab.getByRole('dialog').waitFor()
    await tab.keyboard.press('ArrowRight')
    await tab.getByRole('dialog').getByText('Page 8 / 88').waitFor()
    await tab.keyboard.press('Escape')
    await tab.getByRole('dialog').waitFor({ state: 'hidden' })
    assert.equal(await cover.evaluate(element => document.activeElement === element), true)
    await tab.locator('.part').nth(1).locator('summary').click()
    assert.equal(await tab.locator('.part').nth(1).evaluate(element => element.open), true)

    await tab.locator('#handbook-email').fill('invalid')
    await tab.getByRole('button', { name: 'Email me the PDF' }).click()
    await tab.getByRole('alert').getByText('Enter a valid email address.').waitFor()
    await tab.locator('#handbook-email').fill('BROWSER@EXAMPLE.TEST')
    await tab.getByRole('button', { name: 'Email me the PDF' }).click()
    await tab.getByText('Check your inbox', { exact: true }).waitFor()
    const claim = tab.locator('#claim')
    const join = claim.getByRole('button', { name: 'Join the Foliarc waitlist with this email' })
    const locked = claim.getByText('$9.99 locked in', { exact: true })
    assert.equal(await locked.count(), 0)
    assert.equal(await tab.getByText(existingWaitlistEmail, { exact: true }).count(), 0)
    assert.equal(await db.prepare('SELECT COUNT(*) AS n FROM waitlist_signups').first('n'), 1)
    const priceEmail = tab.locator('.fc-join input[type=email]')
    await priceEmail.pressSequentially('test@example.com')
    assert.equal(await priceEmail.inputValue(), 'test@example.com')
    assert.equal(await tab.locator('.fc-join').getByText(existingWaitlistEmail, { exact: true }).count(), 0)
    const releaseWaitlist = holdWaitlist()
    try {
      await join.click()
      const changeEmail = claim.getByRole('button', { name: 'Use another email' })
      await claim.getByRole('button', { name: 'Joining…' }).waitFor()
      assert.equal(await changeEmail.isDisabled(), true)
    } finally {
      releaseWaitlist()
    }
    await locked.waitFor()
    assert.equal(await join.count(), 0)
    assert.equal(await db.prepare("SELECT COUNT(*) AS n FROM waitlist_signups WHERE email = 'browser@example.test'").first('n'), 1)
    await claim.getByRole('button', { name: 'Use another email' }).click()
    await tab.locator('#handbook-email').waitFor()
    assert.equal(await tab.locator('#handbook-email').inputValue(), '')
    assert.equal(await locked.count(), 0)
    console.log('PASS: remembered waitlist A did not imply B was enrolled; B enrolled explicitly with its normalized address and the change control waited for the pending request')
    const mail = getCapturedMail('browser@example.test')
    assert.ok(mail)
    const link = new URL(mail.text.match(/https:\/\/\S+\/handbook\/redeem#\S+/)[0])
    const redemption = await tab.goto(new URL(link.pathname + link.hash, fixtureOrigin).href, { waitUntil: 'domcontentloaded' })
    const headers = await redemption.allHeaders()
    assert.match(headers['content-security-policy'], /form-action 'self'/)
    assert.doesNotMatch(headers['content-security-policy'], /cloudflareinsights/)
    assert.equal(headers['referrer-policy'], 'no-referrer')
    await tab.waitForURL(fixtureOrigin + link.pathname)
    await tab.reload({ waitUntil: 'domcontentloaded' })
    await tab.getByRole('button', { name: 'Download PDF · 13.7 MB' }).waitFor()
    assert.equal(r2Requests(), 0)
    if (evidence) await tab.screenshot({ path: resolve(evidence, 'redemption-en-mobile.jpg'), type: 'jpeg', quality: 82 })
    await tab.getByRole('button', { name: 'Download PDF · 13.7 MB' }).click()
    await tab.getByRole('heading', { name: 'Download temporarily unavailable' }).waitFor()
    const [download] = await Promise.all([
      tab.waitForEvent('download'),
      tab.getByRole('button', { name: 'Retry download' }).click(),
    ])
    assert.equal(attempts.length, 2)
    assert.equal(attempts[0], attempts[1])
    const bytes = await readFile(await download.path())
    assert.equal(bytes.length, 13724270)
    assert.equal(createHash('sha256').update(bytes).digest('hex'), '8c5cf7b9f82dd28745508678e3bf37caf1a0bdc82227ad25f1ad00d6ea5b4ca2')
    assert.equal(r2Requests(), 1)
    assert.equal(await db.prepare("SELECT COUNT(*) AS n FROM download_events WHERE issued_at IS NOT NULL AND source = 'x'").first('n'), 1)
    await db.prepare('UPDATE handbook_claims SET created_at = unixepoch() - 7 * 86400 - 60').run()
    await tab.goto(new URL(link.pathname + link.hash, fixtureOrigin).href, { waitUntil: 'domcontentloaded' })
    await tab.getByRole('button', { name: 'Download PDF · 13.7 MB' }).click()
    await tab.getByRole('link', { name: 'Request a new link' }).waitFor()
    assert.equal(r2Requests(), 1)
    await context.close()
    console.log('PASS: real Chromium claim and explicit download through Worker site CSP; 88-page mock R2 attachment matched SHA-256')
  } finally {
    await browser?.close()
    await new Promise(resolve => server.close(resolve))
  }
}
