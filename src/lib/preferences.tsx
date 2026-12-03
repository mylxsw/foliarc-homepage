import { createContext, useContext, useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { translations, type Message } from './messages'

export const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'zh-CN', name: '简体中文' },
  { code: 'zh-TW', name: '繁體中文' },
] as const

export type Language = typeof LANGUAGES[number]['code']
type Theme = 'light' | 'dark'

const LANGUAGE_KEY = 'foliarc.language'
const THEME_KEY = 'foliarc.theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'
const TITLE = 'Foliarc · 把读过的每一句，长成自己的知识结构'
const DESCRIPTION = 'Foliarc 把稍后读、PDF 与电子书阅读、划线摘录、AI 助手和思维导图放进同一个工作区。加入早鸟队列，锁定 $9.99 全平台买断价。'

function readPreference(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function savePreference(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Keep the selection for this visit when storage is unavailable.
  }
}

function initialLanguage(): Language {
  const saved = readPreference(LANGUAGE_KEY)
  const match = LANGUAGES.find(({ code }) => code === saved)
  if (match) return match.code

  const browser = navigator.language
  if (/^zh(?:-[a-z0-9]+)*-(?:tw|hk|mo|hant)(?:-|$)/i.test(browser)) return 'zh-TW'
  return /^zh(?:-|$)/i.test(browser) ? 'zh-CN' : 'en'
}

function initialTheme(): Theme | null {
  const saved = readPreference(THEME_KEY)
  return saved === 'light' || saved === 'dark' ? saved : null
}

function translate(language: Language, message: Message): string {
  if (language === 'zh-CN') return message
  return translations[message][language === 'en' ? 0 : 1]
}

interface Preferences {
  language: Language
  setLanguage: (language: Language) => void
  t: (message: Message) => string
  theme: Theme
  toggleTheme: () => void
}

const Context = createContext<Preferences | null>(null)

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState(initialLanguage)
  const [explicitTheme, setExplicitTheme] = useState(initialTheme)
  const [systemDark, setSystemDark] = useState(() => matchMedia(DARK_QUERY).matches)
  const theme = explicitTheme ?? (systemDark ? 'dark' : 'light')

  useEffect(() => {
    const query = matchMedia(DARK_QUERY)
    const update = () => setSystemDark(query.matches)
    query.addEventListener('change', update)
    update()
    return () => query.removeEventListener('change', update)
  }, [])

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#1b1917' : '#FBF9F5')
  }, [theme])

  useLayoutEffect(() => {
    document.documentElement.lang = language
    const title = translate(language, TITLE)
    const description = translate(language, DESCRIPTION)
    document.title = title
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description)
  }, [language])

  const value: Preferences = {
    language,
    setLanguage: (next) => {
      savePreference(LANGUAGE_KEY, next)
      setLanguage(next)
    },
    t: (message) => translate(language, message),
    theme,
    toggleTheme: () => {
      const next = theme === 'dark' ? 'light' : 'dark'
      savePreference(THEME_KEY, next)
      setExplicitTheme(next)
    },
  }

  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function usePreferences() {
  const preferences = useContext(Context)
  if (!preferences) throw new Error('usePreferences requires PreferencesProvider')
  return preferences
}
