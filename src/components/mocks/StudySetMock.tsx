import type { Message } from '../../lib/messages'
import { usePreferences } from '../../lib/preferences'
import {
  Archive,
  BookA,
  Check,
  CircleMinus,
  Ellipsis,
  Files,
  Folder,
  FolderInput,
  Highlighter,
  House,
  Inbox,
  LayoutGrid,
  Merge,
  PanelLeftClose,
  Plus,
  Search,
  Settings,
  Star,
  Trash,
  WandSparkles,
  X,
} from 'lucide-react'
import { I, Lights, Window } from './kit'

type Article = { title: Message; host: string; tile: string; bg: string; min: number; unread?: boolean; status?: 'hl' | 'prog' | 'done'; hl?: number; prog?: number; sel?: boolean }

export const ARTICLES: Article[] = [
  { title: '为什么 Agent 需要长期记忆', host: 'mp.weixin.qq.com', tile: 'W', bg: '#34C759', min: 12, unread: true, sel: true },
  { title: 'The Bitter Lesson, Revisited', host: 'substack.com', tile: 'S', bg: '#FF9500', min: 9, status: 'prog', prog: 42 },
  { title: 'Designing Data Pipelines for RAG', host: 'medium.com', tile: 'M', bg: '#1D1D1F', min: 11, status: 'hl', hl: 7, sel: true },
  { title: '向量数据库选型：PGVector 还是专用引擎', host: 'zhuanlan.zhihu.com', tile: 'Z', bg: '#007AFF', min: 15, unread: true },
  { title: 'Context Engineering for Agents', host: 'news.ycombinator.com', tile: 'Y', bg: '#FF2D55', min: 7, status: 'hl', hl: 5, sel: true },
  { title: '关于写作的 12 条建议', host: 'mp.weixin.qq.com', tile: 'W', bg: '#34C759', min: 6, status: 'done' },
]

export function InboxRow({ a, compact }: { a: Article; compact?: boolean }) {
  const { t } = usePreferences()
  return (
    <div className={`k-irow ${a.sel ? 'on' : ''}`} style={compact ? { minHeight: 52, padding: '8px 12px 8px 2px' } : undefined}>
      <span className="ud">{a.unread && <i />}</span>
      <span className="k-tile" style={{ background: a.bg }}>
        {a.tile}
      </span>
      <span className="tt">
        <b className={a.unread ? '' : 'read'}>{t(a.title)}</b>
        <span>
          {a.host} · {a.min}{t('分钟')}
        </span>
      </span>
      <span className="st">
        {a.status === 'hl' && (
          <>
            <I icon={Highlighter} s={14} />
            {a.hl}
          </>
        )}
        {a.status === 'prog' && (
          <span className="k-prog">
            <i style={{ width: `${a.prog}%` }} />
          </span>
        )}
        {a.status === 'done' && <I icon={Check} s={16} style={{ color: 'var(--k-positive)' }} />}
      </span>
    </div>
  )
}

/** Feature 4: Create a reading topic from three articles in the inbox. */
export function StudySetMock() {
  const { t } = usePreferences()
  const picked = ARTICLES.filter((a) => a.sel)
  return (
    <Window openBottom>
      <aside className="k-side" style={{ width: 220 }}>
        <div className="k-side-top">
          <Lights />
          <span className="k-ib">
            <I icon={PanelLeftClose} s={16} />
          </span>
        </div>
        <div className="k-identity" style={{ gap: 12 }}>
          <img src="/foliarc-icon.png" alt="" width={32} height={32} style={{ width: 32, height: 32 }} />
          Foliarc
        </div>
        {(
          [
            [House, t('主页')],
            [Inbox, t('收件箱'), 6, true],
            [Files, t('资料库'), 48],
            [LayoutGrid, t('全部专题'), 5],
            [Star, t('已收藏'), 2],
            [BookA, t('生词本'), 18],
          ] as const
        ).map(([icon, label, n, on]) => (
          <div key={label} className={`k-row ${on ? 'on' : ''}`}>
            <I icon={icon} />
            <span className="t">{label}</span>
            {n != null && <span className="cnt">{n}</span>}
          </div>
        ))}
        <div className="k-sec">
          {t('文件夹')}
          <I icon={Ellipsis} s={13} />
        </div>
        {(
          [
            [t('计算机'), 3],
            [t('心理与方法'), 2],
            [t('未分类'), 1],
          ] as const
        ).map(([label, n]) => (
          <div key={label} className="k-row">
            <I icon={Folder} />
            <span className="t">{label}</span>
            <span className="cnt">{n}</span>
          </div>
        ))}
        <div className="k-side-foot">
          <span className="k-ib">
            <I icon={Settings} s={16} />
          </span>
        </div>
      </aside>
      <div className="k-main">
        <div className="k-content" style={{ marginTop: 8, borderTopLeftRadius: 12 }}>
          <div className="relative flex min-w-0 flex-1 flex-col">
            <div className="flex h-[52px] flex-none items-center gap-3 px-5">
              <span className="text-[15px] font-bold">{t('收件箱')}</span>
              <span className="k-seg">
                <span className="on">{t('全部')}</span>
                <span>{t('未读')}</span>
                <span>{t('在读')}</span>
                <span>{t('读完')}</span>
                <span>{t('归档')}</span>
              </span>
              <span className="k-search ml-auto" style={{ width: 160, margin: 0 }}>
                <I icon={Search} s={13} />
                {t('搜索')}
              </span>
              <span className="k-ib" title={t('添加网页（⇧⌘O）')}>
                <I icon={Plus} s={16} />
              </span>
            </div>
            <div className="px-3">
              {ARTICLES.map((a) => (
                <InboxRow key={t(a.title)} a={a} />
              ))}
            </div>
            <div className="mt-auto pb-3 text-center text-[11px]" style={{ color: 'var(--k-label-2)' }}>
              {t('↑↓ 选择 · ⏎ 阅读 · E 归档 · M 归入 · X 多选')}
            </div>
            {/* multi-select bar (inbox_selection.dart) */}
            <div className="k-glassbar" style={{ left: '50%', bottom: 44, transform: 'translateX(-50%)' }}>
              <b className="mr-1.5 text-[13px]">{picked.length}{t('篇')}</b>
              <span className="k-btn primary">
                <I icon={Merge} s={15} />
                {t('创建阅读专题')}
              </span>
              <span className="k-btn">
                <I icon={FolderInput} s={15} />
                {t('移动')}
              </span>
              <span className="k-btn">
                <I icon={Archive} s={15} />
                {t('归档')}
              </span>
              <span className="k-ib">
                <I icon={Trash} s={15} />
              </span>
              <span className="k-ib">
                <I icon={X} s={15} />
              </span>
            </div>
            <div className="k-scrim" />
            <MergeSheet picked={picked} />
          </div>
        </div>
      </div>
    </Window>
  )
}

function MergeSheet({ picked }: { picked: Article[] }) {
  const { t } = usePreferences()
  return (
    <div className="k-sheet" style={{ width: 460, left: '50%', top: 64, transform: 'translateX(-50%)' }}>
      <div className="k-sheet-title">
        <span className="tile">
          <I icon={Merge} s={16} />
        </span>
        {t('创建阅读专题')}
      </div>
      <div className="mt-5 mb-1.5 text-[11px] font-semibold" style={{ color: 'var(--k-label-2)' }}>
        {t('专题名称（选填）')}
      </div>
      <div className="k-field">{t('Agent 记忆与检索')}</div>
      <div className="mt-3 rounded-[12px] p-1" style={{ background: 'var(--k-qfill)' }}>
        {picked.map((a) => (
          <div key={t(a.title)} className="flex h-10 items-center gap-2.5 px-2.5">
            <span className="k-tile" style={{ background: a.bg, marginRight: 0 }}>
              {a.tile}
            </span>
            <span className="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap">{t(a.title)}</span>
            <span className="k-ib" style={{ width: 24, height: 24 }} title={t('移除')}>
              <I icon={CircleMinus} s={15} />
            </span>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-2.5">
        <I icon={WandSparkles} s={16} style={{ color: 'var(--k-accent)' }} />
        <span className="font-medium">{t('生成脑图')}</span>
        <span className="k-switch on ml-auto" />
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <span className="k-btn">{t('取消')}</span>
        <span className="k-btn primary">{t('创建')}</span>
      </div>
    </div>
  )
}
