import { downloadAttempt, downloadRedirect, downloadSource, startDownload } from './download-events'
import { readBody } from './request-body'

export type AppDownloadTarget = Readonly<{ app: string; platform: string; version: string; url: string }>

// Populate with reviewed HTTPS destinations when an application actually ships.
export const APP_DOWNLOAD_TARGETS: readonly AppDownloadTarget[] = []

export async function handleAppDownload(
  request: Request,
  db: D1Database | undefined,
  targets: readonly AppDownloadTarget[],
  // Only pass an opaque, namespaced subject obtained from server authentication.
  // The current site has no authentication and therefore leaves this unset.
  verifiedActor: string | null = null,
) {
  if (request.headers.get('Origin') !== new URL(request.url).origin) return new Response(null, { status: 400 })
  const body = await readBody(request)
  const target = targets.find(item => item.app === body?.app && item.platform === body?.platform)
  if (!target) return new Response(null, { status: 404 })

  const attempt = downloadAttempt(body?.attemptId)
  const issued = await startDownload(db, {
    type: 'app', object: target.app, platform: target.platform, version: target.version, attempt,
    actor: verifiedActor ? 'app:' + verifiedActor : null,
    entry: 'app-page', source: downloadSource(body?.source),
  })
  await issued()
  return downloadRedirect(target.url)
}
