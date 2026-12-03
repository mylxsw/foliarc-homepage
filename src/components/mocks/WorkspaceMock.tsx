import { usePreferences } from '../../lib/preferences'
import { ArrowUpRight, BookA, FileText, NotebookText } from 'lucide-react'
import { I, link, SetSidebar, TabBar, Window } from './kit'
import { MapFoot, MapTopBar, PageNav, ReaderToolbar, SelectionToolbar, ToolOrb, ZoomControl } from './ReaderBits'

/**
 * Hero: the study-set workspace in split layout (reader | map).
 * step 0 idle → 1 select text → 2 selection toolbar, "加入脑图" → 3 card lands
 * in the map → 4 "定位原文" jumps back to the highlighted sentence.
 */
export function WorkspaceMock({ step }: { step: number }) {
  const { t } = usePreferences()
  const selected = step === 1 || step === 2
  const marked = step >= 3
  return (
    <Window>
      <SetSidebar
        title={t('认知科学入门')}
        color="var(--k-workspace-accent, #C9653C)"
        docs={[
          { label: t('注意力与深度工作'), on: true, trail: <span className="cnt">38%</span> },
          { label: t('深度阅读'), trail: <span className="cnt">12%</span> },
          { label: t('为什么多任务是个神话') },
        ]}
        maps={[{ label: t('注意力 · 概念整理'), dot: true }, { label: t('阅读 · 结构梳理') }]}
        notes={[t('关于专注的思考')]}
        tags={[
          [t('注意力'), 12],
          [t('方法'), 7],
          [t('写作素材'), 4],
        ]}
      />
      <div className="k-main">
        <TabBar
          layout="split"
          tabs={[
            { label: t('文档与脑图'), icon: FileText, on: true },
            { label: t('关于专注的思考'), icon: NotebookText },
            { label: t('生词本'), icon: BookA },
          ]}
        />
        <div className="k-content">
          {/* reader */}
          <div className="k-pane" style={{ width: 500 }}>
            <ReaderToolbar />
            <div className="k-reader">
              <div className="k-flow" style={{ padding: '22px 44px 0 44px' }}>
                <h3>{t('注意力与深度工作')}</h3>
                <h4>{t('02 减少任务切换')}</h4>
                <p>
                  {t('在信息过载的时代，注意力已经成为一种稀缺的认知资源。研究表明，即使是很短暂的切换，也会在大脑中留下')}
                  <span className="k-hl g">{t('注意残留')}</span>{t('，从而降低后续任务的专注水平。')}
                </p>
                <p>
                  <span className="relative">
                    <span
                      className={`k-hl hero-tgt ${selected ? 'k-sel' : ''} ${marked ? 'y' : ''} ${step === 4 ? 'flash' : ''}`}
                    >
                      {t('减少任务切换，是保持专注的一种有效方式。')}
                    </span>
                    <SelectionToolbar
                      hot="map"
                      className={`hero-selbar ${step === 2 ? 'is-on' : ''}`}
                      style={{ left: -6, bottom: 'calc(100% + 10px)' }}
                    >
                      <span className="k-tip" style={{ left: 176, top: 40 }}>
                        {t('加入脑图')}
                      </span>
                    </SelectionToolbar>
                  </span>
                  {t('当我们从一个任务切换到另一个任务时，大脑需要时间重新建立上下文，这个过程会消耗认知资源。')}
                </p>
                <p>
                  {t('因此，在进行需要深度思考的任务时，尽量减少不必要的干扰，')}<span className="k-ul">{t('创造一个相对连续的时间段')}</span>
                  {t('，是提升注意力和工作质量的关键。')}
                </p>
                <h4 style={{ marginTop: 18 }}>{t('03 阅读中的实践')}</h4>
                <p>{t('读完一节后，先合上书，用自己的话复述三个关键点，再回到原文核对。')}</p>
              </div>
              <PageNav page={23} total={186} pct={12} />
              <ToolOrb />
            </div>
          </div>
          <div className="k-split" />
          {/* map */}
          <div className="k-pane flex-1">
            <MapTopBar />
            <div className="k-map">
              <HeroMap step={step} />
              <MapFoot target={t('减少任务切换')} />
              <ZoomControl pct={100} />
            </div>
          </div>
        </div>
      </div>
    </Window>
  )
}

function HeroMap({ step }: { step: number }) {
  const { t } = usePreferences()
  const added = step >= 3
  // root right edge 116, y 300; branches at x 150.
  const rootY = 300
  const b = [
    { y: 96, label: t('选择性注意'), w: 98, c: 'c-b' },
    { y: 300, label: t('减少任务切换'), w: 110, c: 'c-y' },
    { y: 520, label: t('阅读中的实践'), w: 110, c: 'c-g' },
  ]
  const leafX = 288
  const leaves1 = [56, 96, 136]
  const leaves3 = [484, 520, 556]
  return (
    <>
      <svg className="links" width="460" height="620">
        {b.map((t) => (
          <path key={t.label} d={link(116, rootY, 150, t.y)} />
        ))}
        {leaves1.map((y) => (
          <path key={y} d={link(150 + 98, 96, leafX, y)} />
        ))}
        <path d={link(260, 300, leafX, 196)} />
        <path
          d={link(260, 300, leafX, 306)}
          className="hero-newlink"
          style={{ strokeDashoffset: added ? 0 : 120, stroke: 'var(--k-source-stroke, #E3B400)', strokeWidth: 1.8 }}
        />
        <path d={link(260, 300, leafX, 420)} />
        {leaves3.map((y) => (
          <path key={y} d={link(260, 520, leafX, y)} />
        ))}
      </svg>
      <div className="k-node root" style={{ left: 16, top: rootY - 21, width: 100, fontSize: 13 }}>
        {t('注意力管理')}
      </div>
      {b.map((t) => (
        <div key={t.label} className={`k-node topic ${t.c}`} style={{ left: 150, top: t.y - 16, width: t.w }}>
          {t.label}
        </div>
      ))}
      {[t('过滤无关信息'), t('聚焦重要目标'), t('抑制干扰刺激')].map((l, i) => (
        <div key={l} className="k-node topic c-b" style={{ left: leafX, top: leaves1[i] - 14, height: 28, fontSize: 12 }}>
          {l}
        </div>
      ))}
      <div className="k-card" style={{ left: leafX, top: 176, width: 160 }}>
        <div className="ct">
          <i style={{ background: 'var(--a-green)' }} />
          {t('注意残留')}
        </div>
        <div className="cx tint-g" style={{ fontSize: 12, lineHeight: '18px' }}>
          {t('短暂的切换也会留下注意残留')}
        </div>
        <span className="go">
          <I icon={ArrowUpRight} s={13} />
        </span>
      </div>
      <div
        className={`k-card hero-newcard ${added ? 'is-on' : ''} ${step === 3 ? 'ring' : ''}`}
        style={{ left: leafX, top: 286, width: 160 }}
      >
        <div className="ct">
          <i style={{ background: 'var(--a-yellow)' }} />
          {t('保持专注')}
        </div>
        <div className="cx tint-y" style={{ fontSize: 12, lineHeight: '18px' }}>
          {t('减少任务切换，是保持专注的一种有效方式。')}
        </div>
        <span className={`go ${step === 4 ? 'on' : ''}`}>
          <I icon={ArrowUpRight} s={13} />
        </span>
        {step === 4 && (
          <span className="k-tip" style={{ right: -4, top: -30 }}>
            {t('定位原文')}
          </span>
        )}
      </div>
      <div className="k-node topic c-y" style={{ left: leafX, top: 406, height: 28, fontSize: 12 }}>
        {t('切换的认知成本')}
        <span className="k-pg">
          <I icon={FileText} s={10} />
          p.24
        </span>
      </div>
      {[t('主动阅读'), t('结构化笔记'), t('边读边提问')].map((l, i) => (
        <div key={l} className="k-node topic c-g" style={{ left: leafX, top: leaves3[i] - 14, height: 28, fontSize: 12 }}>
          {l}
        </div>
      ))}
    </>
  )
}
