import type { Language, Route } from './routes'

type Localized = readonly [simplified: string, english: string, traditional: string]
type ChineseLanguage = Exclude<Language, 'en'>
type Section = { heading: Localized } & ({ text: Localized } | { items: Localized[] })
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

export const productDefinition: Localized = [
  'Foliarc 是一款以阅读为起点，帮助用户理解复杂内容、组织知识、开展研究并形成输出的学习工具。',
  'Foliarc helps you learn from what you read. Make sense of complex ideas, organize your notes, research a question, and write up what you find.',
  'Foliarc 是一款從閱讀出發的學習工具，幫助你理解複雜的內容、整理知識、進行研究，並把所學寫成自己的作品。',
]

export const readingScenarios: Localized[] = [
  [
    '看到好文章就存起来。通勤或出门时，存到设备上的文章没网也能读。',
    'Save an article when you find it, then read the downloaded copy offline on your commute or while traveling.',
    '看到想讀的文章就先存下來。通勤或出門時，存在裝置上的文章沒網路也能讀。',
  ],
  [
    '精读论文或专业书时，划线会自动生成脑图卡片。写东西时点一下卡片，就能跳回原句核对上下文。',
    'Highlight a passage in a paper or a technical book to create a mind map card automatically. Open the card while writing to check the exact passage in context.',
    '細讀論文或專業書籍時，畫下的重點會自動變成心智圖卡片。動筆時點一下卡片，就能回到原句查看前後文。',
  ],
  [
    '读到陌生术语就选中问 AI。遇到拿不准的数据或说法，可以联网查证并查看出处。',
    'Select an unfamiliar term and ask AI to explain it. If a figure or claim seems uncertain, check it online and inspect the sources.',
    '遇到陌生術語，選取文字就能請 AI 解釋。對數字或說法有疑問時，可以上網查證、查看出處。',
  ],
  [
    '选几篇同主题的文章放在一起读，一键把摘录整理成总览脑图，确认结构后再保存。',
    'Read several articles on one topic together and generate an overview mind map of their excerpts in one click. Review the structure before saving it.',
    '挑幾篇同主題的文章一起讀，按一下就能把摘錄整理成一張心智圖，確認架構後再儲存。',
  ],
]

export const readingFormats: Localized = [
  '支持阅读 PDF、EPUB、MOBI、Markdown 和网页。思维导图可导出为 XMind、Markdown 或 OPML。',
  'Read PDF, EPUB, MOBI, Markdown, and web pages. Export mind maps as XMind, Markdown, or OPML.',
  '支援閱讀 PDF、EPUB、MOBI、Markdown 和網頁。心智圖可匯出為 XMind、Markdown 或 OPML。',
]

export const pageCopy: Record<Route['page'], PageCopy> = {
  home: {
    label: ['首页', 'Home', '首頁'],
    title: [
      chineseHero['zh-CN'].join('') + ' · Foliarc',
      'Foliarc · Turn what you read into knowledge',
      chineseHero['zh-TW'].join('') + ' · Foliarc',
    ],
    description: productDefinition,
  },
  'what-is-foliarc': {
    label: ['Foliarc 是什么', 'What is Foliarc', 'Foliarc 是什麼'],
    title: ['Foliarc 是什么？', 'What is Foliarc?', 'Foliarc 是什麼？'],
    chineseTitleDetail: { 'zh-CN': '跨平台阅读与知识整理', 'zh-TW': '跨平台閱讀與知識整理' },
    description: productDefinition,
    sections: [
      {
        heading: ['适合哪些人', 'Who it’s for', '適合哪些人'],
        items: [
          ['研究者、学生和备考人群。精读论文、教材和专业书，整理有出处的摘录与提纲。', 'Researchers, students, and exam candidates who work through papers, textbooks, and technical books and need outlines with traceable sources.', '研究者、學生和準備考試的人。細讀論文、教材與專業書籍，把有出處的摘錄整理成大綱。'],
          ['知识工作者、创作者和开发者。读行业报告、技术文档和参考文章，把零散资料整理成写作或项目提纲。', 'Knowledge workers, creators, and developers who turn industry reports, technical documentation, and reference articles into outlines for writing or projects.', '知識工作者、創作者和開發者。讀產業報告、技術文件和參考文章，把零散資料整理成寫作或專案大綱。'],
          ['喜欢深度阅读的人。把想读的长文和书存下来，读完之后还能找回当时划下的句子。', 'Anyone who enjoys deep reading and wants to finish saved articles and books, then find the passages they marked.', '喜歡深度閱讀的人。把想讀的長文和書存下來，讀完後還找得到當時畫下的句子。'],
        ],
      },
      {
        heading: ['四个常用场景', 'Four ways to use Foliarc', '四種常見用法'],
        items: readingScenarios,
      },
      {
        heading: ['和稍后阅读、云端笔记有什么区别', 'How it differs from read-it-later apps and cloud notebooks', '跟稍後閱讀、雲端筆記有什麼不同'],
        text: [
          '稍后阅读工具主要帮你把文章存起来，云端笔记和写作工具通常从一张空白页开始。Foliarc 从原文出发，把收藏、精读、脑图摘录和 AI 查证放在一起。手头资料读过之后，可以沿着卡片核对原句，再理成自己的提纲。资料默认存在本地，一次买断。',
          'Read-it-later apps give saved articles a home. Cloud notebooks and writing tools give you a blank page. Foliarc starts with the source text and puts saving, reading, mind map excerpts, and AI verification in the same workspace. Follow cards back to the passage, check the context, and turn what you read into your own outline. Your library stays local by default, with a one-time purchase.',
          '稍後閱讀工具主要幫你存文章，雲端筆記和寫作工具通常從空白頁開始。Foliarc 從原文出發，收藏、細讀、整理心智圖和 AI 查證都在同一個地方。讀完後可以沿著卡片回原句確認脈絡，再整理成自己的大綱。資料預設存在裝置上，採一次買斷。',
        ],
      },
      {
        heading: ['阅读和导出格式', 'Reading and export formats', '閱讀與匯出格式'],
        text: readingFormats,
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
      '了解 Foliarc 适合哪些人、和稍后阅读或云端笔记软件有什么区别，以及支持的格式、AI 查证和买断价格。',
      'Learn who Foliarc is for, how it differs from read-it-later apps and cloud notebooks, and how offline reading, AI, and pricing work.',
      '了解 Foliarc 適合哪些人、跟稍後閱讀或雲端筆記工具有什麼不同，以及支援的格式、AI 查證和買斷價格。',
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
        heading: ['领书与下载记录', 'Handbook requests and download records', '領書與下載紀錄'],
        text: [
          '我们将领书邮箱交给事务邮件服务商发放链接。领书独立于首发预约。领取记录保存 7 天，含邮箱的带密钥摘要、语言、来源类别及发信状态。自愿授权邮箱关联时，我们才在同期加密保留邮箱，供授权人员将该领取记录关联到下载点击。转发链接只能识别原领取记录。同一领取链接的点击在 90 天事件保留期内可归组，跨新领取记录不按邮箱去重。点击假名独立于邮箱摘要。撤回会解除本次领取的邮箱关联。下载事件含 UTC 时间、对象、版本、目标平台、入口、来源类别和链接签发状态。无可验证身份的点击单独计数。下载事件不保存明文邮箱、IP、指纹、令牌或原始地址参数，也不代表下载完成或安装。网站每日自动清理过期资料，最多延迟一天。邮件服务商按其政策处理投递数据。',
          'We send your handbook email address to our transactional email provider to deliver the link. This is separate from the waitlist. We keep claim records for seven days with a keyed digest of the address, language, source category, and mail acceptance status. If you opt in to email lookup, we also keep the address encrypted for the same period so authorized staff can associate that claim with download clicks. A forwarded link identifies the original claim only. During the 90-day event retention period, we group clicks from the same claim link. A new claim gets its own group even for the same email. The click identifier is separate from the email digest. Withdrawing consent removes the email link for that claim. Download records include UTC time, item, version, target platform, entry point, source category, and link issuance status. Clicks without verified identity are counted separately. Events contain no plaintext email, IP address, fingerprint, token, or raw URL parameters. They do not measure completed downloads or installations. Expired data is cleared daily, with up to one day of cleanup lag. The provider handles delivery data under its own policy.',
          '我們將領書電子郵件地址交給交易郵件服務商發放連結。領書獨立於首發預約。領取紀錄保留 7 天，包含電子郵件地址的帶金鑰摘要、語言、來源類別及寄送狀態。自願授權信箱關聯時，我們才在同期加密保留地址，供授權人員將該領取紀錄與下載點擊關聯。轉寄連結只識別原領取紀錄。同一領取連結的點擊可在 90 天事件保留期間歸組，不跨新領取紀錄按信箱去重。點擊假名獨立於信箱摘要。撤回會解除本次領取的信箱關聯。下載事件包含 UTC 時間、項目、版本、目標平台、入口、來源類別及連結簽發狀態。無可驗證身分的點擊分開計算。下載事件不保存明文電子郵件地址、IP、裝置指紋、權杖或原始網址參數，也不代表下載完成或安裝。網站每日自動清除到期資料，最多延遲一天。郵件服務商依其政策處理投遞資料。',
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
  'agent-handbook': {
    label: ['Agent 工程手册', 'Agent handbook', 'Agent 工程手冊'],
    title: ['Anthropic AI Agent 工程实践手册', 'Anthropic AI Agent Engineering Handbook', 'Anthropic AI Agent 工程實踐手冊'],
    description: [
      '浏览这本 88 页简体中文手册的完整目录和精选原页。由 mylxsw 独立整理，涵盖 20 个 Agent 工程主题。',
      'Browse the complete contents and selected pages from an independent, 88-page Simplified Chinese handbook covering 20 AI agent engineering topics.',
      '瀏覽這本 88 頁簡體中文手冊的完整目錄和精選原頁。由 mylxsw 獨立編整，涵蓋 20 個 Agent 工程主題。',
    ],
    sections: [],
  },
  'handbook-redeem': {
    label: ['下载手册', 'Download handbook', '下載手冊'],
    title: ['下载手册', 'Download handbook', '下載手冊'],
    description: ['', '', ''],
    sections: [],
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
