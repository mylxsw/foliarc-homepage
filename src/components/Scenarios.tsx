import { usePreferences } from '../lib/preferences'
import { Reveal } from './Reveal'
import { ScaledMock } from './ScaledMock'
import { ShareSheetMock, SourceJumpMock, OrganizeMiniMock } from './mocks/SceneMocks'

const SCENES = [
  { bg: 'scene-peach', title: '好文章收藏了一堆，却再也没打开过', text: '微信、网页随手存进来，通勤离线也能静心读完。', Mock: ShareSheetMock },
  { bg: 'scene-sage', title: '划了一堆重点，回头根本忘了上下文', text: '书和论文里的每条摘录，点一下直接跳回原文那一句。', Mock: SourceJumpMock },
  { bg: 'scene-sky', title: '写东西、备考前，对着零散笔记无从下手', text: '几十条碎片摘录，一键理出清晰的思维导图。', Mock: OrganizeMiniMock },
] as const

export function Scenarios() {
  const { t, language } = usePreferences()
  return (
    <section id="scenes" className="pt-[168px] max-sm:pt-28">
      <div className="wrap">
        <Reveal className="text-center">
          <h2 className="h2">
            {language === 'en' ? <>For the moments <br className="sm:hidden" />you make time to read</> : t('你是不是也经常这样？')}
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
