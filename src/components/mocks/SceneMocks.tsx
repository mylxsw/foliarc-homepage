import { usePreferences } from '../../lib/preferences'
import { ArrowUpRight, Network, Sparkles } from 'lucide-react'
import { I, link } from './kit'
import { ARTICLES, InboxRow } from './StudySetMock'

/** Scene 1: system share sheet → Foliarc inbox (inbox_view.dart rows). */
export function ShareSheetMock() {
  const { t } = usePreferences()
  const apps = [
    [t('信息'), 'linear-gradient(#5EE36F,#2DBE4A)'],
    [t('邮件'), 'linear-gradient(#5AB0FF,#1C7CF2)'],
    ['Foliarc', ''],
    [t('备忘录'), 'linear-gradient(#FFE27A,#F7C948)'],
  ]
  return (
    <div className="k h-full">
      <div className="absolute top-0 left-0 h-[102px] w-[320px] rounded-[14px] bg-[var(--k-raised)] px-4 py-3" style={{ boxShadow: 'var(--k-card-shadow)' }}>
        <div className="text-[11px] font-semibold" style={{ color: 'var(--k-label-2)' }}>
          {t('分享到')}
        </div>
        <div className="mt-2.5 flex justify-between px-2">
          {apps.map(([name, bg]) => (
            <div key={name} className="text-center text-[10.5px]" style={{ color: name === 'Foliarc' ? 'var(--k-label)' : 'var(--k-label-2)', fontWeight: name === 'Foliarc' ? 600 : 400 }}>
              {bg ? (
                <div className="mx-auto mb-[5px] size-11 rounded-[11px]" style={{ background: bg }} />
              ) : (
                <img src="/foliarc-icon.png" alt="" className="mx-auto -mt-1 mb-px size-[52px] rounded-[12px]" style={{ boxShadow: '0 0 0 2px var(--k-raised), 0 0 0 3.5px var(--k-accent)' }} />
              )}
              {name}
            </div>
          ))}
        </div>
      </div>
      <div className="absolute top-[114px] left-0 w-[320px] overflow-hidden rounded-[14px] bg-[var(--k-raised)] px-1" style={{ boxShadow: 'var(--k-card-shadow)' }}>
        <InboxRow a={{ ...ARTICLES[0], sel: false }} compact />
        <InboxRow a={{ ...ARTICLES[1], sel: false }} compact />
      </div>
    </div>
  )
}

/** Scene 2: excerpt card → "定位原文" back to the highlighted sentence. */
export function SourceJumpMock() {
  const { t } = usePreferences()
  return (
    <div className="k h-full">
      <div className="k-flow absolute top-0 left-0 h-[236px] w-[214px] rounded-t-[6px] bg-[var(--k-raised)] px-4 py-3.5" style={{ boxShadow: 'var(--k-card-shadow)' }}>
        <p style={{ fontSize: 12, lineHeight: '23px' }}>
          {t('每一次在将要遗忘时成功回想，')}<span className="k-hl y src-flash">{t('记忆的稳定性都会成倍增长')}</span>{t('。主动回想，比反复重读更有效。')}
        </p>
      </div>
      <div className="absolute bottom-[22px] left-[60px] text-[10px]" style={{ color: 'var(--k-label-2)' }}>
        86 / 312
      </div>
      <div className="k-card" style={{ left: 120, top: 112, width: 200, boxShadow: 'var(--k-pop-shadow)' }}>
        <div className="ct">
          <i style={{ background: 'var(--a-yellow)' }} />
          {t('回想的力量')}
        </div>
        <div className="cx tint-y" style={{ fontSize: 12, lineHeight: '18px' }}>
          {t('记忆的稳定性都会成倍增长')}
        </div>
        <span className="go on">
          <I icon={ArrowUpRight} s={13} />
        </span>
      </div>
    </div>
  )
}

/** Scene 3: free cards → "整理自由卡片" proposes new categories. */
export function OrganizeMiniMock() {
  const { t } = usePreferences()
  const cards = [
    [t('间隔效应'), 'tint-y', 56],
    [t('提取练习'), 'tint-g', 96],
    [t('熟悉感错觉'), 'tint-b', 150],
    [t('样本量偏小'), 'tint-p', 190],
  ] as const
  return (
    <div className="k h-full">
      <div className="absolute top-0 left-0 h-[236px] w-[320px] overflow-hidden rounded-t-[14px] bg-[var(--k-raised)]" style={{ boxShadow: 'var(--k-card-shadow)' }}>
        <div className="flex h-[38px] items-center px-3" style={{ borderBottom: '.5px solid var(--k-sep)' }}>
          <span className="k-seg" style={{ height: 24, fontSize: 11 }}>
            <span className="on">{t('脑图')}</span>
            <span>{t('大纲')}</span>
          </span>
          <span className="org-pill" style={{ position: 'static', transform: 'none', marginLeft: 'auto', height: 24 }}>
            <I icon={Network} s={12} />
            {t('整理自由卡片 4')}
          </span>
        </div>
        <svg className="absolute top-[38px] left-0 overflow-visible" width="320" height="200">
          <g fill="none" strokeWidth="1.5" strokeLinecap="round" stroke="rgb(212 87 44 / .7)" strokeDasharray="4 4">
            <path d={link(84, 92, 116, 46)} />
            <path d={link(84, 92, 116, 140)} />
            {cards.map(([, , y]) => (
              <path key={y} d={link(214, y < 120 ? 46 : 140, 218, y - 38 + 12)} />
            ))}
          </g>
        </svg>
        <div className="k-node root" style={{ left: 10, top: 114, height: 32, fontSize: 12, padding: '0 10px', borderRadius: 10, width: 74 }}>
          {t('写作主题')}
        </div>
        {[
          [t('核心论点'), 70],
          [t('反方证据'), 164],
        ].map(([l, y]) => (
          <div key={l} className="k-node topic org-new" style={{ left: 116, top: (y as number) - 2, height: 28, fontSize: 11.5, padding: '0 8px', width: 98 }}>
            <I icon={Sparkles} s={10} style={{ color: 'var(--k-accent)', marginRight: 4 }} />
            {l}
          </div>
        ))}
        {cards.map(([t, tint, y]) => (
          <div key={t} className="k-card" style={{ left: 218, top: y, width: 94, padding: 4, borderRadius: 8 }}>
            <div className={`cx ${tint}`} style={{ fontSize: 10.5, lineHeight: '14px', padding: '1px 5px' }}>
              {t}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
