import { usePreferences } from '../../lib/preferences'
import type { ReactNode } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Crosshair,
  Ellipsis,
  GitBranch,
  GraphStar,
  Highlighter,
  Languages,
  Layers2,
  MessageSquareQuote,
  Minimize2,
  Minus,
  PencilLine,
  Plus,
} from 'lucide-react'
import { AssistantMark, I } from './kit'

/** CupertinoIcons.cursor_rays — the reader's "select" tool glyph. */
export function CursorRays({ s = 20 }: { s?: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" aria-hidden>
      <path d="M9.5 9.5l9 3.6-3.8 1.4-1.4 3.8z" fill="currentColor" strokeLinejoin="round" />
      <path d="M8 2.8v2.6M2.8 8h2.6M4.3 4.3l1.8 1.8M11.7 4.3 9.9 6.1M4.3 11.7l1.8-1.8" />
    </svg>
  )
}

/** Reader pane toolbar: page sidebar (layers2) … more (ellipsis). */
export function ReaderToolbar({ children }: { children?: ReactNode }) {
  return (
    <div className="k-ptool">
      <span className="k-cb">
        <I icon={Layers2} s={15} />
      </span>
      {children}
      <span className="k-cb ml-auto">
        <I icon={Ellipsis} s={15} />
      </span>
    </div>
  )
}

export function PageNav({ page, total, pct }: { page: number; total: number; pct: number }) {
  return (
    <div className="k-pagenav">
      <span className="badge">
        {page} / {total}
      </span>
      <div className="slider">
        <I icon={ChevronLeft} s={16} />
        <span className="track">
          <i style={{ width: `${pct}%` }} />
          <b style={{ left: `calc(${pct}% - 3px)` }} />
        </span>
        <I icon={ChevronRight} s={16} />
      </div>
    </div>
  )
}

export function ToolOrb() {
  return (
    <span className="k-orb">
      <CursorRays s={20} />
    </span>
  )
}

/** Glass selection toolbar (selection_toolbar.dart), full-width variant. */
export function SelectionToolbar({
  hot,
  color = 'var(--a-yellow)',
  className = '',
  style,
  children,
}: {
  hot?: 'map' | 'ai'
  color?: string
  className?: string
  style?: React.CSSProperties
  children?: ReactNode
}) {
  const { t } = usePreferences()
  return (
    <span className={`k-selbar ${className}`} style={style}>
      <span className="b" title={t('颜色')}>
        <span className="sw" style={{ background: color }} />
      </span>
      <span className="b" title={t('高亮')}>
        <I icon={Highlighter} s={16} />
      </span>
      <span className="b" title={t('下划线')}>
        <I icon={PencilLine} s={16} />
      </span>
      <span className="d" />
      <span className="b" title={t('拷贝')}>
        <I icon={Copy} s={16} />
      </span>
      <span className="b" title={t('批注')}>
        <I icon={MessageSquareQuote} s={16} />
      </span>
      <span className={`b ${hot === 'map' ? 'hot' : ''}`} title={t('加入脑图')}>
        <I icon={GraphStar} s={16} />
      </span>
      <span className="b" title={t('翻译')}>
        <I icon={Languages} s={16} />
      </span>
      <span className="d" />
      <span className={`b ${hot === 'ai' ? 'hot' : ''}`} title={t('问助手')}>
        <AssistantMark size={17} id={`sel-${hot ?? 'n'}`} />
      </span>
      {children}
    </span>
  )
}

/** Map pane top bar: 脑图 | 大纲 … crosshair, ellipsis. */
export function MapTopBar({ title }: { title?: ReactNode }) {
  const { t } = usePreferences()
  return (
    <div className="k-ptool" style={{ paddingLeft: 16 }}>
      {title}
      <span className="k-seg">
        <span className="on">{t('脑图')}</span>
        <span>{t('大纲')}</span>
      </span>
      <span className="k-ib ml-auto">
        <I icon={Crosshair} s={15} />
      </span>
      <span className="k-ib">
        <I icon={Ellipsis} s={15} />
      </span>
    </div>
  )
}

export function ZoomControl({ pct = 100 }: { pct?: number }) {
  return (
    <div className="k-zoom">
      <span className="z">
        <I icon={Minimize2} s={13} />
      </span>
      <span className="z">
        <I icon={Minus} s={13} />
      </span>
      <span className="pct">{pct}%</span>
      <span className="z">
        <I icon={Plus} s={13} />
      </span>
    </div>
  )
}

export function MapFoot({ target }: { target: string }) {
  return (
    <div className="k-mapfoot">
      <I icon={GitBranch} s={12} />
      {target}
    </div>
  )
}
