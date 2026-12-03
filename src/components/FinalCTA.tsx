import { usePreferences } from '../lib/preferences'
import { Reveal } from './Reveal'
import { WaitlistForm } from './WaitlistForm'

export function FinalCTA() {
  const { t, language } = usePreferences()
  return (
    <section className="pt-[168px] pb-[140px] text-center max-sm:pt-28 max-sm:pb-24">
      <Reveal className="wrap flex flex-col items-center">
        <img src="/foliarc-icon.png" alt="" className="closing-icon size-24 drop-shadow-[0_18px_30px_rgba(150,70,30,.25)]" width={96} height={96} />
        <h2 className="h2 mt-8">
          {language === 'en' ? (
            <>Read a page today.<br /><span className="font-serif">Find it on your mind map tomorrow.</span></>
          ) : t('别让好内容继续在收藏夹吃灰')}
        </h2>
        {language !== 'en' && <p className="lead mt-4">{t('留下邮箱，上线第一时间通知你，顺便锁定 $9.99 首发买断价。')}</p>}
        <WaitlistForm id="join-final" className="mt-10" />
      </Reveal>
    </section>
  )
}
