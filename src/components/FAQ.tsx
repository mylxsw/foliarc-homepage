import { translate, usePreferences } from '../lib/preferences'
import type { Language } from '../lib/routes'
import { Plus } from 'lucide-react'
import { Reveal } from './Reveal'

const ITEMS = [
  [
    'Foliarc 是什么？适合哪些人、什么场景用？',
    'Foliarc 是一款面向深度阅读者的本地阅读与知识整理工具，把 PDF、电子书和网页长文统一收进来读，划线自动变成脑图卡片、点卡片直达原句，读不懂或拿不准时还能随时让 AI 解释和联网查证。它适合经常读论文、专业书、行业报告和深度长文的研究者、学生、创作者与知识工作者，用来解决“收藏吃灰、划完就忘、写东西时零散摘录理不成结构”的问题；全平台一次买断、数据默认保存在你自己的设备上。',
  ],
  ['买断后，过了一年还能用吗？', '可以。买断后有 1 年免费更新；满一年后，已购版本和这一年内拿到的更新仍可继续使用，无需续费。'],
  ['什么时候上线？怎么预约首发价？', 'Foliarc 还在开发中。上线前留个邮箱，就能锁定 $9.99 全平台首发买断价；发布时我们会发邮件通知你。'],
  ['支持哪些平台？资料存在哪？', '计划支持 macOS、iPadOS、iOS 和 Android，一次买断就能在支持的平台使用。阅读资料默认存在自己的设备上。'],
  [
    'AI 能帮我做什么？',
    '选中一段文字，就能请 AI 解释、翻译，或联网查证并查看出处，也可以直接跟它聊。你可以自己选模型。关掉 AI，照样能阅读、划线和整理脑图。',
  ],
  ['支持哪些格式？', 'PDF、EPUB、MOBI、Markdown 和网页都能读。思维导图可导出为 XMind、Markdown 或 OPML 等格式。'],
] as const

const FULL_ITEMS = [
  ITEMS[0],
  [
    'Foliarc 和普通稍后阅读或云端笔记软件有什么区别？',
    '稍后阅读工具主要帮你把文章存起来，云端笔记和写作软件更擅长记笔记或从空白页起草。Foliarc 从原文出发：收藏网页、阅读 PDF 和电子书、把摘录整理进思维导图、用 AI 联网查证，都在同一个阅读工作台里。卡片始终能跳回原句，撰文时可以核对上下文，再把零散摘录理成结构。资料默认保存在本地，全平台一次买断。',
  ],
  ...ITEMS.slice(1),
  ['离线时还能用吗？', '可以。已经存到设备上的资料，没网也能读、划线和整理脑图。上网查证或使用云端 AI 模型时才需要联网。'],
] as const

export function faqItems(language: Language, full = false) {
  return (full ? FULL_ITEMS : ITEMS).map(([question, answer]) => ({
    question: translate(language, question),
    answer: translate(language, answer),
  }))
}

export function FaqList({ full = false }: { full?: boolean }) {
  const { language } = usePreferences()
  return faqItems(language, full).map(({ question, answer }, i) => (
    <details key={question} open={i === 0 || full} className="faq group border-b border-line">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-[22px] text-[17px] font-semibold max-sm:text-base [&::-webkit-details-marker]:hidden">
        {question}
        <Plus className="size-[18px] flex-none text-ink-3 transition-transform duration-300 group-open:rotate-45" aria-hidden />
      </summary>
      <p className="-mt-1 pb-6 text-[15.5px] leading-[1.75] text-ink-2">{answer}</p>
    </details>
  ))
}

export function FAQ() {
  const { t } = usePreferences()
  return (
    <section id="faq" className="pt-[168px] max-sm:pt-28">
      <div className="wrap">
        <Reveal className="text-center">
          <h2 className="h2">{t('常见问题')}</h2>
        </Reveal>
        <Reveal className="mx-auto mt-12 max-w-[760px] max-sm:mt-8">
          <FaqList />
        </Reveal>
      </div>
    </section>
  )
}
