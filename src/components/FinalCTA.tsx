import { usePreferences } from '../lib/preferences'
import { Reveal } from './Reveal'
import { WaitlistForm } from './WaitlistForm'

export function FinalCTA() {
  const { t } = usePreferences()
  return (
    <section className="pt-[168px] pb-[140px] text-center max-sm:pt-28 max-sm:pb-24">
      <Reveal className="wrap flex flex-col items-center">
        <img src="/foliarc-icon.png" alt="" className="size-24 drop-shadow-[0_18px_30px_rgba(150,70,30,.25)]" width={96} height={96} />
        <h2 className="h2 mt-8">
          {t('今天读的那一页，')}
          <br />
          <span className="font-serif">{t('明天还在你的脑图上')}</span>
        </h2>
        <WaitlistForm id="join-final" className="mt-10" />
      </Reveal>
    </section>
  )
}
