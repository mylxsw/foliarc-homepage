import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react'
import { book, handbookCopy } from '../lib/handbook'
import { localize, productDefinition } from '../lib/pages'
import { usePreferences } from '../lib/preferences'
import { pagePath } from '../lib/routes'
import { BookRequestForm } from './BookRequestForm'
import { WaitlistForm } from './WaitlistForm'

const cover = '/handbook/cover.webp'
const pageImage = (page: number) => page === 1 ? cover : '/handbook/p' + page + '.webp'

export function HandbookPage() {
  const { language } = usePreferences()
  const text = (key: keyof typeof handbookCopy) => localize(language, handbookCopy[key])
  const pageLabel = (page: number) => text('pageN').replace('{n}', String(page))
  const gallery = book.gallery
  const [available, setAvailable] = useState(false)
  const [claimedEmail, setClaimedEmail] = useState('')
  const [active, setActive] = useState<number | null>(null)
  const [scrolled, setScrolled] = useState({ before: false, after: true })
  const [compact, setCompact] = useState(false)
  const strip = useRef<HTMLDivElement>(null)
  const lightbox = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const swipe = useRef<number | null>(null)

  function syncStrip() {
    const el = strip.current
    if (el) setScrolled({ before: el.scrollLeft > 3, after: el.scrollLeft + el.clientWidth < el.scrollWidth - 3 })
  }

  useEffect(() => {
    const query = matchMedia('(max-width: 900px)')
    const update = () => setCompact(query.matches)
    update()
    const observer = new ResizeObserver(syncStrip)
    if (strip.current) observer.observe(strip.current)
    query.addEventListener('change', update)
    return () => {
      observer.disconnect()
      query.removeEventListener('change', update)
    }
  }, [])

  useEffect(() => {
    const abort = new AbortController()
    fetch('/api/handbook/status', { signal: abort.signal })
      .then(async response => {
        const result = response.ok && await response.json()
        if (!abort.signal.aborted) setAvailable(result?.available === true)
      })
      .catch(() => { if (!abort.signal.aborted) setAvailable(false) })
    return () => abort.abort()
  }, [])

  function open(index: number, button: HTMLElement) {
    opener.current = button
    setActive(index)
    lightbox.current?.showModal()
  }

  function step(direction: number) {
    setActive(index => ((index ?? 0) + direction + gallery.length + 1) % (gallery.length + 1))
  }

  const current = active ? gallery[active - 1] : undefined
  const caption = current ? localize(language, current.cap) : text('cover')
  const showPages = (direction: number) => strip.current?.scrollBy({
    left: direction * Math.min(strip.current.clientWidth, 590),
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })

  return (
    <main id="top" className="handbook-shell">
      <div className="hero wrap">
        <div className="hero-copy">
          <p className="eyebrow">{available && <span className="chip">{text('eyebrow')}</span>}<span>{text('meta')}</span></p>
          <h1 className="hero-title">Anthropic AI Agent<br /><span className="hero-quote">{text('titleZh')}</span></h1>
          <p className="hero-lead lead">{text('lead')}</p>
          {available ? <BookRequestForm onReceiptEmailChange={setClaimedEmail} /> : (
            <div className="bf max-w-[480px] rounded-[18px] border border-line bg-card px-4 py-3.5 text-left text-sm text-ink-2" id="claim" role="status">
              {localize(language, ['领书暂未开放，请稍后再试。', 'Handbook requests are currently unavailable.', '領書暫未開放，請稍後再試。'])}
            </div>
          )}
        </div>
        <div className="hero-book">
          <button className="book" type="button" aria-label={text('openCover')} onClick={event => open(0, event.currentTarget)}>
            <img src={cover} alt="" width={1240} height={1754} fetchPriority="high" />
          </button>
        </div>
      </div>
      <section className="wrap section" id="contents" aria-labelledby="contents-title">
        <div className="section-head">
          <h2 className="h2" id="contents-title">{text('tocTitle')}</h2>
          <p className="sub">{text('tocNote')}</p>
        </div>
        <div className="toc" key={String(compact)}>
          <div className="toc-extra"><span>{text('preface')}</span><span>2</span></div>
          {book.parts.map((part, index) => (
            <details className="part" open={!compact || index === 0} key={part.n}>
              <summary onClick={event => { if (!compact) event.preventDefault() }}>
                <span className="part-no">PART {part.n}</span>
                <span className="part-name">{localize(language, part.name)}</span>
                <span className="part-en">{part.en}</span>
                <span className="part-count">{text('chapters').replace('{n}', String(part.chapters.length))}</span>
                <span className="shrink-0 text-sm text-ink-3" aria-label={pageLabel(part.page)}>{part.page}</span>
                <Plus className="plus size-4 shrink-0" aria-hidden />
              </summary>
              <ol>
                {part.chapters.map(chapter => (
                  <li className="ch" key={chapter.no}>
                    <span className="ch-no">{chapter.no}</span>
                    <span className="ch-title"><span lang="en">{chapter.title}</span>{'rec' in chapter && <span className="rec">{text('rec')}</span>}</span>
                    <span className="ch-page" aria-label={pageLabel(chapter.page)}>{chapter.page}</span>
                    <span className="ch-sub">{localize(language, chapter.sub)}</span>
                  </li>
                ))}
              </ol>
            </details>
          ))}
          <div className="toc-extra"><span>{text('closing')}</span><span>87</span></div>
        </div>
      </section>
      <section className="section" id="pages" aria-labelledby="pages-title">
        <div className="wrap section-head row">
          <h2 className="h2" id="pages-title">{text('pagesTitle')}</h2>
          <div className="pager">
            <button className="round" type="button" disabled={!scrolled.before} aria-label={text('prev')} onClick={() => showPages(-1)}><ChevronLeft aria-hidden /></button>
            <button className="round" type="button" disabled={!scrolled.after} aria-label={text('next')} onClick={() => showPages(1)}><ChevronRight aria-hidden /></button>
          </div>
        </div>
        <div ref={strip} className="strip" onScroll={syncStrip}>
          {gallery.map((item, index) => (
            <button className="pg" key={item.page} type="button" onClick={event => open(index + 1, event.currentTarget)}>
              <div className="pg-img"><img src={pageImage(item.page)} alt="" width={909} height={1287} loading="lazy" /></div>
              <div className="pg-meta">{pageLabel(item.page)} · {item.ch ? text('chN').replace('{n}', item.ch) : 'Foliarc'}</div>
              <div className="pg-cap">{localize(language, item.cap)}</div>
            </button>
          ))}
        </div>
      </section>
      <section className="wrap section" id="foliarc" aria-labelledby="foliarc-title">
        <div className="foliarc-card">
          <div className="fc-copy">
            <img src="/foliarc-icon.png" alt="" width={56} height={56} className="fc-icon" loading="lazy" />
            <h2 className="h2 fc-title" id="foliarc-title">{text('fcTitle')}</h2>
            <p className="lead">{localize(language, productDefinition)}</p>
            <a className="text-link" href={pagePath('what-is-foliarc', language)}>{text('fcMore')}</a>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-2">
              <span>{text('curator')}</span>
              <a className="font-semibold text-brand-ink" href="https://x.com/mylxsw" target="_blank" rel="noopener noreferrer">{text('followX')}</a>
            </div>
          </div>
          <div className="fc-join">
            <div className="price"><span className="price-big"><sup>$</sup>9.99</span><s>$19.99</s></div>
            <p className="price-sub">{text('priceSub')}</p>
            <WaitlistForm className="mt-6" key={claimedEmail} receiptEmail={claimedEmail} />
          </div>
        </div>
        <p className="disclaimer">{localize(language, [
          '由 mylxsw 独立整理，非 Anthropic 官方出版。截图取自手册原页。',
          'Compiled independently by mylxsw. This is not an official Anthropic publication. Screenshots come from the handbook.',
          '由 mylxsw 獨立編整，非 Anthropic 官方出版。截圖取自手冊原頁。',
        ])}{' '}<a className="underline" href="https://www.anthropic.com/engineering">Anthropic Engineering</a></p>
      </section>
      <dialog ref={lightbox} className="lightbox" aria-labelledby="lightbox-caption"
        onClose={() => { setActive(null); opener.current?.focus() }}
        onClick={event => { if (event.target === event.currentTarget) lightbox.current?.close() }}
        onKeyDown={event => {
          if (event.key === 'ArrowLeft') step(-1)
          if (event.key === 'ArrowRight') step(1)
        }}>
        <div className="lb-top">
          <span id="lightbox-caption" aria-live="polite">{caption}</span>
          <button type="button" className="round ghost" aria-label={text('close')} onClick={() => lightbox.current?.close()}><X aria-hidden /></button>
        </div>
        <div className="lb-stage"
          onTouchStart={event => { swipe.current = event.touches[0]?.clientX ?? null }}
          onTouchEnd={event => {
            const start = swipe.current
            swipe.current = null
            if (start === null) return
            const delta = (event.changedTouches[0]?.clientX ?? start) - start
            if (Math.abs(delta) > 48) step(delta > 0 ? -1 : 1)
          }}>
          <button type="button" className="round lb-nav" aria-label={text('prev')} onClick={() => step(-1)}><ChevronLeft aria-hidden /></button>
          {active !== null && <img src={pageImage(current?.page ?? 1)} alt={caption} />}
          <button type="button" className="round lb-nav" aria-label={text('next')} onClick={() => step(1)}><ChevronRight aria-hidden /></button>
        </div>
        <div className="lb-foot">
          <span>{pageLabel(current?.page ?? 1)} / {book.pages}</span>
          <a href={available ? "#claim" : "#contents"} className="btn-primary lb-cta" onClick={() => {
            lightbox.current?.close()
            if (available) requestAnimationFrame(() => document.getElementById('handbook-email')?.focus())
          }}>{text(available ? 'lbCta' : 'tocTitle')}</a>
        </div>
      </dialog>
    </main>
  )
}
