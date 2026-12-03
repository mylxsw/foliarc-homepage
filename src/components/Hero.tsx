import { usePreferences } from '../lib/preferences'
import { chineseHero, localize, pageCopy } from '../lib/pages'
import { useEffect, useState } from 'react'
import { ScaledMock } from './ScaledMock'
import { WaitlistForm } from './WaitlistForm'
import { WorkspaceMock } from './mocks/WorkspaceMock'

const STEP_MS = [1400, 1300, 2000, 2200, 2600]

function useDemoStep() {
  const [step, setStep] = useState(4)
  useEffect(() => {
    const still = new URLSearchParams(location.search).has('still')
    if (still || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStep(4)
      return
    }
    const t = window.setTimeout(() => setStep((s) => (s + 1) % 5), STEP_MS[step])
    return () => window.clearTimeout(t)
  }, [step])
  return step
}

export function Hero() {
  const { t, language } = usePreferences()
  const step = useDemoStep()
  const english = language === 'en'
  return (
    <section className="overflow-hidden pt-[104px] text-center max-sm:pt-14">
      <div className="wrap">
        <h1 className="mx-auto max-w-[960px] text-[66px] leading-[1.13] font-extrabold tracking-[-0.03em] max-md:text-[48px] max-sm:text-[36px] max-sm:leading-[1.22]">
          {english ? (
            <>
              Turn <span className="hero-quote font-serif font-bold tracking-[-0.01em] sm:whitespace-nowrap">what you read</span>
              <br />
              into knowledge you can use
            </>
          ) : (
            <>
              {chineseHero[language][0]}<br />
              <span className="hero-quote font-serif font-bold tracking-[-0.01em]">{chineseHero[language][1]}</span>
            </>
          )}
        </h1>
        <p className="lead mx-auto mt-[22px] max-w-[700px] text-[19px] max-sm:text-[16px]">
          {english ? 'Turn highlights into cards, jump back to the source, and ask AI as you read.' : localize(language, pageCopy.home.description)}
        </p>
        <WaitlistForm id="join" className="mx-auto mt-10 max-sm:mt-8" />
        <p className="mt-[18px] text-[14.5px] text-ink-2 max-sm:text-[13.5px]">
          {t('上线前留邮箱，锁定 ')}<b className="text-ink">$9.99</b>{t(' 全平台买断（原价 ')}<s className="text-ink-3">$19.99</s>
          {english ? (
            <>
              )<span className="max-sm:hidden"> · </span>
              <br className="sm:hidden" />
              {t('含 1 年免费更新')}
            </>
          ) : <>），{t('含 1 年更新')}</>}
        </p>
      </div>
      <div className="hero-stage relative mx-auto mt-[72px] max-w-[1240px] px-5 max-sm:mt-12 max-sm:px-4">
        <ScaledMock width={1200} height={740} minScale={0.5} focusX={600}>
          <WorkspaceMock step={step} />
        </ScaledMock>
      </div>
    </section>
  )
}
