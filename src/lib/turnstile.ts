import type { Language } from './routes'

type TurnstileOptions = {
  sitekey: string
  theme: 'light' | 'dark'
  language: string
  size: 'flexible' | 'compact'
  appearance: 'interaction-only'
  execution: 'execute'
  retry: 'never'
  'refresh-expired': 'never'
  'refresh-timeout': 'never'
  'response-field': false
  callback: (token: string) => void
  'error-callback': () => boolean
  'expired-callback': () => void
  'timeout-callback': () => void
  'unsupported-callback': () => void
}

type Turnstile = {
  ready: (callback: () => void) => void
  render: (element: HTMLElement, options: TurnstileOptions) => string
  execute: (element: HTMLElement) => void
  remove: (id: string) => void
}

declare global {
  interface Window {
    turnstile?: Turnstile
  }
}

let loading: Promise<Turnstile> | undefined

function loadTurnstile() {
  if (loading) return loading

  loading = new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement('script')
    const fail = () => {
      window.clearTimeout(timer)
      script.remove()
      reject(new Error('Turnstile could not load'))
    }
    const timer = window.setTimeout(fail, 15000)
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    // This is inserted after submit. Turnstile.ready requires no async/defer flag.
    script.async = false
    script.onerror = fail
    script.onload = () => {
      const api = window.turnstile
      if (!api) return fail()
      try {
        api.ready(() => {
          window.clearTimeout(timer)
          resolve(api)
        })
      } catch {
        fail()
      }
    }
    document.head.append(script)
  }).catch((error: unknown) => {
    loading = undefined
    throw error
  })

  return loading
}

export type TurnstileResult = { token: string } | { error: 'captcha_failed' | 'captcha_unavailable' }

export async function requestTurnstileToken(
  container: HTMLElement | null,
  theme: 'light' | 'dark',
  language: Language,
): Promise<TurnstileResult> {
  const sitekey = import.meta.env.VITE_TURNSTILE_SITE_KEY
  if (!sitekey || !container) return { error: 'captcha_unavailable' }

  let widgetId: string | undefined
  let timer: number | undefined
  let api: Turnstile | undefined
  try {
    api = await loadTurnstile()
    if (!container.isConnected) return { error: 'captcha_unavailable' }
    const widgetApi = api
    return await new Promise<TurnstileResult>(resolve => {
      const failed = () => resolve({ error: 'captcha_failed' })
      timer = window.setTimeout(failed, 120000)
      widgetId = widgetApi.render(container, {
        sitekey,
        theme,
        language: language.toLowerCase(),
        size: container.clientWidth < 300 ? 'compact' : 'flexible',
        appearance: 'interaction-only',
        execution: 'execute',
        retry: 'never',
        'refresh-expired': 'never',
        'refresh-timeout': 'never',
        'response-field': false,
        callback: token => resolve({ token }),
        'error-callback': () => {
          failed()
          return true
        },
        'expired-callback': failed,
        'timeout-callback': failed,
        'unsupported-callback': failed,
      })
      widgetApi.execute(container)
    })
  } catch {
    return { error: 'captcha_unavailable' }
  } finally {
    window.clearTimeout(timer)
    // Every attempt gets a fresh widget and a single-use token, including retries.
    if (widgetId !== undefined) api?.remove(widgetId)
  }
}
