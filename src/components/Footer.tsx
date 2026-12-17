import { usePreferences } from '../lib/preferences'
import { localize, pageCopy } from '../lib/pages'
import { PAGES, pagePath, type Route } from '../lib/routes'

export function Footer({ page }: Pick<Route, 'page'>) {
  const { language } = usePreferences()
  return (
    <footer className="border-t border-hairline">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-7 gap-y-4 py-6">
        <a href={pagePath('home', language)} className="flex items-center gap-[9px] text-base font-bold">
          <img src="/foliarc-icon.png" alt="" className="size-7" width={28} height={28} />
          Foliarc
        </a>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-2" aria-label={localize(language, ['页脚导航', 'Footer navigation', '頁尾導覽'])}>
          {PAGES.filter(item => item !== 'home' && item !== 'agent-handbook').map(item => (
            <a key={item} href={pagePath(item, language)} className="hover:text-ink" aria-current={page === item ? 'page' : undefined}>
              {localize(language, pageCopy[item].label)}
            </a>
          ))}
        </nav>
        <span className="text-[13px] text-ink-3">© 2026 Foliarc</span>
      </div>
    </footer>
  )
}
