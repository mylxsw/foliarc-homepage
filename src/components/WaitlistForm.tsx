import { useId, useState, type FormEvent } from 'react'
import { Check, LoaderCircle, Mail } from 'lucide-react'
import { useWaitlist } from '../lib/waitlist'

interface Props {
  id?: string
  cta?: string
  className?: string
}

export function WaitlistForm({ id, cta = '加入早鸟队列', className = '' }: Props) {
  const { status, email, submit } = useWaitlist()
  const [value, setValue] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [error, setError] = useState('')
  const [shake, setShake] = useState(0)
  const errorId = useId()

  const done = status === 'joined' || status === 'already_joined'
  const busy = status === 'submitting'

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    const result = await submit(value, honeypot)
    if (!result.ok) {
      setError(result.error ?? '请输入有效的邮箱地址')
      setShake((n) => n + 1)
    } else {
      setError('')
    }
  }

  if (done) {
    return (
      <div id={id} className={`relative w-full max-w-[480px] ${className}`}>
        <div role="status" className="wl-ok flex items-center gap-3.5 rounded-[18px] bg-card px-[18px] py-3.5 text-left">
          <span className="grid size-9 flex-none place-items-center rounded-full bg-positive text-white">
            <Check className="size-5" strokeWidth={2.6} />
          </span>
          <div className="min-w-0">
            <b className="block text-base">{status === 'already_joined' ? '你已在早鸟队列中' : '已加入早鸟队列'}</b>
            <span className="mt-0.5 block text-[13.5px] leading-relaxed text-ink-2">
              {status === 'already_joined' ? (
                <>已为 <em className="break-all font-semibold not-italic text-ink">{email}</em> 锁定 $9.99 早鸟价，上线时邮件通知你。</>
              ) : (
                <>已为 <em className="break-all font-semibold not-italic text-ink">{email}</em> 锁定 $9.99 全平台买断价，上线时邮件通知你。</>
              )}
            </span>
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
        onSubmit={onSubmit}
        className={`wl-form flex h-14 items-center gap-1.5 rounded-full bg-card py-1.5 pr-1.5 pl-[18px] ${error ? 'is-error' : ''}`}
      >
        <Mail className="size-[18px] flex-none text-ink-3" aria-hidden />
        <input
          type="email"
          name="email"
          inputMode="email"
          autoComplete="email"
          placeholder="你的邮箱地址"
          aria-label="邮箱地址"
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            if (error) setError('')
          }}
          className="h-full min-w-0 flex-1 bg-transparent px-1 text-base outline-none placeholder:text-[#8E8E93]"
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
        <button type="submit" disabled={busy} className="btn-primary h-11 px-5 text-[15px] max-[420px]:px-4">
          {busy ? <LoaderCircle className="size-4 animate-spin" aria-label="提交中" /> : cta}
        </button>
      </form>
      {error && (
        <p id={errorId} role="alert" className="mt-2 pl-5 text-left text-[13.5px] text-critical">
          {error}
        </p>
      )}
    </div>
  )
}
