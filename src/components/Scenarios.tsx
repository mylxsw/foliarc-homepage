import { usePreferences } from '../lib/preferences'
import { Reveal } from './Reveal'
import { ScaledMock } from './ScaledMock'
import { ShareSheetMock, SourceJumpMock, OrganizeMiniMock } from './mocks/SceneMocks'

const SCENES = [
  { bg: 'scene-peach', title: '长文总读到一半就被打断？', text: '把微信或网页上的长文存到收件箱。下次通勤时，没网也能接着读。', Mock: ShareSheetMock },
  { bg: 'scene-sage', title: 'PDF 里那句话，在哪一页？', text: '读论文时划下关键句，写报告时点一下摘录卡片，就能回到那一页核对上下文。', Mock: SourceJumpMock },
  { bg: 'scene-sky', title: '电子书读完了，还是讲不清？', text: '把散在各章的划线分成“为何分心”和“应对办法”两组，对着脑图试着讲一遍。', Mock: OrganizeMiniMock },
] as const

export function Scenarios() {
  const { t } = usePreferences()
  return (
    <section id="scenes" className="pt-[168px] max-sm:pt-28">
      <div className="wrap">
        <Reveal className="text-center">
          <h2 className="h2 text-balance">{t('你是不是也经常这样？')}</h2>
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
                <h3 className="text-[21px] leading-snug text-balance font-semibold [word-break:keep-all] wrap-anywhere tracking-tight">{t(title)}</h3>
                <p className="mt-2.5 text-[15px] leading-[1.7] text-ink-2">{t(text)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
