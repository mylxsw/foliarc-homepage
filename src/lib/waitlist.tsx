import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { usePreferences } from './preferences'
import { isValidEmail, normalizeEmail } from '../../worker/email'

export type WaitlistStatus = 'idle' | 'submitting' | 'joined' | 'already_joined'

const errors = {
  invalid_email: '请输入有效的邮箱地址',
  bad_request: '请求格式不正确',
  storage_unavailable: '早鸟队列暂时不可用，请稍后再试。',
  server_error: '服务暂时繁忙，请稍后再试。',
  network_error: '网络连接失败，请稍后再试。',
} as const

export type WaitlistError = typeof errors[keyof typeof errors]
type SubmitResult = { ok: true } | { ok: false; error: WaitlistError }

interface WaitlistState {
  status: WaitlistStatus
  email: string
  submit: (raw: string, honeypot: string) => Promise<SubmitResult>
}

const STORAGE_KEY = 'foliarc.waitlist'
const Ctx = createContext<WaitlistState | null>(null)

function remembered(): { email: string; status: WaitlistStatus } | null {
  try {
    if (new URLSearchParams(location.search).has('fresh')) return null
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    return value?.email ? value : null
  } catch {
    return null
  }
}

function attribution() {
  const params = new URLSearchParams(location.search)
  return {
    referrer: document.referrer || undefined,
    utm_source: params.get('utm_source') ?? undefined,
    utm_medium: params.get('utm_medium') ?? undefined,
    utm_campaign: params.get('utm_campaign') ?? undefined,
  }
}

export function WaitlistProvider({ children }: { children: ReactNode }) {
  const { language } = usePreferences()
  const [status, setStatus] = useState<WaitlistStatus>('idle')
  const [email, setEmail] = useState('')

  useEffect(() => {
    const previous = remembered()
    if (previous) {
      setStatus(previous.status)
      setEmail(previous.email)
    }
  }, [])

  const submit = useCallback(async (raw: string, honeypot: string): Promise<SubmitResult> => {
    const normalized = normalizeEmail(raw)
    if (!isValidEmail(normalized)) return { ok: false, error: errors.invalid_email }
    setStatus('submitting')
    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalized, company: honeypot, locale: language, ...attribution() }),
      })
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; status?: string; error?: keyof typeof errors }
      if (!response.ok || !data.ok || (data.status !== 'joined' && data.status !== 'already_joined')) {
        setStatus('idle')
        return { ok: false, error: data.error && Object.hasOwn(errors, data.error) ? errors[data.error] : errors.server_error }
      }
      const next = data.status
      setEmail(normalized)
      setStatus(next)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ email: normalized, status: next }))
      } catch {
        /* storage is a convenience only */
      }
      return { ok: true }
    } catch {
      setStatus('idle')
      return { ok: false, error: errors.network_error }
    }
  }, [language])

  const value = useMemo(() => ({ status, email, submit }), [status, email, submit])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useWaitlist() {
  const value = useContext(Ctx)
  if (!value) throw new Error('useWaitlist must be used inside <WaitlistProvider>')
  return value
}

/** Scroll to the hero form and focus its input (used by the nav button). */
export function focusHeroForm() {
  const target = document.getElementById('join')
  target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  window.setTimeout(() => (target?.querySelector('input[type="email"]') as HTMLInputElement | null)?.focus({ preventScroll: true }), 450)
}
