import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { LoaderCircle, Mail } from 'lucide-react'
import { isValidEmail, normalizeEmail } from '../../worker/email'
import { handbookCopy } from '../lib/handbook'
import { localize } from '../lib/pages'
import { usePreferences } from '../lib/preferences'
import { pagePath } from '../lib/routes'
import { requestTurnstileToken } from '../lib/turnstile'
import { useWaitlist, type WaitlistError } from '../lib/waitlist'

const claimErrors = {
  invalid_email: ['请检查邮箱地址。', 'Enter a valid email address.', '請確認電子郵件地址。'],
  disposable_email: ['请使用常用邮箱。', 'Use a regular email address.', '請使用常用的電子郵件地址。'],
  rate_limited: ['请求过于频繁，请稍后再试。', 'Too many attempts. Try again later.', '嘗試次數過多，請稍後再試。'],
  captcha_failed: ['验证未通过，请重试。', 'Verification failed. Try again.', '驗證未通過，請再試一次。'],
  captcha_unavailable: ['暂时无法验证，请稍后再试。', 'Verification is temporarily unavailable.', '暫時無法驗證，請稍後再試。'],
  mail_unavailable: ['邮件暂时无法发出，请稍后重试。', 'Email is temporarily unavailable. Try again later.', '郵件暫時無法寄出，請稍後重試。'],
  unavailable: ['领书暂未开放，请稍后再试。', 'Handbook requests are currently unavailable.', '領書暫未開放，請稍後再試。'],
  network_error: ['连接失败，请重试。', 'Couldn’t connect. Try again.', '連線失敗，請再試一次。'],
} as const

export function BookRequestForm({ onReceiptEmailChange }: { onReceiptEmailChange: (email: string) => void }) {
  const { language, theme, t } = usePreferences()
  const waitlist = useWaitlist()
  const waitlistBusy = waitlist.status === 'submitting'
  const waitlistInFlight = useRef(false)
  const [waitlistError, setWaitlistError] = useState<WaitlistError>()
  const waitlistChallenge = useRef<HTMLDivElement>(null)
  const copy = (key: keyof typeof handbookCopy) => localize(language, handbookCopy[key])
  const [available, setAvailable] = useState<boolean>()
  const [email, setEmail] = useState('')
  const claimEmail = normalizeEmail(email)
  const joined = (waitlist.status === 'joined' || waitlist.status === 'already_joined')
    && !!claimEmail && normalizeEmail(waitlist.email) === claimEmail
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState<keyof typeof claimErrors>()
  const [receipt, setReceipt] = useState(false)
  const [busy, setBusy] = useState(false)
  const inflight = useRef(false)
  const challenge = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const errorId = useId()
  const noticeId = useId()

  useEffect(() => {
    const abort = new AbortController()
    fetch('/api/handbook/status', { signal: abort.signal })
      .then(async response => {
        const result = response.ok && await response.json()
        setAvailable(result?.available === true)
      })
      .catch(() => { if (!abort.signal.aborted) setAvailable(false) })
    return () => abort.abort()
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!available || inflight.current) return
    const value = claimEmail
    if (!isValidEmail(value)) {
      setError('invalid_email')
      field.current?.focus()
      return
    }
    const company = new FormData(event.currentTarget).get('company')
    inflight.current = true
    setBusy(true)
    setError(undefined)
    try {
      const verification = await requestTurnstileToken(challenge.current, theme, language)
      if ('error' in verification) {
        setError(verification.error)
        return
      }
      const response = await fetch('/api/handbook/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: value, locale: language, turnstileToken: verification.token, company,
          downloadNotice: true, emailLookupConsent: consent,
          source: new URL(location.href).searchParams.get('utm_source'),
        }),
      })
      const result = await response.json()
      if (response.status === 202 && result.status === 'accepted') {
        setWaitlistError(undefined)
        onReceiptEmailChange(value)
        setReceipt(true)
      } else {
        const reason = result.error
        setError(typeof reason === 'string' && Object.hasOwn(claimErrors, reason)
          ? reason as keyof typeof claimErrors
          : 'unavailable')
      }
    } catch {
      setError('network_error')
    } finally {
      setBusy(false)
      inflight.current = false
    }
  }

  async function joinWaitlist() {
    if (waitlistBusy || waitlistInFlight.current) return
    waitlistInFlight.current = true
    setWaitlistError(undefined)
    try {
      const result = await waitlist.submit(claimEmail, '', () => requestTurnstileToken(waitlistChallenge.current, theme, language))
      if (result && !result.ok) setWaitlistError(result.error)
    } finally {
      waitlistInFlight.current = false
    }
  }

  function changeEmail() {
    if (waitlistInFlight.current) return
    setReceipt(false)
    setEmail('')
    setConsent(false)
    setError(undefined)
    setWaitlistError(undefined)
    onReceiptEmailChange('')
    requestAnimationFrame(() => field.current?.focus())
  }

  return (
    <div className="bf max-w-[480px] text-left" id="claim">
      {receipt ? (
        <>
          <div role="status" className="wl-ok flex gap-3 rounded-[18px] bg-card px-4 py-3.5">
            <Mail className="mt-0.5 size-5 shrink-0 text-positive" aria-hidden />
            <div>
              <b>{localize(language, ['请查收邮件', 'Check your inbox', '請查收郵件'])}</b>
              <p className="mt-1 text-sm text-ink-2">{localize(language, [
                '链接从首次领取起 24 小时内有效。未收到请检查垃圾邮件。10 分钟内用同一邮箱再次领取会沿用原邮件和语言。',
                'The link lasts 24 hours from the original request. Check spam if needed. Requests within ten minutes reuse the original email and language.',
                '連結自首次領取起 24 小時內有效。未收到請查看垃圾郵件。10 分鐘內再次領取會沿用原郵件和語言。',
              ])}</p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <button className="font-semibold text-brand-ink underline" type="button" onClick={changeEmail} disabled={waitlistBusy}>
              {localize(language, ['换个邮箱', 'Use another email', '換個信箱'])}
            </button>
            {joined ? <span className="font-semibold text-positive">$9.99 {t('已锁定')}</span> : (
              <button className="font-semibold text-brand-ink underline" type="button" onClick={joinWaitlist} disabled={waitlistBusy}>
                {waitlistBusy ? t('正在预约…') : localize(language, ['用此邮箱预约 Foliarc', 'Join the Foliarc waitlist with this email', '用此信箱預約 Foliarc'])}
              </button>
            )}
          </div>
          <div ref={waitlistChallenge} />
          {waitlistError && <p className="mt-2 text-sm text-critical" role="alert">{t(waitlistError)}</p>}
        </>
      ) : (
        <form action="/api/handbook/claim" method="post" onSubmit={submit} noValidate>
          <div className="wl-form flex h-14 items-center gap-1.5 rounded-full bg-card py-1.5 pr-1.5 pl-4">
            <Mail className="size-[18px] shrink-0 text-ink-3" aria-hidden />
            <input ref={field} id="handbook-email" name="email" type="email" autoComplete="email"
              aria-label={copy('emailLabel')} aria-invalid={error === 'invalid_email'} aria-describedby={error ? noticeId + ' ' + errorId : noticeId}
              placeholder={copy('placeholder')} value={email} maxLength={254} disabled={busy}
              onChange={event => { setEmail(event.target.value); setError(undefined) }}
              className="h-full min-w-0 flex-1 px-1 text-base outline-none placeholder:text-ink-3" />
            <input name="company" tabIndex={-1} autoComplete="off" aria-hidden className="absolute h-px w-px opacity-0" />
            <button className="btn-primary h-11 shrink-0 px-4 text-sm max-[400px]:px-2.5" type="submit" disabled={!available || busy}>
              {busy ? <LoaderCircle className="size-4 animate-spin" aria-label={copy('sending')} /> : copy('cta')}
            </button>
          </div>
          <div ref={challenge} />
          {error && <p id={errorId} className="mt-2 text-sm text-critical" role="alert">{localize(language, claimErrors[error])}</p>}
          {available === false && <p className="mt-2 text-sm text-ink-2" role="status">{localize(language, claimErrors.unavailable)}</p>}
          <label className="mt-3 flex items-start gap-2 text-sm">
            <input className="mt-0.5 size-4 shrink-0 accent-brand-fill" type="checkbox" checked={consent} disabled={busy}
              onChange={event => setConsent(event.target.checked)} />
            <span>{localize(language, [
              '允许授权人员在 7 天内将本次领取的下载点击和邮箱关联（可选）',
              'Allow authorized staff to link clicks from this request to my email for 7 days (optional)',
              '允許授權人員在 7 天內把本次領取的下載點擊與信箱關聯（選填）',
            ])}<small className="mt-0.5 block text-xs text-ink-2">{localize(language, [
              '不勾选也可领取和下载。', 'You can still get the handbook without opting in.', '不勾選也可領取和下載。',
            ])}</small></span>
          </label>
          <p id={noticeId} className="mt-2 text-[13px] text-ink-2">
            {localize(language, [
              '通过邮件服务商发放链接。领取记录保存邮箱的带密钥摘要 7 天，仅在你勾选时同期加密保留邮箱。匿名及假名化点击分开统计，保留 90 天。首发预约另行提交。',
              'Our email provider delivers the link. We retain a keyed digest of your email for 7 days and keep the encrypted address for the same period only if you opt in. We count anonymous and pseudonymous clicks separately and keep click records for 90 days. The waitlist is separate.',
              '透過郵件服務商發放連結。領取紀錄保留信箱的帶金鑰摘要 7 天，只在你勾選時同期加密保留信箱。匿名與假名化點擊分開統計，保留 90 天。首發預約另行送出。',
            ])}{' '}
            <a className="underline" href={pagePath('privacy', language)}>{copy('privacy')}</a>
          </p>
        </form>
      )}
    </div>
  )
}
