import { usePreferences } from '../lib/preferences'
import { Reveal } from './Reveal'
import { ScaledMock } from './ScaledMock'
import { ShareSheetMock, SourceJumpMock, OrganizeMiniMock } from './mocks/SceneMocks'

const SCENES = [
  { bg: 'scene-peach', title: '随手存，有空读', text: '刷到的长文一键存下，离线也能读完。', Mock: ShareSheetMock },
  { bg: 'scene-sage', title: '划过的线不丢出处', text: '读书读论文，点卡片就回到那一句。', Mock: SourceJumpMock },
  { bg: 'scene-sky', title: '摘录一键成脑图', text: '写作、备考前，零散摘录自动理成结构。', Mock: OrganizeMiniMock },
] as const

export function Scenarios() {
  const { t } = usePreferences()
  return (
    <section id="scenes" className="pt-[168px] max-sm:pt-28">
      <div className="wrap">
        <Reveal className="text-center">
          <h2 className="h2">
            {t('它会出现在')}
            <br className="sm:hidden" />
            {t('你一天里的这些时刻')}
          </h2>
        </Reveal>
        <div className="mt-[52px] grid grid-cols-3 gap-5 max-lg:grid-cols-1 max-lg:mx-auto max-lg:max-w-[440px] max-sm:mt-9">
          {SCENES.map(({ bg, title, text, Mock }) => (
            <Reveal key={title} className="flex flex-col overflow-hidden rounded-[22px] bg-card shadow-[0_0_0_1px_var(--color-hairline)]">
              <div className={`h-[244px] overflow-hidden border-b border-hairline ${bg} px-5 pt-5`}>
                <ScaledMock width={320} height={224}>
                  <Mock />
                </ScaledMock>
              </div>
              <div className="px-[26px] pt-6 pb-7">
                <h3 className="text-[21px] leading-snug font-semibold tracking-tight">{t(title)}</h3>
                <p className="mt-2.5 text-[15px] leading-[1.7] text-ink-2">{t(text)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
