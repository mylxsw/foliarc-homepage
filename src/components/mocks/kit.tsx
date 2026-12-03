import { usePreferences } from '../../lib/preferences'
/**
 * Shared pieces of the Foliarc desktop UI, rebuilt from the Flutter widgets.
 * Icons are the real Lucide glyphs behind MMIcons (mm_icons.dart).
 */
import type { CSSProperties, ReactNode } from 'react'
import {
  BookA,
  Columns2,
  FileText,
  GraphStar,
  House,
  NotebookText,
  PanelLeftClose,
  Redo2,
  Search,
  Settings,
  Undo2,
  X,
  type LucideIcon,
} from 'lucide-react'

/** Lucide icon at the app's stroke weight. */
export function I({ icon: Icon, s = 15, className, style }: { icon: LucideIcon; s?: number; className?: string; style?: CSSProperties }) {
  return <Icon size={s} strokeWidth={1.85} className={className} style={style} aria-hidden />
}

/**
 * MMAssistantIcon, iris palette (default): a gradient circle with two capsule
 * eyes tilted 8° — design/icons/assistant/iris.svg, cropped to the circle.
 */
export function AssistantMark({ size = 18, id = 'am' }: { size?: number; id?: string }) {
  const gid = `iris-${id}`
  return (
    <svg className="k-amark" width={size} height={size} viewBox="36 36 184 184" aria-hidden>
      <defs>
        <linearGradient id={gid} x1="48" y1="40" x2="214" y2="206" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6254DB" />
          <stop offset="1" stopColor="#3278C8" />
        </linearGradient>
      </defs>
      <circle cx="128" cy="128" r="92" fill={`url(#${gid})`} />
      <rect x="90" y="98" width="20" height="52" rx="10" fill="#fff" transform="rotate(8 100 124)" />
      <rect x="146" y="98" width="20" height="52" rx="10" fill="#fff" transform="rotate(8 156 124)" />
    </svg>
  )
}

export function Lights() {
  return (
    <div className="k-lights">
      <i />
      <i />
      <i />
    </div>
  )
}

export function Window({ children, className = '', openBottom }: { children: ReactNode; className?: string; openBottom?: boolean }) {
  return (
    <div className="k h-full w-full">
      <div className={`k-win ${openBottom ? 'open-bottom' : ''} ${className}`}>{children}</div>
    </div>
  )
}

/** Study-set workspace sidebar (workspace_sidebar.dart). Review entries removed. */
export function SetSidebar({
  title,
  color,
  docs,
  maps,
  notes,
  vocab = 18,
  tags,
}: {
  title: string
  color: string
  docs: { label: string; on?: boolean; trail?: ReactNode }[]
  maps: { label: string; on?: boolean; dot?: boolean }[]
  notes?: string[]
  vocab?: number
  tags?: [string, number][]
}) {
  const { t } = usePreferences()
  return (
    <aside className="k-side">
      <div className="k-side-top">
        <Lights />
        <span className="k-ib">
          <I icon={House} s={16} />
        </span>
        <span className="k-ib">
          <I icon={PanelLeftClose} s={16} />
        </span>
      </div>
      <div className="k-identity">
        <span className="k-cover" style={{ background: color }} />
        <span className="leading-5">{title}</span>
      </div>
      <div className="k-search">
        <I icon={Search} s={13} />
        {t('搜索')}
      </div>
      <div className="k-sec">{t('文档')}</div>
      {docs.map((d) => (
        <div key={d.label} className={`k-row ${d.on ? 'on' : ''}`}>
          <I icon={FileText} />
          <span className="t">{d.label}</span>
          {d.trail}
        </div>
      ))}
      <div className="k-sec">{t('脑图')}</div>
      {maps.map((m) => (
        <div key={m.label} className={`k-row ${m.on ? 'on' : ''}`}>
          <I icon={GraphStar} />
          <span className="t">{m.label}</span>
          {m.dot && <span className="dot" style={{ width: 6, height: 6 }} />}
        </div>
      ))}
      {notes && notes.length > 0 && <NotesSection notes={notes} />}
      <div className="k-sec">{t('学习')}</div>
      <div className="k-row">
        <BookAIcon />
        <span className="t">{t('生词本')}</span>
        <span className="cnt">{vocab}</span>
      </div>
      {tags && (
        <>
          <div className="k-sec">{t('标签')}</div>
          <div className="k-tags">
            {tags.map(([t, n]) => (
              <span key={t} className="k-tag">
                {t}
                <b>{n}</b>
              </span>
            ))}
          </div>
        </>
      )}
      <div className="k-side-foot">
        <span className="k-ib">
          <I icon={Settings} s={16} />
        </span>
      </div>
    </aside>
  )
}

function BookAIcon() {
  return <I icon={BookA} />
}
function NotesSection({ notes }: { notes: string[] }) {
  const { t } = usePreferences()
  return (
    <>
      <div className="k-sec">{t('笔记')}</div>
      {notes.map((n) => (
        <div key={n} className="k-row">
          <I icon={NotebookText} />
          <span className="t">{n}</span>
        </div>
      ))}
    </>
  )
}

export type Layout = 'reader' | 'split' | 'map'

/** Workspace tab bar (workspace_desktop_shell.dart): tabs + undo/redo + layout + assistant. */
export function TabBar({
  tabs,
  layout = 'split',
  assistantOpen,
  leading,
}: {
  tabs: { label: string; icon: LucideIcon; on?: boolean }[]
  layout?: Layout
  assistantOpen?: boolean
  leading?: ReactNode
}) {
  return (
    <div className="k-tabbar">
      {leading}
      <div className="k-tabs">
        {tabs.map((t) => (
          <div key={t.label} className={`k-tab ${t.on ? 'on' : ''}`}>
            <I icon={t.icon} s={14} className="ti" />
            <span className="overflow-hidden text-ellipsis">{t.label}</span>
            <span className="x">
              <I icon={X} s={11} />
            </span>
          </div>
        ))}
      </div>
      <div className="k-trail">
        <span className="k-ib">
          <I icon={Undo2} s={16} />
        </span>
        <span className="k-ib">
          <I icon={Redo2} s={16} />
        </span>
        <span className="k-vdiv" />
        <div className="k-layout">
          <span className={`k-ib ${layout === 'reader' ? 'on' : ''}`}>
            <I icon={FileText} s={16} />
          </span>
          <span className={`k-ib ${layout === 'split' ? 'on' : ''}`}>
            <I icon={Columns2} s={16} />
          </span>
          <span className={`k-ib ${layout === 'map' ? 'on' : ''}`}>
            <I icon={GraphStar} s={16} />
          </span>
        </div>
        {!assistantOpen && (
          <>
            <span className="k-vdiv" />
            <span className="k-ib">
              <AssistantMark size={18} id="tabbar" />
            </span>
          </>
        )}
      </div>
    </div>
  )
}

/** Curved connector, as drawn by the mind map canvas (cubic, 1.5px, round caps). */
export function link(x1: number, y1: number, x2: number, y2: number) {
  const mx = (x1 + x2) / 2
  return y1 === y2 ? `M${x1} ${y1} L${x2} ${y2}` : `M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`
}
