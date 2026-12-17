import { useEffect, useState } from 'react'
import { ChevronDown, Languages, Menu, Moon, Sun, X } from 'lucide-react'
import { usePreferences } from '../lib/preferences'
import { LANGUAGES, pagePath, type Route } from '../lib/routes'
import { focusHeroForm } from '../lib/waitlist'

const LINKS = [
  ['#scenes', '生活场景'],
  ['#features', '核心特色'],
  ['#pricing', '定价'],
  ['#faq', '常见问题'],
] as const

function PreferenceControls({ page, mobile = false }: { page: Route['page']; mobile?: boolean }) {
  const { t, language, theme, toggleTheme } = usePreferences()
  const dark = theme === 'dark'
  const Icon = dark ? Sun : Moon
  const toggleLabel = t(dark ? '切换到浅色模式' : '切换到深色模式')
  return (
    <div className={mobile ? 'flex flex-wrap items-center justify-between gap-2' : 'flex shrink-0 items-center gap-1'}>
      {page !== 'handbook-redeem' && <label className="relative flex h-10 items-center rounded-full text-ink-2 hover:bg-paper-2 hover:text-ink focus-within:bg-paper-2">
        <Languages className="pointer-events-none absolute left-3 size-4" aria-hidden />
        <select
          aria-label={t('语言')}
          value={language}
          onChange={(event) => {
            const next = LANGUAGES.find(item => item.code === event.target.value)
            if (next) location.assign(pagePath(page === '404' ? 'home' : page, next.code) + location.search + location.hash)
          }}
          className="h-full cursor-pointer appearance-none rounded-full bg-transparent pr-8 pl-9 text-sm focus-visible:outline-2 focus-visible:outline-brand"
        >
          {LANGUAGES.map(({ code, name, hreflang }) => <option key={code} value={code} lang={hreflang}>{name}</option>)}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 size-3" aria-hidden />
      </label>}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={toggleLabel}
        title={toggleLabel}
        className="inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-full px-3 text-sm text-ink-2 hover:bg-paper-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-brand"
      >
        <Icon className="size-[18px]" aria-hidden />
        {mobile && t(dark ? '深色模式' : '浅色模式')}
      </button>
    </div>
  )
}

export function Navbar({ page }: { page: Route['page'] }) {
  const { t, language } = usePreferences()
  const home = pagePath('home', language)
  const anchor = (hash: string) => page === 'home' ? hash : home + hash
  const join = page === 'agent-handbook' ? '#foliarc' : anchor('#join')
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-paper/95 text-ink backdrop-blur-xl transition-[border-color] ${scrolled || open ? 'border-line' : 'border-transparent'}`}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          setOpen(false)
          document.getElementById('mobile-menu-toggle')?.focus()
        }
      }}
    >
      <div className="wrap flex h-16 items-center justify-between gap-3 lg:gap-6">
        <a href={anchor('#top')} onClick={() => setOpen(false)} className="flex shrink-0 items-center gap-[9px] text-lg font-bold tracking-tight">
          <img src="/foliarc-icon.png" alt="" className="size-8" width={32} height={32} />
          Foliarc
        </a>
        <nav aria-label={t('导航')} className="hidden gap-5 text-[15px] whitespace-nowrap text-ink-2 lg:flex">
          {LINKS.map(([href, label]) => (
            <a key={href} href={anchor(href)} className="hover:text-ink">{t(label)}</a>
          ))}
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-3">
          <div className="hidden lg:block"><PreferenceControls page={page} /></div>
          <a
            href={join}
            onClick={(event) => {
              setOpen(false)
              if (page === 'home' && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                event.preventDefault()
                focusHeroForm()
              }
            }}
            className="btn-primary h-9 px-3 text-sm sm:px-4"
          >
            {t('预约首发价')}
          </a>
          <button
            id="mobile-menu-toggle"
            type="button"
            aria-label={t(open ? '关闭菜单' : '打开菜单')}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(!open)}
            className="grid size-10 place-items-center rounded-full text-ink-2 hover:bg-paper-2 hover:text-ink lg:hidden"
          >
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </div>
      <div id="mobile-menu" hidden={!open} className="border-t border-line lg:hidden">
        <div className="wrap py-3">
          <nav aria-label={t('导航')} className="grid grid-cols-2 gap-1 pb-3 text-sm text-ink-2">
            {LINKS.map(([href, label]) => (
              <a key={href} href={anchor(href)} onClick={() => setOpen(false)} className="rounded-xl px-3 py-2.5 hover:bg-paper-2 hover:text-ink">
                {t(label)}
              </a>
            ))}
          </nav>
          <div className="border-t border-line pt-2">
            <PreferenceControls page={page} mobile />
          </div>
        </div>
      </div>
    </header>
  )
}
