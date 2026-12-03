import type { Language, Page } from './routes'

type Localized = readonly [simplified: string, english: string, traditional: string]
type Section = { heading: Localized; text: Localized }
type PageCopy = { label: Localized; title: Localized; description: Localized; sections?: Section[] }

export function localize(language: Language, copy: Localized) {
  return copy[language === 'zh-CN' ? 0 : language === 'en' ? 1 : 2]
}

export const pageCopy: Record<Page | '404', PageCopy> = {
  home: {
    label: ['首页', 'Home', '首頁'],
    title: ['Foliarc · 把读过的每一句，长成自己的知识结构', 'Foliarc · Turn what you read into knowledge', 'Foliarc · 把讀過的每一句，長成自己的知識脈絡'],
    description: [
      'Foliarc 把稍后读、PDF 与电子书阅读、划线摘录、AI 助手和思维导图放进同一个工作区。加入早鸟队列，锁定 $9.99 全平台买断价。',
      'Save articles, read PDFs and ebooks, and turn highlights into mind maps. Ask AI as you read. Join the waitlist to lock in $9.99 across all platforms.',
      '在同一個工作區收存文章、閱讀 PDF 和電子書、畫線摘錄、詢問 AI，還能整理成心智圖。加入早鳥候補，鎖定 $9.99 全平台買斷價。',
    ],
  },
  'what-is-foliarc': {
    label: ['Foliarc 是什么', 'What is Foliarc', 'Foliarc 是什麼'],
    title: ['Foliarc 是什么？', 'What is Foliarc?', 'Foliarc 是什麼？'],
    description: [
      'Foliarc 是一款本地优先的跨平台阅读与知识整理应用。把稍后读、划线卡片、AI 查证和思维导图放进同一个工作区。',
      'Foliarc is a local-first, cross-platform app for reading and organizing knowledge. Save articles, link highlights to sources, ask AI, and build mind maps.',
      'Foliarc 是一款本機優先的跨平台閱讀與知識整理應用程式。在同一個工作區收存文章、畫線做卡片、詢問 AI 並整理心智圖。',
    ],
    sections: [
      {
        heading: ['从稍后读到知识结构', 'From reading list to mind map', '從稍後閱讀到心智圖'],
        text: [
          '先保存网页，有空再读。Foliarc 支持 PDF、EPUB、MOBI、Markdown 和网页。把划线变成卡片，点卡片即可回到原文。读到疑问时，可以选中段落问 AI，或联网查证并查看来源。最后让 AI 提议如何把摘录整理为脑图，逐条检查后再应用。脑图可导出为 XMind、Markdown 或 OPML。',
          'Save web articles for later and read PDFs, EPUB, MOBI, Markdown, and web pages in one workspace. Turn highlights into cards that link to the original passage. Ask AI about a selection or check a claim online with sources. Review the proposed mind map before applying it, then export it as XMind, Markdown, or OPML.',
          '先把網頁存下來，有空再讀。Foliarc 支援 PDF、EPUB、MOBI、Markdown 和網頁。畫線能做成卡片，點一下就回到原文。遇到疑問時，可選取段落詢問 AI，或上網查證並查看來源。讓 AI 提出心智圖整理方案，逐張檢查後再套用。心智圖可匯出為 XMind、Markdown 或 OPML。',
        ],
      },
      {
        heading: ['平台、价格与数据', 'Platforms, pricing, and storage', '平台、價格與資料'],
        text: [
          '计划支持 macOS、iPadOS、iOS 和 Android。本地优先，阅读资料和笔记保存在你自己的设备上。上线前加入等待名单可锁定 $9.99 USD 全平台买断价，原价为 $19.99 USD。一次购买含 1 年免费更新，之后已购版本仍可继续使用。',
          'Foliarc is planned for macOS, iPadOS, iOS, and Android. Your library and notes live on your devices. Join before launch to lock in a one-time price of $9.99 USD across all platforms (regularly $19.99 USD). The purchase includes a year of updates and continued access to the version you own.',
          '計畫支援 macOS、iPadOS、iOS 和 Android。閱讀資料與筆記以本機儲存為優先。推出前加入候補名單，可鎖定 $9.99 美元全平台買斷價，原價為 $19.99 美元。買斷包含一年免費更新，之後仍可使用已購版本。',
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
    description: [
      '了解 Foliarc 的阅读和导出格式、AI 与离线功能、数据存储、早鸟买断及更新政策。',
      'Answers about Foliarc’s reading and export formats, offline use, AI, local storage, pricing, and updates.',
      '了解 Foliarc 的閱讀與匯出格式、離線使用、AI 功能、資料儲存、早鳥買斷與更新方式。',
    ],
  },
  about: {
    label: ['关于', 'About', '關於'],
    title: ['关于 Foliarc', 'About Foliarc', '關於 Foliarc'],
    description: [
      'Foliarc 相信阅读也是整理知识的过程。了解为什么我们选择本地优先与一次买断，以及如何反馈。',
      'Learn why Foliarc brings reading and knowledge-building together, keeps your library local, and charges once. Find the official feedback channel.',
      'Foliarc 相信閱讀也是整理知識的過程。了解我們為何選擇本機優先與一次買斷，以及如何提供回饋。',
    ],
    sections: [
      {
        heading: ['让读过的东西能再用上', 'Make what you read useful again', '讓讀過的內容再次派上用場'],
        text: [
          '我们把阅读、划线、笔记和脑图放在同一个工作区。摘录保留出处，日后可以重新找到，再用在写作、学习或思考里。',
          'Reading, highlights, notes, and mind maps belong in one workspace. Keep the source attached to every excerpt so you can find and use it when you write, study, or think through a problem.',
          '我們把閱讀、畫線、筆記和心智圖放進同一個工作區。摘錄保留來源，日後寫作、學習或思考時，都能找回來使用。',
        ],
      },
      {
        heading: ['本地优先，一次购买', 'Local first, pay once', '本機優先，一次買斷'],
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
    description: [
      '了解 Foliarc 等待名单收集哪些信息，以及应用如何处理本地阅读资料和 AI 请求。',
      'How Foliarc uses waitlist information and handles local reading data and optional AI requests.',
      '了解 Foliarc 候補名單收集哪些資訊，以及應用程式如何處理本機閱讀資料與 AI 請求。',
    ],
    sections: [
      {
        heading: ['早鸟等待名单', 'Early-bird waitlist', '早鳥候補名單'],
        text: [
          '加入时，我们会记录你的邮箱、页面语言、引荐页面和活动来源（如有）、国家或地区、浏览器标识及提交时间。这些信息仅用于管理等待名单、去重和发送产品上线通知。我们不出售这些信息，也不向第三方分享供其独立使用。网站和等待名单数据由 Cloudflare 托管。',
          'When you join, we record your email, page language, referrer and campaign tags if present, country or region, browser identifier, and signup time. We use these details only to manage and deduplicate the waitlist and send the product launch notice. We do not sell them or share them for use by other parties. Cloudflare hosts the website and waitlist.',
          '加入時，我們會記錄電子郵件地址、網頁語言、來源頁面與活動標記（若有）、國家或地區、瀏覽器識別資訊及提交時間。這些資訊僅用於管理候補名單、合併重複登記與發送推出通知。我們不出售資訊，也不分享給第三方供其自行使用。網站與候補名單由 Cloudflare 託管。',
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
    description: [
      'Foliarc 早鸟等待名单、$9.99 USD 全平台买断价以及 1 年免费更新和长期使用规则。',
      'Foliarc’s waitlist terms, $9.99 USD early-bird price across platforms, one year of updates, and continued access.',
      'Foliarc 早鳥候補名單、$9.99 美元全平台買斷價、一年免費更新與後續使用規則。',
    ],
    sections: [
      {
        heading: ['等待名单与早鸟价', 'Waitlist and early-bird price', '候補名單與早鳥價'],
        text: [
          '加入等待名单无需付费，也不会自动下单。上线前加入可锁定 $9.99 USD 全平台买断价，常规价格为 $19.99 USD。我们将在产品上线时通过你提交的邮箱发送购买信息。',
          'Joining the waitlist is free and does not place an order. Join before launch to lock in the one-time $9.99 USD price across all supported platforms. The regular price is $19.99 USD. We’ll send purchase details to your signup email at launch.',
          '加入候補名單免費，也不會自動下單。推出前加入可鎖定 $9.99 美元全平台買斷價，原價為 $19.99 美元。推出時，我們會將購買資訊寄到你登記的電子郵件地址。',
        ],
      },
      {
        heading: ['更新与继续使用', 'Updates and continued use', '更新與後續使用'],
        text: [
          '从购买日起包含 1 年免费更新。免费更新期结束后，已购买版本和在该期间获得的更新版本仍可继续使用，无需续费。',
          'Your purchase includes one year of updates from the purchase date. You can keep using the version you purchased and any updates you received during that year without renewing.',
          '自購買日起包含一年免費更新。期限結束後，仍可繼續使用已購版本及該期間取得的更新版本，無須續費。',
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
