import type { Language, Page } from './routes'

type Localized = readonly [simplified: string, english: string, traditional: string]
type ChineseLanguage = Exclude<Language, 'en'>
type Section = { heading: Localized; text: Localized }
type PageCopy = {
  label: Localized
  title: Localized
  description: Localized
  chineseTitleDetail?: Record<ChineseLanguage, string>
  sections?: Section[]
}

export function localize(language: Language, copy: Localized) {
  return copy[language === 'zh-CN' ? 0 : language === 'en' ? 1 : 2]
}

export const chineseHero = {
  'zh-CN': ['读过的书和文章，', '不再划完就忘'],
  'zh-TW': ['讀過的書和文章，', '畫過的重點也記得住'],
} as const

export const pageCopy: Record<Page | '404', PageCopy> = {
  home: {
    label: ['首页', 'Home', '首頁'],
    title: [
      chineseHero['zh-CN'].join('') + ' · Foliarc',
      'Foliarc · Turn what you read into knowledge',
      chineseHero['zh-TW'].join('') + ' · Foliarc',
    ],
    description: [
      '集阅读、划线脑图与 AI 查证于一体。每一条摘录都能跳回原句，真正用得上。',
      'Save articles, read PDFs and ebooks, and turn highlights into mind maps. Ask AI as you read. Join the waitlist to lock in $9.99 across all platforms.',
      '在同一個地方讀文章、畫重點、整理心智圖，遇到疑問就問 AI。每則摘錄都能點回原句，寫作或複習時找得到。',
    ],
  },
  'what-is-foliarc': {
    label: ['Foliarc 是什么', 'What is Foliarc', 'Foliarc 是什麼'],
    title: ['Foliarc 是什么？', 'What is Foliarc?', 'Foliarc 是什麼？'],
    chineseTitleDetail: { 'zh-CN': '跨平台阅读与知识整理', 'zh-TW': '跨平台閱讀與知識整理' },
    description: [
      'Foliarc 是一款跨平台阅读与知识整理应用。把文章存起来慢慢读，划线做卡片，遇到疑问用 AI 查证，再把摘录整理成思维导图。资料默认保存在本地。',
      'Foliarc is a local-first, cross-platform app for reading and organizing knowledge. Save articles, link highlights to sources, ask AI, and build mind maps.',
      'Foliarc 是一款跨平台閱讀與知識整理 App。把文章存下來慢慢讀，畫重點做成卡片，遇到疑問用 AI 查證，再把摘錄整理成心智圖。資料預設存在自己的裝置上。',
    ],
    sections: [
      {
        heading: ['从收藏文章到整理脑图', 'From reading list to mind map', '從存文章到整理心智圖'],
        text: [
          '先把网页存起来，有空再读。PDF、EPUB、MOBI、Markdown 和网页都能在 Foliarc 里打开。划线会生成卡片，点一下就能跳回原句。遇到疑问，选中段落问 AI，也能联网查证、查看出处。读完后，可以让 AI 把摘录整理成脑图，确认后再保存。脑图支持导出为 XMind、Markdown 或 OPML。',
          'Save web articles for later and read PDFs, EPUB, MOBI, Markdown, and web pages in one workspace. Turn highlights into cards that link to the original passage. Ask AI about a selection or check a claim online with sources. Review the proposed mind map before applying it, then export it as XMind, Markdown, or OPML.',
          '先把網頁存下來，有空再讀。PDF、EPUB、MOBI、Markdown 和網頁都能在 Foliarc 開啟。畫過的重點會變成卡片，一點就能回到原句。遇到疑問，選取段落就能問 AI，也可以上網查證、查看出處。讀完後，可以請 AI 把摘錄整理成心智圖，確認後再儲存。心智圖可匯出為 XMind、Markdown 或 OPML。',
        ],
      },
      {
        heading: ['平台、价格与数据', 'Platforms, pricing, and storage', '平台、價格與資料'],
        text: [
          'Foliarc 计划支持 macOS、iPadOS、iOS 和 Android。阅读资料和笔记默认存在自己的设备上。上线前预约可锁定 9.99 美元的全平台首发买断价，原价为 19.99 美元。购买含 1 年免费更新，到期后仍可继续使用已购版本。',
          'Foliarc is planned for macOS, iPadOS, iOS, and Android. Your library and notes live on your devices. Join before launch to lock in a one-time price of $9.99 USD across all platforms (regularly $19.99 USD). The purchase includes a year of updates and continued access to the version you own.',
          'Foliarc 預計支援 macOS、iPadOS、iOS 和 Android。閱讀資料和筆記預設存在自己的裝置上。上線前預約可鎖定 9.99 美元的全平台買斷首發價，原價為 19.99 美元。買斷包含一年免費更新，期滿後仍可繼續使用已購版本。',
        ],
      },
      {
        heading: ['如何识别官方 Foliarc', 'How to identify Foliarc', '如何辨認官方 Foliarc'],
        text: [
          'foliarc.app 是 Foliarc 跨平台阅读与知识整理应用的官方网站。Foliarc 与 FolioArc AI、Folo、Folara，以及 GitHub 上的其他同名作品集项目均无关联。',
          'The Foliarc reading and knowledge-organizing app is published at foliarc.app. It is separate from FolioArc AI, Folo, Folara, and similarly named portfolio projects on GitHub.',
          'foliarc.app 是 Foliarc 跨平台閱讀與知識整理應用程式的官方網站。Foliarc 與 FolioArc AI、Folo、Folara，以及 GitHub 上其他同名作品集專案皆無關聯。',
        ],
      },
    ],
  },
  faq: {
    label: ['常见问题', 'FAQ', '常見問題'],
    title: ['常见问题', 'Frequently asked questions', '常見問題'],
    chineseTitleDetail: { 'zh-CN': '阅读格式、AI 与首发预约', 'zh-TW': '閱讀格式、AI 與首發預約' },
    description: [
      'Foliarc 能读哪些格式？离线时能做什么？这里解答 AI 查证、脑图导出、资料存储和首发买断的常见问题。',
      'Answers about Foliarc’s reading and export formats, offline use, AI, local storage, pricing, and updates.',
      'Foliarc 能讀哪些格式？離線時能做什麼？這裡整理了 AI 查證、心智圖匯出、資料儲存和首發買斷的常見問題。',
    ],
  },
  about: {
    label: ['关于', 'About', '關於'],
    title: ['关于 Foliarc', 'About Foliarc', '關於 Foliarc'],
    chineseTitleDetail: { 'zh-CN': '让读过的内容用得上', 'zh-TW': '讓讀過的內容派上用場' },
    description: [
      '我们做 Foliarc，是为了让你读过的内容还能用在写作和学习里。资料默认保存在自己的设备上，一次买断就能长期用。',
      'Learn why Foliarc brings reading and knowledge-building together, keeps your library local, and charges once. Find the official feedback channel.',
      '我們做 Foliarc，是希望讀過的內容能在寫作或學習時派上用場。資料預設留在自己的裝置上，買斷後就能長期使用。',
    ],
    sections: [
      {
        heading: ['让读过的东西能再用上', 'Make what you read useful again', '讓讀過的內容再次派上用場'],
        text: [
          '读书时随手划下的句子，写东西时往往用得着。Foliarc 把阅读、摘录、笔记和脑图放在一起，每条摘录都保留出处，想用时能找到原文。',
          'Reading, highlights, notes, and mind maps belong in one workspace. Keep the source attached to every excerpt so you can find and use it when you write, study, or think through a problem.',
          '讀到值得記下的句子，寫作或複習時常會再用到。Foliarc 把閱讀、摘錄、筆記和心智圖放在一起，每則摘錄都保留出處，需要時就能找到原文。',
        ],
      },
      {
        heading: ['资料留在本地，一次买断', 'Local first, pay once', '資料留在裝置上，一次買斷'],
        text: [
          '资料保存在自己的设备上。Foliarc 采用买断制，购买后可以长期使用已购版本。',
          'Your library stays on your devices. A one-time purchase lets you keep using the version you bought.',
          '資料保存在自己的裝置上。Foliarc 採買斷制，購買後可繼續使用已購版本。',
        ],
      },
    ],
  },
  privacy: {
    label: ['隐私政策', 'Privacy', '隱私權政策'],
    title: ['隐私政策', 'Privacy policy', '隱私權政策'],
    chineseTitleDetail: { 'zh-CN': '预约信息与本地阅读资料', 'zh-TW': '預約與閱讀資料如何處理' },
    description: [
      '了解 Foliarc 首发预约会收集哪些信息，以及阅读资料保存在哪里、使用 AI 时会发送哪些内容。',
      'How Foliarc uses waitlist information and handles local reading data and optional AI requests.',
      '了解 Foliarc 首發預約會蒐集哪些資料、閱讀資料存在哪裡，以及使用 AI 時可能傳送哪些內容。',
    ],
    sections: [
      {
        heading: ['首发预约资料', 'Early-bird waitlist', '首發預約資料'],
        text: [
          '预约时，我们会记录你的邮箱、页面语言、来源页面和活动标记（如有）、国家或地区、浏览器标识及提交时间。这些信息仅用于管理预约、避免重复登记和发送上线通知。我们不会出售这些信息，也不会提供给第三方供其自行使用。网站和预约资料由 Cloudflare 托管。',
          'When you join, we record your email, page language, referrer and campaign tags if present, country or region, browser identifier, and signup time. We use these details only to manage and deduplicate the waitlist and send the product launch notice. We do not sell them or share them for use by other parties. Cloudflare hosts the website and waitlist.',
          '預約時，我們會記錄你的電子郵件地址、網頁語言、來源頁面與活動標記（如有）、國家或地區、瀏覽器識別資訊及送出時間。這些資料只用於管理預約、避免重複登記和寄送上線通知。我們不會出售資料，也不會提供給第三方供其自行使用。網站和預約資料由 Cloudflare 代管。',
        ],
      },
      {
        heading: ['防滥用验证', 'Abuse prevention', '防止濫用'],
        text: [
          '提交时使用 Cloudflare Turnstile 验证。为限制重复请求，我们将 IP 地址的哈希值和请求时间用于计算 24 小时内的请求次数，并在处理请求时清理过期记录。',
          'Cloudflare Turnstile verifies submissions. We use a hashed IP address and request time to count attempts over a 24-hour window. Expired entries are removed as new requests are processed.',
          '提交時使用 Cloudflare Turnstile 驗證。為限制重複請求，我們使用 IP 位址的雜湊值與請求時間計算 24 小時內的次數，並在處理新請求時清除過期紀錄。',
        ],
      },
      {
        heading: ['应用资料以本地保存为主', 'App data is local first', '應用程式資料以本機儲存為主'],
        text: [
          '你的阅读资料、摘录和脑图通常保存在自己的设备。主动使用云端 AI 或联网查证时，请求所需的选中内容或查询可能发送给你选择的服务。阅读、划线和整理不要求使用云端 AI。',
          'Your reading material, excerpts, and mind maps are stored on your devices by default. If you use a cloud model or online fact-checking, the selected content or query needed for that request may be sent to the service you choose. Reading, highlighting, and organizing work without cloud AI.',
          '閱讀資料、摘錄和心智圖預設保存在自己的裝置上。主動使用雲端 AI 或上網查證時，請求所需的選取內容或查詢可能會傳送給你選擇的服務。閱讀、畫線與整理皆可不使用雲端 AI。',
        ],
      },
    ],
  },
  terms: {
    label: ['服务条款', 'Terms', '服務條款'],
    title: ['服务条款', 'Terms of service', '服務條款'],
    chineseTitleDetail: { 'zh-CN': '首发预约、买断与更新', 'zh-TW': '首發預約、買斷與更新' },
    description: [
      'Foliarc 首发预约、9.99 美元全平台买断价，以及购买后 1 年免费更新和继续使用的规则。',
      'Foliarc’s waitlist terms, $9.99 USD early-bird price across platforms, one year of updates, and continued access.',
      'Foliarc 首發預約、9.99 美元全平台買斷價，以及購買後一年免費更新與繼續使用的規則。',
    ],
    sections: [
      {
        heading: ['首发预约与价格', 'Waitlist and early-bird price', '首發預約與價格'],
        text: [
          '预约免费，提交后不会自动下单。上线前预约，可锁定 9.99 美元的全平台首发买断价，原价为 19.99 美元。产品上线时，我们会把购买信息发到你留下的邮箱。',
          'Joining the waitlist is free and does not place an order. Join before launch to lock in the one-time $9.99 USD price across all supported platforms. The regular price is $19.99 USD. We’ll send purchase details to your signup email at launch.',
          '預約免費，送出後不會自動下單。上線前預約，可鎖定 9.99 美元的全平台買斷首發價，原價為 19.99 美元。產品上線時，我們會把購買資訊寄到你登記的信箱。',
        ],
      },
      {
        heading: ['更新与继续使用', 'Updates and continued use', '更新與後續使用'],
        text: [
          '从购买当天起，1 年内可免费更新。到期后，已购版本和这一年内获得的更新版本都可以继续使用，无需续费。',
          'Your purchase includes one year of updates from the purchase date. You can keep using the version you purchased and any updates you received during that year without renewing.',
          '從購買當天起，一年內可免費更新。期滿後，買下的版本和這一年內取得的更新都能繼續使用，無須續費。',
        ],
      },
    ],
  },
  '404': {
    label: ['返回首页', 'Back to home', '返回首頁'],
    title: ['找不到这个页面', 'Page not found', '找不到這個頁面'],
    description: [
      '这个页面可能已移动。你可以回到 Foliarc 首页继续浏览。',
      'This page may have moved. You can return to the Foliarc homepage to keep browsing.',
      '這個頁面可能已移動。你可以回到 Foliarc 首頁繼續瀏覽。',
    ],
  },
}
