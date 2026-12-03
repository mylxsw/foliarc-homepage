import { ArrowUpRight } from 'lucide-react'
import { FaqList } from './FAQ'
import { localize, pageCopy } from '../lib/pages'
import { CONTACT_EMAIL, ORIGIN, REPOSITORY, pagePath, type Route } from '../lib/routes'

export function EntityPage({ page, language }: Route) {
  const copy = pageCopy[page]
  const homepage = pagePath('home', language)

  return (
    <main id="top" className="wrap py-20 sm:py-28">
      <article className="mx-auto max-w-[720px]">
        <h1 className="h2">{localize(language, copy.title)}</h1>
        <p className="lead mt-5">{localize(language, copy.description)}</p>
        {page === 'faq' && (
          <section id="faq" className="mt-10">
            <h2 className="text-xl font-semibold">{localize(language, ['产品与购买', 'Product and pricing', '產品與購買'])}</h2>
            <FaqList full />
          </section>
        )}
        {copy.sections?.map((section) => (
          <section key={section.heading[0]} className="mt-10 border-t border-line pt-7">
            <h2 className="text-xl font-semibold tracking-tight">{localize(language, section.heading)}</h2>
            {'items' in section ? (
              <ul className="mt-3 list-disc space-y-2 ps-5 leading-[1.85] text-ink-2">
                {section.items.map(item => <li key={item[0]}>{localize(language, item)}</li>)}
              </ul>
            ) : (
              <p className="mt-3 leading-[1.85] text-ink-2">{localize(language, section.text)}</p>
            )}
          </section>
        ))}
        {(page === 'about' || page === 'privacy') && (
          <section className="mt-10 border-t border-line pt-7">
            <h2 className="text-xl font-semibold tracking-tight">
              {page === 'about'
                ? localize(language, ['官方网站与反馈', 'Official site and feedback', '官方網站與意見回饋'])
                : localize(language, ['隐私咨询', 'Privacy inquiries', '隱私權諮詢'])}
            </h2>
            <ul className="mt-3 grid gap-2 text-brand-ink">
              {page === 'about' && (
                <>
                  <li><a href={ORIGIN + homepage} className="underline underline-offset-4">foliarc.app</a></li>
                  <li>
                    <a href={REPOSITORY} className="inline-flex items-center gap-1 underline underline-offset-4">
                      {localize(language, ['官方网站仓库与问题反馈', 'Website repository and issues', '官方網站儲存庫與問題回報'])}
                      <ArrowUpRight className="size-4" aria-hidden />
                    </a>
                  </li>
                </>
              )}
              <li><a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-4">{CONTACT_EMAIL}</a></li>
            </ul>
          </section>
        )}
        {page === '404' && <a href={homepage} className="btn-primary mt-8 px-5 py-2.5">{localize(language, copy.label)}</a>}
      </article>
    </main>
  )
}
