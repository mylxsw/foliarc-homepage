import { useId, useRef, useState, type FormEvent } from 'react'
import { normalizeEmail } from '../../worker/email'
import { Check, LoaderCircle, Mail } from 'lucide-react'
import { usePreferences } from '../lib/preferences'
import { requestTurnstileToken } from '../lib/turnstile'
import { matchesWaitlistReceipt } from '../lib/waitlist-receipt'
import { useWaitlist, type WaitlistError } from '../lib/waitlist'

interface Props {
  id?: string
  cta?: string
  className?: string
  receiptEmail?: string
}

export function WaitlistForm({ id, cta, className = '', receiptEmail }: Props) {
  const { t, theme, language } = usePreferences()
  const challenge = useRef<HTMLDivElement>(null)
  const { status, email, submit } = useWaitlist()
  const [value, setValue] = useState('')
  const [confirmedEmail, setConfirmedEmail] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [error, setError] = useState<WaitlistError | null>(null)
  const [shake, setShake] = useState(0)
  const errorId = useId()

  const showReceipt = matchesWaitlistReceipt(email, receiptEmail, confirmedEmail)
  const done = showReceipt && (status === 'joined' || status === 'already_joined')
  const busy = status === 'submitting'

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    const submittedEmail = normalizeEmail(value)
    const result = await submit(submittedEmail, honeypot, () => requestTurnstileToken(challenge.current, theme, language))
    if (!result) return
    if (!result.ok) {
      setError(result.error)
      setShake((n) => n + 1)
    } else {
      setConfirmedEmail(submittedEmail)
      setError(null)
    }
  }

  if (done) {
    return (
      <div id={id} className={`relative w-full max-w-[480px] ${className}`}>
        <div role="status" className="wl-ok flex items-center gap-3.5 rounded-[18px] bg-card px-[18px] py-3.5 text-left">
          <span className="grid size-9 flex-none place-items-center rounded-full bg-positive/15 text-positive">
            <Check className="size-5" strokeWidth={2.6} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-x-3 gap-y-1 max-[420px]:flex-col max-[420px]:items-start">
              <b className="text-base leading-snug">{t(status === 'already_joined' ? '你已预约首发价' : '预约成功！')}</b>
              <span className="flex-none rounded-full bg-positive/15 px-2.5 py-0.5 text-[12.5px] font-semibold whitespace-nowrap text-positive">
                $9.99 {t('已锁定')}
              </span>
            </div>
            <div className="mt-1 flex min-w-0 items-center gap-1.5 text-[13.5px] text-ink-2">
              <span className="flex-none">{t('上线时会发邮件到')}</span>
              <Mail className="size-3.5 flex-none text-ink-3" aria-hidden />
              <span title={email} className="min-w-0 truncate font-semibold text-ink">{email}</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div id={id} className={`relative w-full max-w-[480px] ${className}`}>
      <form
        key={shake}
        noValidate
        action="/api/waitlist"
        method="post"
        onSubmit={onSubmit}
        className={`wl-form flex h-14 items-center gap-1.5 rounded-full bg-card py-1.5 pr-1.5 pl-[18px] ${error ? 'is-error' : ''}`}
      >
        <Mail className="size-[18px] flex-none text-ink-3" aria-hidden />
        <input
          type="email"
          name="email"
          inputMode="email"
          autoComplete="email"
          placeholder={t('输入你的邮箱')}
          aria-label={t('邮箱地址')}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            if (error) setError(null)
          }}
          className="h-full min-w-0 flex-1 bg-transparent px-1 text-base outline-none placeholder:text-ink-3"
        />
        {/* Honeypot: hidden from people and assistive tech, bots fill it. */}
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="absolute -left-[9999px] h-px w-px opacity-0"
        />
        <button type="submit" disabled={busy} className="btn-primary h-11 px-5 text-[15px] max-[420px]:px-3 max-[420px]:text-sm">
          {busy ? <LoaderCircle className="size-4 animate-spin" aria-label={t('正在预约…')} /> : (cta ?? t('预约 $9.99 首发价'))}
        </button>
      </form>
      <div ref={challenge} className="turnstile-slot flex justify-center" />
      {error && (
        <p id={errorId} role="alert" className="mt-2 pl-5 text-left text-[13.5px] text-critical">
          {t(error)}
        </p>
      )}
    </div>
  )
}
