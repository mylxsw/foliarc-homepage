import { useEffect, useRef, useState } from 'react'
import { Download, LoaderCircle } from 'lucide-react'
import { handbookCopy } from '../lib/handbook'
import { usePreferences } from '../lib/preferences'
import { localize } from '../lib/pages'
import { pagePath } from '../lib/routes'

const REDEEM_TOKEN = /^[0-9a-f-]{36}\.[0-9a-f]{64}$/
const REDEEM_STORAGE = 'foliarc.handbook.redeem'

function storedRedeemToken() {
  try {
    const value = sessionStorage.getItem(REDEEM_STORAGE) ?? ''
    return REDEEM_TOKEN.test(value) ? value : ''
  } catch {
    return ''
  }
}

function rememberRedeemToken(value: string) {
  try {
    if (value) sessionStorage.setItem(REDEEM_STORAGE, value)
    else sessionStorage.removeItem(REDEEM_STORAGE)
  } catch {
    // A private window can still use the token for this page load.
  }
}

export function HandbookRedeem() {
  const { language } = usePreferences()
  const token = useRef<string | undefined>(undefined)
  const retry = useRef<string | undefined>(undefined)
  const inflight = useRef(false)
  const [state, setState] = useState<'checking' | 'ready' | 'busy' | 'expired' | 'unavailable' | 'error'>('checking')
  const landing = pagePath('agent-handbook', language)
  useEffect(() => {
    if (token.current === undefined) {
      const fromHash = location.hash.startsWith('#') ? location.hash.slice(1) : ''
      const value = REDEEM_TOKEN.test(fromHash) ? fromHash : storedRedeemToken()
      token.current = value
      if (value) rememberRedeemToken(value)
      if (location.hash || location.search) history.replaceState(null, '', location.pathname)
    }
    setState(token.current ? 'ready' : 'expired')
  }, [])

  async function download() {
    if (inflight.current || !token.current) return
    inflight.current = true
    retry.current ??= crypto.randomUUID()
    setState('busy')
    try {
      const response = await fetch('/api/handbook/download', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ token: token.current, attemptId: retry.current }),
      })
      if (response.status === 410) {
        token.current = ''
        rememberRedeemToken('')
        setState('expired')
        return
      }
      if (response.status === 503) {
        setState('unavailable')
        return
      }
      if (!response.ok) throw new Error('Download unavailable')
      const { url } = await response.json()
      const destination = new URL(url)
      if (destination.protocol !== 'https:' || !destination.hostname.endsWith('.r2.cloudflarestorage.com')) throw new Error('Invalid download destination')
      retry.current = undefined
      setState('ready')
      location.assign(destination.href)
    } catch {
      setState('error')
    } finally {
      inflight.current = false
    }
  }

  return (
    <main className="handbook-shell">
      <div className="dl">
        <div className="dl-card">
          <img src="/handbook/cover.webp" alt="" className="dl-cover" width={132} height={187} />
          <div className="dl-body">
            <h1>{state === 'expired'
              ? localize(language, ['领取链接已失效', 'This link has expired', '領取連結已失效'])
              : state === 'unavailable' || state === 'error'
                ? localize(language, ['下载暂时不可用', 'Download temporarily unavailable', '下載暫時無法使用'])
                : localize(language, ['下载完整手册', 'Download the complete handbook', '下載完整手冊'])}</h1>
            <p>{localize(language, handbookCopy.meta)}</p>
            {state === 'expired' ? (
              <a className="btn-primary" href={landing + '#claim'}>
                {localize(language, ['重新领取', 'Request a new link', '重新領取'])}
              </a>
            ) : (
              <button className="btn-primary gap-2" type="button" disabled={state === 'checking' || state === 'busy'} onClick={download}>
                {state === 'busy' ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <Download className="size-4" aria-hidden />}
                {state === 'unavailable' || state === 'error'
                  ? localize(language, ['重试下载', 'Retry download', '重試下載'])
                  : localize(language, handbookCopy.dlBtn)}
              </button>
            )}
            {(state === 'unavailable' || state === 'error') && <p role="alert">{localize(language, [
              '请稍后重试，或重新打开邮件中的链接。',
              'Please try again later, or reopen the link in the email.',
              '請稍後重試，或重新開啟郵件中的連結。',
            ])}</p>}
          </div>
        </div>
        <div className="dl-foliarc flex flex-wrap justify-between gap-4 rounded-2xl bg-card p-6">
          <a className="font-semibold text-brand-ink" href={pagePath('what-is-foliarc', language)}>{localize(language, handbookCopy.fcMore)}</a>
          <a className="font-semibold text-brand-ink" href={landing + '#foliarc'}>{localize(language, ['查看 Foliarc 首发预约', 'See the Foliarc waitlist', '查看 Foliarc 首發預約'])}</a>
        </div>
      </div>
    </main>
  )
}
