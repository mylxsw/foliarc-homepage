export const ORIGIN = 'https://foliarc.app'
export const REPOSITORY = 'https://github.com/mylxsw/foliarc-homepage'
export const CONTACT_EMAIL = 'hello@foliarc.app'

export const LANGUAGES = [
  { code: 'zh-CN', name: '简体中文', prefix: '', hreflang: 'zh-Hans', ogLocale: 'zh_CN' },
  { code: 'en', name: 'English', prefix: '/en', hreflang: 'en', ogLocale: 'en_US' },
  { code: 'zh-TW', name: '繁體中文', prefix: '/zh-tw', hreflang: 'zh-Hant', ogLocale: 'zh_TW' },
] as const

export type Language = typeof LANGUAGES[number]['code']
export const PAGES = ['home', 'what-is-foliarc', 'faq', 'about', 'privacy', 'terms', 'agent-handbook'] as const
export type Page = typeof PAGES[number]
export type Route = { language: Language; page: Page | 'handbook-redeem' | '404' }

export function localeFor(language: Language) {
  return LANGUAGES.find(item => item.code === language)!
}

export function pagePath(page: Page | 'handbook-redeem', language: Language) {
  if (page === 'handbook-redeem') return localeFor(language).prefix + '/handbook/redeem'
  return localeFor(language).prefix + (page === 'home' ? '/' : '/' + page)
}

export function assetPath({ page, language }: Route) {
  if (page === 'handbook-redeem') return pagePath(page, language) + '.html'
  return localeFor(language).prefix + '/' + (page === 'home' ? 'index' : page) + '.html'
}

export const PUBLISHED_ROUTES = LANGUAGES.flatMap(({ code: language }) =>
  PAGES.map(page => ({ page, language, path: pagePath(page, language) })),
)

export function routeFor(path: string): Route {
  const match = PUBLISHED_ROUTES.find(route => route.path === path)
  if (match) return match
  const redeemLanguage = LANGUAGES.find(({ code }) => pagePath('handbook-redeem', code) === path)?.code
  if (redeemLanguage) return { page: 'handbook-redeem', language: redeemLanguage }
  const [, prefix] = path.split('/')
  const language = LANGUAGES.find(item => item.prefix === '/' + prefix)?.code ?? 'zh-CN'
  return { page: '404', language }
}
