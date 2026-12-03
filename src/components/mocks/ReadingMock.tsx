import { usePreferences } from '../../lib/preferences'
import { ArrowUpRight, BookA, FileText, PanelLeft } from 'lucide-react'
import { I, Lights, link, TabBar, Window } from './kit'
import { MapFoot, MapTopBar, PageNav, ReaderToolbar, ToolOrb, ZoomControl } from './ReaderBits'

/** Feature 1: split layout, a card's "定位原文" jumps back to its sentence. */
export function ReadingMock() {
  const { t } = usePreferences()
  return (
    <Window openBottom>
      <div className="k-main">
        <TabBar
          layout="split"
          leading={
            <div className="flex items-center gap-3 self-center pt-2 pr-3 pl-2">
              <Lights />
              <span className="k-ib" title={t('显示侧栏')}>
                <I icon={PanelLeft} s={16} />
              </span>
            </div>
          }
          tabs={[
            { label: t('深度阅读'), icon: FileText, on: true },
            { label: t('生词本'), icon: BookA },
          ]}
        />
        <div className="k-content" style={{ borderTopLeftRadius: 0 }}>
          <div className="k-pane" style={{ width: 540 }}>
            <ReaderToolbar />
            <div className="k-reader">
              <div className="k-flow" style={{ padding: '18px 52px 0' }}>
                <h3>{t('第三章 慢下来的阅读')}</h3>
                <p>
                  {t('真正的阅读不是信息的搬运，而是一场与作者的对话。')}
                  <span className="k-hl g">{t('读者需要在文字之间停顿，追问、比较、反驳')}</span>
                  {t('，才能把别人的思想变成自己的理解。')}
                </p>
                <p>
                  {t('快速浏览给人一种“我已经会了”的错觉；可一旦合上书，能复述出来的往往寥寥无几。')}
                  <span className="k-hl y src-flash">{t('把一句话用自己的话重说一遍，是检验理解最简单的办法。')}</span>
                </p>
                <p>
                  {t('这也是为什么，')}<span className="k-ul">{t('好的读者手边总有一支笔')}</span>{t('：划线、写下疑问，再回头看看作者是怎么回答的。')}
                </p>
              </div>
              <PageNav page={86} total={312} pct={28} />
              <ToolOrb />
            </div>
          </div>
          <div className="k-split" />
          <div className="k-pane flex-1">
            <MapTopBar />
            <div className="k-map">
              <svg className="links" width="520" height="460">
                <path d={link(118, 214, 150, 80)} />
                <path d={link(118, 214, 150, 214)} />
                <path d={link(118, 214, 150, 352)} />
                <path d={link(254, 80, 276, 80)} />
                <path d={link(254, 214, 276, 214)} style={{ stroke: 'var(--k-source-stroke, #E3B400)', strokeWidth: 1.8 }} />
                <path d={link(254, 352, 276, 352)} />
              </svg>
              <div className="k-node root" style={{ left: 16, top: 193, width: 102 }}>
                {t('深度阅读')}
              </div>
              <div className="k-node topic c-g" style={{ left: 150, top: 64, width: 104, paddingInline: 4, fontSize: 12 }}>
                {t('与作者对话')}
              </div>
              <div className="k-node topic c-y" style={{ left: 150, top: 198, width: 104, paddingInline: 4, fontSize: 12 }}>
                {t('检验理解')}
              </div>
              <div className="k-node topic c-b" style={{ left: 150, top: 336, width: 104, paddingInline: 4, fontSize: 12 }}>
                {t('手边一支笔')}
              </div>
              <div className="k-card" style={{ left: 276, top: 30, width: 220, height: 100 }}>
                <div className="ct">
                  <i style={{ background: 'var(--a-green)' }} />
                  {t('停顿与追问')}
                </div>
                <div className="cx tint-g">{t('读者需要在文字之间停顿，追问、比较、反驳')}</div>
                <span className="go">
                  <I icon={ArrowUpRight} s={13} />
                </span>
              </div>
              <div className="k-card ring" style={{ left: 276, top: 158, width: 220, height: 112 }}>
                <div className="ct">
                  <i style={{ background: 'var(--a-yellow)' }} />
                  {t('用自己的话重说')}
                </div>
                <div className="cx tint-y">{t('把一句话用自己的话重说一遍，是检验理解最简单的办法。')}</div>
                <span className="go on">
                  <I icon={ArrowUpRight} s={13} />
                </span>
                <span className="k-tip" style={{ right: -6, top: -30 }}>
                  {t('定位原文')}
                </span>
              </div>
              <div className="k-card" style={{ left: 276, top: 314, width: 220, height: 88 }}>
                <div className="ct">
                  <i style={{ background: 'var(--a-blue)' }} />
                  {t('划线与疑问')}
                </div>
                <div className="cx tint-b">{t('好的读者手边总有一支笔')}</div>
                <span className="go">
                  <I icon={ArrowUpRight} s={13} />
                </span>
              </div>
              <MapFoot target={t('检验理解')} />
              <ZoomControl />
            </div>
          </div>
        </div>
      </div>
    </Window>
  )
}
