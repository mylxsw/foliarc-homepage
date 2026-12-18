import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { renderToString } from 'react-dom/server'
import App from '../src/App'
import { faqItems } from '../src/components/FAQ'
import { localize, pageCopy, productDefinition, readingFormats, readingScenarios } from '../src/lib/pages'
import { CONTACT_EMAIL, ORIGIN, REPOSITORY, LANGUAGES, PUBLISHED_ROUTES, assetPath, localeFor, pagePath, type Route } from '../src/lib/routes'
import { themeBootstrap } from '../src/lib/theme'

const output = 'dist/client'
const template = readFileSync(join(output, 'index.html'), 'utf8')
const image = ORIGIN + '/og-image.png'
const appIcon = ORIGIN + '/foliarc-icon.png'
const entry = template.match(/<script\b[^>]*type="module"[^>]*src="([^"]+)"/)?.[1]
// Update the dates for pages with substantive content changes.
const lastModified = {
  home: '2026-12-14',
  faq: '2026-12-14',
  'what-is-foliarc': '2026-12-14',
  about: '2026-12-03',
  privacy: '2026-12-17',
  'agent-handbook': '2026-12-18',
  terms: '2026-12-03',
}

assert(entry, 'Vite did not emit a client module')
assert(template.includes('<script>' + themeBootstrap + '</script>'), 'The theme script does not match the CSP source')
assert(template.includes('<html lang="zh-Hans">') && template.includes('<!--page-head-->') && template.includes('<div id="root"></div>'), 'Incomplete HTML template')

function escape(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

function alternates(page: Exclude<Route['page'], '404' | 'handbook-redeem'>) {
  return [
    ...LANGUAGES.map(({ code, hreflang }) => ({ hreflang, href: ORIGIN + pagePath(page, code) })),
    { hreflang: 'x-default', href: ORIGIN + pagePath(page, 'zh-CN') },
  ]
}

function graph({ page, language }: Route, description: string) {
  const { hreflang } = localeFor(language)
  const localizedHome = ORIGIN + pagePath('home', language)
  const organization = {
    '@type': 'Organization', '@id': ORIGIN + '/#organization',
    name: 'Foliarc', url: ORIGIN, logo: appIcon, email: CONTACT_EMAIL, sameAs: [REPOSITORY],
  }
  const site = {
    '@type': 'WebSite', '@id': ORIGIN + '/#website', name: 'Foliarc', url: ORIGIN + '/',
    inLanguage: LANGUAGES.map(locale => locale.hreflang), publisher: { '@id': organization['@id'] },
  }
  const application = {
    '@type': 'SoftwareApplication', '@id': localizedHome + '#software',
    name: 'Foliarc', url: ORIGIN + pagePath('what-is-foliarc', language), inLanguage: hreflang,
    applicationCategory: 'EducationalApplication', operatingSystem: 'macOS, iPadOS, iOS, Android',
    description: localize(language, productDefinition),
    featureList: [...readingScenarios, readingFormats].map(item => localize(language, item)),
    publisher: { '@id': organization['@id'] },
    offers: {
      '@type': 'Offer', url: localizedHome + '#pricing',
      price: '9.99', priceCurrency: 'USD',
      name: localize(language, ['首发买断价', 'Early-bird one-time price', '買斷首發價']),
      priceSpecification: {
        '@type': 'UnitPriceSpecification', price: '19.99', priceCurrency: 'USD',
        priceType: 'https://schema.org/StrikethroughPrice',
      },
    },
  }
  const nodes: object[] = page === 'agent-handbook' ? [organization, site] : [organization, site, application]
  if (page === 'agent-handbook') {
    const canonical = ORIGIN + pagePath(page, language)
    nodes.push({
      '@type': 'BreadcrumbList',
      '@id': canonical + '#breadcrumb',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Foliarc', item: localizedHome },
        { '@type': 'ListItem', position: 2, name: localize(language, pageCopy[page].title), item: canonical },
      ],
    }, {
      '@type': 'Book',
      '@id': canonical + '#book',
      name: localize(language, pageCopy[page].title),
      inLanguage: 'zh-Hans',
      numberOfPages: 88,
      url: canonical,
      image: ORIGIN + '/handbook/share-og-1200x630-' + ({ 'zh-CN': 'zh', en: 'en', 'zh-TW': 'zhtw' } as const)[language] + '.png',
      description,
      isPartOf: { '@id': site['@id'] },
      publisher: { '@id': organization['@id'] },
    })
  }
  if (page === 'home' || page === 'faq') {
    nodes.push({
      '@type': 'FAQPage',
      '@id': ORIGIN + pagePath(page, language) + '#faq',
      description,
      inLanguage: hreflang,
      mainEntity: faqItems(language, page === 'faq').map(({ question, answer }) => ({
        '@type': 'Question', name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    })
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replaceAll('<', '\\u003c')
}

function renderHead(route: Route) {
  const { page, language } = route
  const copy = pageCopy[page]
  const titleDetail = language === 'en' ? undefined : copy.chineseTitleDetail?.[language]
  const brandSuffix = page === 'home' || page === 'about' ? '' : ' · Foliarc'
  const title = localize(language, copy.title) + (titleDetail ? ` · ${titleDetail}` : '') + brandSuffix
  const description = localize(language, copy.description)
  const meta = (attribute: 'name' | 'property', key: string, value: string) =>
    `<meta ${attribute}="${key}" content="${escape(value)}" />`
  const common = [
    `<title>${escape(title)}</title>`,
    meta('name', 'description', description),
    `<link rel="modulepreload" href="${escape(entry!)}" crossorigin />`,
  ]
  if (page === '404' || page === 'handbook-redeem') return [...common, meta('name', 'robots', 'noindex')].join('\n    ')

  const shareImage = page === 'agent-handbook'
    ? ORIGIN + '/handbook/share-og-1200x630-' + ({ 'zh-CN': 'zh', en: 'en', 'zh-TW': 'zhtw' } as const)[language] + '.png'
    : image
  const canonical = ORIGIN + pagePath(page, language)
  const { ogLocale } = localeFor(language)
  return [
    ...common,
    `<link rel="canonical" href="${canonical}" />`,
    ...alternates(page).map(({ hreflang, href }) => `<link rel="alternate" hreflang="${hreflang}" href="${href}" />`),
    meta('property', 'og:type', page === 'home' ? 'website' : 'article'),
    meta('property', 'og:site_name', 'Foliarc'),
    meta('property', 'og:locale', ogLocale),
    ...LANGUAGES.filter(({ code }) => code !== language).map(locale => meta('property', 'og:locale:alternate', locale.ogLocale)),
    meta('property', 'og:url', canonical),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    meta('property', 'og:image', shareImage),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', title),
    meta('name', 'twitter:description', description),
    meta('name', 'twitter:image', shareImage),
    `<script type="application/ld+json">${graph(route, description)}</script>`,
  ].join('\n    ')
}

for (const route of [...PUBLISHED_ROUTES, ...LANGUAGES.flatMap(({ code: language }) => ([{ page: '404' as const, language }, { page: 'handbook-redeem' as const, language }]))]) {
  const path = join(output, assetPath(route))
  const body = renderToString(<App route={route} />)
  const html = template.replace('<html lang="zh-Hans">', `<html lang="${localeFor(route.language).hreflang}">`)
    .replace('<!--page-head-->', () => renderHead(route))
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, html)
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${PUBLISHED_ROUTES.map(({ page, path }) => `  <url>
    <loc>${ORIGIN + path}</loc>
    <lastmod>${lastModified[page]}</lastmod>
${alternates(page).map(({ hreflang, href }) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}"/>`).join('\n')}
  </url>`).join('\n')}
</urlset>
`
if (process.argv.includes('--write-sitemap')) {
  writeFileSync('public/sitemap.xml', sitemap)
  writeFileSync(join(output, 'sitemap.xml'), sitemap)
}
assert.equal(readFileSync('public/sitemap.xml', 'utf8'), sitemap, 'Refresh public/sitemap.xml with npm run sitemap')
console.log(`Pre-rendered ${PUBLISHED_ROUTES.length} public pages plus localized redemption and 404 templates.`)
