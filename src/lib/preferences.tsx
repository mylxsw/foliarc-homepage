import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from 'react'
import { translations, type Message } from './messages'
import { type Language } from './routes'
import { DARK_COLOR, DARK_QUERY, LIGHT_COLOR, THEME_KEY } from './theme'

type Theme = 'light' | 'dark'

export function translate(language: Language, message: Message): string {
  if (language === 'zh-CN') return message
  return translations[message][language === 'en' ? 0 : 1]
}

interface Preferences {
  language: Language
  t: (message: Message) => string
  theme: Theme
  toggleTheme: () => void
}

const Context = createContext<Preferences | null>(null)

function savedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(THEME_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

export function PreferencesProvider({ language, children }: { language: Language; children: ReactNode }) {
  const [theme, setTheme] = useState<Theme | null>(null)

  useLayoutEffect(() => {
    const query = matchMedia(DARK_QUERY)
    const update = () => setTheme(savedTheme() ?? (query.matches ? 'dark' : 'light'))
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try {
      localStorage.setItem(THEME_KEY, next)
    } catch {
      // The current page still honors the selection without storage.
    }
  }

  useLayoutEffect(() => {
    // Keep the head script's setting during hydration, before the saved preference is read.
    if (!theme) return
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? DARK_COLOR : LIGHT_COLOR)
  }, [theme])

  return (
    <Context.Provider value={{ language, t: (message) => translate(language, message), theme: theme ?? 'light', toggleTheme }}>
      {children}
    </Context.Provider>
  )
}

export function usePreferences() {
  const preferences = useContext(Context)
  if (!preferences) throw new Error('usePreferences requires PreferencesProvider')
  return preferences
}
