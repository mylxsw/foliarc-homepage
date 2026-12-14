import type { Language } from '../../lib/routes'
import type { Message } from '../../lib/messages'
import { translate, usePreferences } from '../../lib/preferences'
import { ArrowUpRight, ChevronDown, Ellipsis, FileText, Network, PanelLeft, Scissors, Send, Sparkles, X } from 'lucide-react'
import { I, Lights, link, TabBar, Window } from './kit'
import { MapFoot, MapTopBar, ZoomControl } from './ReaderBits'

export type OrgState = 'before' | 'after'

type Card = { id: string; text: Message; tint: string; dot: string; cleaned?: Message }

const C: Record<string, Card> = {
  alert: { id: 'alert', text: '读到一半，手机亮了', tint: 'tint-b', dot: 'var(--a-blue)' },
  reply: { id: 'reply', text: '回完消息，忘了读到哪儿', tint: 'tint-b', dot: 'var(--a-blue)' },
  interruption: { id: 'interruption', text: '提醒会打断阅读', tint: 'tint-o', dot: 'var(--a-orange)' },
  pending: { id: 'pending', text: '没回的消息还挂在心上', tint: 'tint-o', dot: 'var(--a-orange)' },
  // free cards
  mute: { id: 'mute', text: '先把手机调成静音', tint: 'tint-g', dot: 'var(--a-green)' },
  jot: { id: 'jot', text: '记下待办，留到稍后处理', tint: 'tint-g', dot: 'var(--a-green)' },
  schedule: { id: 'schedule', text: '约好集中回消息的时间', tint: 'tint-y', dot: 'var(--a-yellow)' },
  highlight: { id: 'highlight', text: '找到最后一条划线', tint: 'tint-v', dot: 'var(--a-purple)' },
  retell: { id: 'retell', text: '用自己的话重说上一段', tint: 'tint-v', dot: 'var(--a-purple)' },
  question: { id: 'question', text: '。带着问题读下一段', cleaned: '带着问题读下一段', tint: 'tint-p', dot: 'var(--a-pink)' },
  residue: { id: 'residue', text: '切换任务后的注意残留', tint: 'tint-y', dot: 'var(--a-yellow)' },
}

const CARD_H = 54
const CARD_W = 236

/** Positions on an 80% zoomed canvas (design px are pre-zoom). */
const BEFORE: Record<string, [number, number]> = {
  alert: [430, 94],
  reply: [430, 162],
  interruption: [430, 454],
  pending: [430, 522],
  mute: [860, 120],
  jot: [1130, 120],
  schedule: [860, 200],
  highlight: [1130, 200],
  retell: [860, 280],
  question: [1130, 280],
  residue: [860, 360],
}

const AFTER_GROUPS: { topic: Message; isNew?: boolean; tint: string; cards: string[] }[] = [
  { topic: '一次打断', tint: 'c-b', cards: ['alert', 'reply'] },
  { topic: '分心的原因', tint: 'c-o', cards: ['interruption', 'pending', 'residue'] },
  { topic: '减少打扰', isNew: true, tint: 'c-g', cards: ['mute', 'jot', 'schedule'] },
  { topic: '接着读', isNew: true, tint: 'c-p', cards: ['highlight', 'retell', 'question'] },
]

export function sampleOutline(language: Language) {
  const lines = ['# ' + translate(language, '被打断后，怎么接着读'), '']
  for (const { topic, cards } of AFTER_GROUPS) {
    lines.push('- **' + translate(language, topic) + '**')
    for (const id of cards) {
      const card = C[id]
      lines.push('  - ' + translate(language, card.cleaned ?? card.text))
    }
  }
  return lines.join('\n') + '\n'
}

function layoutAfter() {
  const pos: Record<string, [number, number]> = {}
  const topics: { label: Message; y: number; isNew?: boolean; tint: string }[] = []
  let y = 14
  for (const g of AFTER_GROUPS) {
    const start = y
    for (const id of g.cards) {
      pos[id] = [400, y]
      y += CARD_H + 9
    }
    const mid = (start + y - 9) / 2
    topics.push({ label: g.topic, y: mid, isNew: g.isNew, tint: g.tint })
    y += 14
  }
  return { pos, topics }
}

const AFTER = layoutAfter()

export function OrganizeMock({ state }: { state: OrgState }) {
  const { t } = usePreferences()
  const after = state === 'after'
  return (
    <Window openBottom>
      <div className="k-main">
        <TabBar
          layout="map"
          leading={
            <div className="flex items-center gap-3 self-center pt-2 pr-3 pl-2">
              <Lights />
              <span className="k-ib">
                <I icon={PanelLeft} s={16} />
              </span>
            </div>
          }
          tabs={[{ label: t('文档与脑图'), icon: FileText, on: true }]}
        />
        <div className="k-content" style={{ borderTopLeftRadius: 0 }}>
          <div className="k-pane flex-1">
            <MapTopBar />
            <div className="k-map">
              <div className="absolute top-0 left-0 origin-top-left" style={{ transform: 'scale(.7)', width: 1520, height: 800 }}>
                <MapCanvas after={after} />
              </div>
              {!after && (
                <span className="org-pill">
                  <I icon={Network} s={13} />
                  {t('整理自由卡片 7')}
                </span>
              )}
              <MapFoot target={after ? t('整理后预览') : t('摘录为自由卡片')} />
              <ZoomControl pct={70} />
            </div>
          </div>
          <div className={`org-panel ${after ? 'is-on' : ''}`}>
            <ReviewPanel />
          </div>
        </div>
      </div>
    </Window>
  )
}

function MapCanvas({ after }: { after: boolean }) {
  const { t } = usePreferences()
  const pos = after ? AFTER.pos : BEFORE
  const rootY = after ? 384 : 330
  const beforeTopics: { label: Message; y: number; tint: string; isNew?: boolean }[] = [
    { label: '一次打断', y: 155, tint: 'c-b' },
    { label: '分心的原因', y: 515, tint: 'c-o' },
  ]
  const topics = after ? AFTER.topics : beforeTopics
  const parentOf: Record<string, string> = {}
  if (after) AFTER_GROUPS.forEach((g) => g.cards.forEach((c) => (parentOf[c] = g.topic)))
  else Object.assign(parentOf, { alert: '一次打断', reply: '一次打断', interruption: '分心的原因', pending: '分心的原因' })
  const topicY = Object.fromEntries(topics.map((t) => [t.label, t.y]))
  const TOPIC_X = 196
  const TOPIC_R = 316

  return (
    <>
      <svg className="links" width="1520" height="800">
        {topics.map((t) => (
          <path
            key={t.label}
            d={link(150, rootY, TOPIC_X, t.y)}
            className="org-fade"
            style={t.isNew ? { stroke: 'var(--k-accent)', strokeDasharray: '4 4' } : undefined}
          />
        ))}
        {Object.entries(parentOf).map(([id, p]) => (
          <path key={id} d={link(TOPIC_R, topicY[p], pos[id][0], pos[id][1] + CARD_H / 2)} className="org-fade" />
        ))}
      </svg>
      <div className="k-node root org-move" style={{ left: 30, top: rootY - 21, width: 120, fontSize: 13 }}>
        {t('找回专注')}
      </div>
      {topics.map((topic) => (
        <div
          key={topic.label}
          className={`k-node topic ${topic.tint} org-move ${topic.isNew ? 'org-new' : ''}`}
          style={{ left: TOPIC_X, top: topic.y - 16, width: TOPIC_R - TOPIC_X, paddingInline: 4 }}
        >
          {topic.isNew && <I icon={Sparkles} s={11} style={{ color: 'var(--k-accent)', marginRight: 5 }} />}
          {t(topic.label)}
        </div>
      ))}
      {Object.values(C).map((c) => {
        const [x, y] = pos[c.id]
        const moved = after && !['alert', 'reply', 'interruption', 'pending'].includes(c.id)
        const text = t(after ? c.cleaned ?? c.text : c.text)
        return (
          <div key={c.id} className="k-card org-move" style={{ left: x, top: y, width: CARD_W, height: CARD_H, padding: '10px 12px' }}>
            <div className={`cx ${c.tint}`} style={{ padding: '5px 8px', marginRight: 26 }}>
              {text}
            </div>
            <span className="go">
              <I icon={ArrowUpRight} s={13} />
            </span>
            {moved && <span className="org-dot" />}
          </div>
        )
      })}
    </>
  )
}

function ReviewPanel() {
  const { t } = usePreferences()
  const rows: { label: string; depth: number; kind: 'new' | 'topic' | 'card'; det?: string; on?: boolean; latest?: boolean }[] = [
    { label: t('减少打扰'), depth: 0, kind: 'new', det: t('新分类'), on: true },
    { label: t('先把手机调成静音'), depth: 1, kind: 'card' },
    { label: t('记下待办，留到稍后处理'), depth: 1, kind: 'card' },
    { label: t('约好集中回消息的时间'), depth: 1, kind: 'card' },
    { label: t('接着读'), depth: 0, kind: 'new', det: t('新分类') },
    { label: t('找到最后一条划线'), depth: 1, kind: 'card' },
    { label: t('用自己的话重说上一段'), depth: 1, kind: 'card' },
    { label: t('带着问题读下一段'), depth: 1, kind: 'card', latest: true },
    { label: t('分心的原因'), depth: 0, kind: 'topic' },
    { label: t('切换任务后的注意残留'), depth: 1, kind: 'card', det: t('从自由卡片移入') },
  ]
  return (
    <aside className="k-review h-full">
      <div className="flex items-center gap-2 px-3 pt-3 pb-2">
        <span className="k-seg" style={{ maxWidth: 184 }}>
          <span className="on">{t('整理后')}</span>
          <span>{t('原图')}</span>
        </span>
        <span className="k-ib ml-auto" style={{ width: 24, height: 24 }} title={t('放弃')}>
          <I icon={X} s={13} />
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5 px-3 pb-2.5">
        <span className="k-stat">{t('2 个新分类')}</span>
        <span className="k-stat">{t('7 张归位')}</span>
        <span className="k-stat">{t('修正 1 处标点')}</span>
      </div>
      <div style={{ height: 0.5, background: 'var(--k-sep)' }} />
      <div className="min-h-0 flex-1 overflow-hidden px-1.5">
        <div className="k-glabel">{t('新结构')}</div>
        {rows.map((r) => (
          <div
            key={r.label}
            className={`k-crow ${r.on ? 'on' : ''} ${r.latest ? 'new' : ''}`}
            style={{ paddingLeft: 12 + r.depth * 12, fontWeight: r.depth === 0 ? 600 : 400 }}
          >
            {r.kind === 'new' && <I icon={Sparkles} s={11} style={{ color: 'var(--k-accent)' }} />}
            {r.kind === 'topic' && <span className="sq" />}
            {r.kind === 'card' && <span className="dt" />}
            <span className="overflow-hidden text-ellipsis">{r.label}</span>
            {r.det && <span className="det">{r.det}</span>}
            {r.on && (
              <span className="k-ib" style={{ width: 22, height: 22, marginLeft: r.det ? 4 : 'auto' }}>
                <I icon={Ellipsis} s={13} />
              </span>
            )}
          </div>
        ))}
        <div className="mx-1.5 mt-2.5 rounded-[12px] p-2.5" style={{ background: 'var(--k-qfill)', boxShadow: 'inset 0 0 0 .5px var(--k-sep)' }}>
          <div className="flex items-center text-[11px] font-semibold" style={{ color: 'var(--k-label-2)' }}>
            {t('清理 · 应用前请看一眼')}
            <span className="ml-auto font-medium" style={{ color: 'var(--k-accent)' }}>
              {t('全部保留原样')}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-2 text-[12px]">
            <I icon={Scissors} s={12} style={{ color: 'var(--k-icon)' }} />
            {t('去掉开头的「。」')}
            <span className="ml-auto text-[11px] font-medium" style={{ color: 'var(--k-accent)' }}>
              {t('保留原文')}
            </span>
          </div>
        </div>
      </div>
      <div className="px-3 pt-2.5">
        <div className="flex h-[34px] items-center rounded-[8px] pr-1 pl-2.5 text-[12px]" style={{ boxShadow: 'inset 0 0 0 .5px var(--k-border)', color: 'var(--k-icon)' }}>
          {t('说说哪里要改，或选一条建议')}
          <span className="ml-auto flex items-center gap-1" style={{ color: 'var(--k-accent)' }}>
            <I icon={ChevronDown} s={12} />
            <span className="k-ib" style={{ width: 24, height: 24, color: 'var(--k-accent)' }}>
              <I icon={Send} s={13} />
            </span>
          </span>
        </div>
      </div>
      <div className="flex gap-2 p-3">
        <span className="k-btn flex-1">{t('放弃')}</span>
        <span className="k-btn primary flex-1">{t('应用')}</span>
      </div>
    </aside>
  )
}
