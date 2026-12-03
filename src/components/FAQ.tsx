import { usePreferences } from '../lib/preferences'
import { Plus } from 'lucide-react'
import { Reveal } from './Reveal'

const ITEMS = [
  ['买断后，1 年后还能用吗？', '一次付费，含 1 年免费更新。1 年后已购版本永久可用，不强制续费。'],
  ['什么时候上线？早鸟价怎么锁定？', '正在打磨中，上线时邮件通知你。上线前加入队列，即锁定 $9.99 全平台买断价。'],
  ['支持哪些平台？数据存在哪？', '一次购买，macOS、iPad、iPhone、Android 通用。资料都保存在你自己的设备上。'],
  [
    'AI 能帮我做什么？',
    '选中内容就能问：解释、翻译、联网查证、带出处分析，还能直接对话。模型由你自己选；不用 AI 时，阅读、划线和脑图照常可用。',
  ],
  ['支持哪些格式？', '可读 PDF、EPUB、MOBI、Markdown 和网页；脑图可导出 XMind、Markdown、OPML 等。'],
] as const

export function FAQ() {
  const { t } = usePreferences()
  return (
    <section id="faq" className="pt-[168px] max-sm:pt-28">
      <div className="wrap">
        <Reveal className="text-center">
          <h2 className="h2">{t('常见问题')}</h2>
        </Reveal>
        <Reveal className="mx-auto mt-12 max-w-[760px] max-sm:mt-8">
          {ITEMS.map(([q, a], i) => (
            <details key={q} open={i === 0} className="faq group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-[22px] text-[17px] font-semibold max-sm:text-base [&::-webkit-details-marker]:hidden">
                {t(q)}
                <Plus className="size-[18px] flex-none text-ink-3 transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="-mt-1 pb-6 text-[15.5px] leading-[1.75] text-ink-2">{t(a)}</p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
