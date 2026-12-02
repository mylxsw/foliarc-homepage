import { useEffect, useState } from 'react'
import { focusHeroForm } from '../lib/waitlist'

const LINKS = [
  ['#scenes', '生活场景'],
  ['#features', '核心特色'],
  ['#pricing', '定价'],
  ['#faq', '常见问题'],
] as const

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-paper/85 backdrop-blur-xl backdrop-saturate-150 transition-colors ${
        scrolled ? 'border-line' : 'border-transparent'
      }`}
    >
      <div className="wrap flex h-16 items-center gap-10">
        <a href="#top" className="flex items-center gap-[9px] text-lg font-bold tracking-tight">
          <img src="/foliarc-icon.png" alt="" className="size-8" width={32} height={32} />
          Foliarc
        </a>
        <nav className="hidden gap-7 text-[15px] text-ink-2 md:flex">
          {LINKS.map(([href, label]) => (
            <a key={href} href={href} className="transition-colors hover:text-ink">
              {label}
            </a>
          ))}
        </nav>
        <button type="button" onClick={focusHeroForm} className="btn-primary ml-auto h-9 px-4 text-sm">
          加入早鸟队列
        </button>
      </div>
    </header>
  )
}
