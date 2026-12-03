import { usePreferences } from '../lib/preferences'
import { Check } from 'lucide-react'
import { Reveal } from './Reveal'
import { WaitlistForm } from './WaitlistForm'

const INCLUDED = [
  '含 1 年免费更新',
  '到期后已购版本永久可用',
  '数据保存在你的设备上',
] as const

const COMPARE = [
  ['按月按年持续付费', '一次买断'],
  ['停止付费后功能受限', '已购版本永久可用'],
  ['数据多在云端', '数据在你的设备上'],
  ['更新随订阅', '含 1 年免费更新'],
] as const

export function Pricing() {
  const { t } = usePreferences()
  return (
    <section id="pricing" className="pt-[168px] max-sm:pt-28">
      <div className="wrap">
        <Reveal className="text-center">
          <h2 className="h2">{t('不搞订阅，一次买断全平台')}</h2>
        </Reveal>
        <div className="mt-[52px] grid grid-cols-[1.05fr_1fr] gap-5 max-lg:grid-cols-1 max-sm:mt-9">
          <Reveal className="pricing-card rounded-[26px] bg-card p-10 shadow-[0_0_0_1.5px_rgba(212,87,44,.35),0_24px_60px_-30px_rgba(120,60,20,.35)] max-sm:p-6">
            <div className="flex items-baseline gap-3.5">
              <span className="text-[64px] leading-none font-extrabold tracking-[-0.03em] max-sm:text-[54px]">
                <sup className="mr-0.5 align-[0.9em] text-[28px] font-bold">$</sup>9.99
              </span>
              <s className="text-[22px] text-ink-3">$19.99</s>
            </div>
            <div className="mt-3 text-[15px] font-semibold text-brand-ink">{t('上线前预约，锁定首发价')}</div>
            <ul className="mt-7 grid gap-3.5 text-[15.5px]">
              {[<>{t('全平台通用：')}macOS / iPad / iPhone / Android</>, ...INCLUDED.map(t)].map((item, i) => (
                <li key={i} className="flex gap-3">
                  <Check className="mt-[3px] size-[18px] flex-none text-positive" strokeWidth={2.4} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <WaitlistForm id="join-pricing" cta={t('锁定 $9.99 首发价')} className="mt-9" />
          </Reveal>
          <Reveal className="overflow-hidden rounded-[26px] price-compare p-10 text-white max-sm:p-6">
            <table className="h-full w-full border-collapse text-left text-[15px] max-sm:text-[14px]">
              <thead>
                <tr className="text-[13px] text-white/55">
                  <th className="pb-4 font-semibold">{t('常见订阅制')}</th>
                  <th className="pb-4 pl-4 font-semibold text-[color:var(--price-accent,#F0703F)]">Foliarc</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map(([a, b]) => (
                  <tr key={a} className="border-t border-white/10">
                    <td className="py-[22px] pr-4 text-white/60 max-sm:pr-2">{t(a)}</td>
                    <td className="py-[22px] pl-4 font-semibold max-sm:pl-2">
                      <span className="flex items-start gap-2 max-sm:gap-1.5">
                        <Check className="mt-1 size-4 flex-none text-[color:var(--price-accent,#F0703F)]" strokeWidth={2.6} />
                        {t(b)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
