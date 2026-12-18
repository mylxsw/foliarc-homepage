// Content for the handbook page. Source: 88-page edition, SHA256 8c5cf7b9…4ca2 (TOC pp. 4–6).
// Index 0 = zh-CN, 1 = en, 2 = zh-TW (same order as src/lib/pages.ts `localize`).
export const book = {
  pages: 88,
  size: '13.7 MB',
  parts: [
    { n: 'I', en: 'PATTERNS', name: ['模式', 'Patterns', '模式'], page: 7, chapters: [
      { no: '01', title: 'Building effective agents', page: 8, rec: true, sub: ['构建高效 Agent：简单、可组合的模式胜过复杂框架', 'Simple, composable patterns beat complex frameworks', '打造高效 Agent：簡單、可組合的模式勝過複雜框架'] },
      { no: '02', title: 'How we built our multi-agent research system', page: 12, sub: ['多 Agent 研究系统：Orchestrator-worker 架构的生产化经验', 'Running an orchestrator-worker architecture in production', '多 Agent 研究系統：Orchestrator-worker 架構的生產化經驗'] },
      { no: '03', title: 'Effective context engineering for AI agents', page: 16, rec: true, sub: ['上下文工程：在有限的注意力预算中策展高信号 token', 'Curating high-signal tokens within a limited attention budget', '上下文工程：在有限的注意力預算中策展高訊號 token'] },
      { no: '04', title: 'Contextual Retrieval', page: 20, sub: ['上下文检索：让 RAG 的检索失败率大幅下降', 'Sharply reducing RAG retrieval failures', '上下文檢索：讓 RAG 的檢索失敗率大幅下降'] },
    ] },
    { n: 'II', en: 'TOOLS', name: ['工具', 'Tools', '工具'], page: 23, chapters: [
      { no: '05', title: 'Writing effective tools for AI agents — with AI agents', page: 24, sub: ['为 Agent 编写高效工具：以评估驱动、与 Agent 协作迭代', 'Evaluation-driven tool design, iterated together with agents', '為 Agent 撰寫高效工具：以評估驅動、與 Agent 協作迭代'] },
      { no: '06', title: 'Introducing advanced tool use', page: 28, sub: ['高级工具使用：Tool Search、Programmatic Tool Calling 与 Tool Use Examples', 'Tool Search, Programmatic Tool Calling, and Tool Use Examples', '進階工具使用：Tool Search、Programmatic Tool Calling 與 Tool Use Examples'] },
      { no: '07', title: 'Code execution with MCP', page: 32, rec: true, sub: ['用代码执行调用 MCP：按需加载工具、在执行环境中处理数据', 'Load tools on demand and process data inside the execution environment', '用程式碼執行呼叫 MCP：按需載入工具、在執行環境中處理資料'] },
      { no: '08', title: 'Equipping agents for the real world with Agent Skills', page: 35, sub: ['Agent Skills：用文件夹封装可组合、可移植的专业知识', 'Packaging composable, portable expertise as folders', 'Agent Skills：用資料夾封裝可組合、可攜的專業知識'] },
    ] },
    { n: 'III', en: 'HARNESSES', name: ['运行框架', 'Harnesses', '運行框架'], page: 39, chapters: [
      { no: '09', title: 'Effective harnesses for long-running agents', page: 40, sub: ['长程 Agent 的运行框架：Initializer + Coding Agent 跨上下文持续推进', 'An initializer and a coding agent that keep going across context windows', '長程 Agent 的運行框架：Initializer + Coding Agent 跨上下文持續推進'] },
      { no: '10', title: 'Harness design for long-running application development', page: 43, sub: ['面向长程应用开发的 Harness 设计：Planner、Generator、Evaluator 三 Agent 架构', 'A three-agent design: planner, generator, and evaluator', '面向長程應用開發的 Harness 設計：Planner、Generator、Evaluator 三 Agent 架構'] },
      { no: '11', title: 'Scaling Managed Agents with stable interfaces', page: 48, sub: ['用稳定接口扩展 Managed Agents：把“大脑”与“双手”解耦', 'Decoupling the “brain” from the “hands”', '用穩定介面擴展 Managed Agents：把「大腦」與「雙手」解耦'] },
      { no: '12', title: 'Demystifying evals for AI agents', page: 52, sub: ['揭秘 Agent 评估：评分器、非确定性与从 0 到 1 的路线图', 'Graders, nondeterminism, and a roadmap from zero to one', '揭密 Agent 評估：評分器、非確定性與從 0 到 1 的路線圖'] },
    ] },
    { n: 'IV', en: 'SAFETY', name: ['安全', 'Safety', '安全'], page: 57, chapters: [
      { no: '13', title: 'Making Claude Code safer and more autonomous with sandboxing', page: 58, sub: ['用沙箱让 Claude Code 更安全、更自主', 'Sandboxing for a safer, more autonomous Claude Code', '用沙箱讓 Claude Code 更安全、更自主'] },
      { no: '14', title: 'How we built Claude Code auto mode', page: 61, sub: ['Claude Code auto mode：把审批交给基于模型的分类器', 'Handing approvals to a model-based classifier', 'Claude Code auto mode：把審批交給基於模型的分類器'] },
      { no: '15', title: 'How we contain Claude across products', page: 65, sub: ['如何在各产品中约束 Claude：环境层的三种隔离模式', 'Three isolation patterns at the environment layer', '如何在各產品中約束 Claude：環境層的三種隔離模式'] },
      { no: '16', title: 'Confidential Inference via Trusted Virtual Machines', page: 69, sub: ['基于可信虚拟机的机密推理：让敏感数据只在可验证环境中解密', 'Decrypting sensitive data only inside verifiable environments', '基於可信虛擬機的機密推理：讓敏感資料只在可驗證環境中解密'] },
    ] },
    { n: 'V', en: 'AT SCALE', name: ['大规模实践', 'At scale', '大規模實踐'], page: 72, chapters: [
      { no: '17', title: 'Quantifying infrastructure noise in agentic coding evals', page: 73, sub: ['Agent 编码评估中的基础设施噪声：资源配置如何左右跑分', 'How resource settings sway agentic coding scores', 'Agent 編碼評估中的基礎設施雜訊：資源配置如何左右跑分'] },
      { no: '18', title: 'Building a C compiler with a team of parallel Claudes', page: 76, sub: ['16 个并行 Claude 写出 C 编译器：自主 Agent 团队的 harness 设计', '16 parallel Claudes write a C compiler: harness design for an agent team', '16 個並行 Claude 寫出 C 編譯器：自主 Agent 團隊的 harness 設計'] },
      { no: '19', title: 'Migrating our Messages API to Rust', page: 79, sub: ['把 Messages API 迁移到 Rust：用生产系统本身作为验证器', 'Using the production system itself as the verifier', '把 Messages API 遷移到 Rust：用生產系統本身作為驗證器'] },
      { no: '20', title: 'Redesigning source control for AI agents at Anthropic', page: 83, sub: ['为 AI Agent 重新设计源代码管理：自研版本控制系统 Scion', 'Scion, an in-house version control system built for agents', '為 AI Agent 重新設計原始碼管理：自研版本控制系統 Scion'] },
    ] },
  ],
  gallery: [
    { page: 8, ch: '01', cap: ['每章先给核心要点，再展开机制与数据', 'Every chapter opens with key takeaways', '每章先給核心重點，再展開機制與數據'] },
    { page: 13, ch: '02', cap: ['多 Agent 研究系统的架构与完整流程', 'Architecture of the multi-agent research system', '多 Agent 研究系統的架構與完整流程'] },
    { page: 18, ch: '03', cap: ['系统提示词的校准：过细、过泛与恰到好处', 'Calibrating a system prompt: too specific, too vague, just right', '系統提示詞的校準：過細、過泛與恰到好處'] },
    { page: 22, ch: '04', cap: ['检索失败率从 5.7% 降到 1.9%', 'Retrieval failures drop from 5.7% to 1.9%', '檢索失敗率從 5.7% 降到 1.9%'] },
    { page: 43, ch: '10', cap: ['Planner、Generator、Evaluator 三 Agent 架构', 'The planner, generator, and evaluator architecture', 'Planner、Generator、Evaluator 三 Agent 架構'] },
    { page: 81, ch: '19', cap: ['迁移 Rust 时的三层验证循环', 'Three verification loops behind the Rust migration', '遷移 Rust 時的三層驗證循環'] },
  ],
} as const

export const handbookCopy = {
  eyebrow: ['免费电子书', 'Free ebook', '免費電子書'],
  meta: ['PDF · 88 页 · 简体中文', 'PDF · 88 pages · Simplified Chinese', 'PDF · 88 頁 · 簡體中文'],
  titleZh: ['工程实践手册', 'Engineering Handbook', '工程實踐手冊'],
  lead: ['20 个主题、5 个部分，从 Agent 模式、工具设计、运行框架、安全边界讲到大规模工程实践。', '20 topics in 5 parts, from agent patterns and tool design to harnesses, safety boundaries, and engineering at scale.', '20 個主題、5 個部分，從 Agent 模式、工具設計、運行框架、安全邊界講到大規模工程實踐。'],
  placeholder: ['输入你的邮箱', 'Your email address', '輸入電子郵件地址'],
  emailLabel: ['邮箱地址', 'Email address', '電子郵件地址'],
  cta: ['发送下载链接', 'Email me the PDF', '寄送下載連結'],
  sending: ['正在发送…', 'Sending…', '寄送中⋯'],
  tocTitle: ['目录', 'Contents', '目錄'],
  tocNote: ['', 'Titles translated for you. The book itself is in Simplified Chinese.', ''],
  rec: ['入门推荐', 'Start here', '入門推薦'],
  preface: ['前言与阅读路径', 'Preface and reading path', '前言與閱讀路徑'],
  closing: ['结语：贯穿全书的工程主线', 'Closing: the threads that run through the book', '結語：貫穿全書的工程主線'],
  chapters: ['{n} 章', '{n} chapters', '{n} 章'],
  pagesTitle: ['翻几页看看', 'Look inside', '翻幾頁看看'],
  pageN: ['第 {n} 页', 'Page {n}', '第 {n} 頁'],
  chN: ['第 {n} 章', 'Chapter {n}', '第 {n} 章'],
  cover: ['封面', 'Cover', '封面'],
  prev: ['上一页', 'Previous', '上一頁'], next: ['下一页', 'Next', '下一頁'], close: ['关闭', 'Close', '關閉'],
  lbCta: ['领取完整 PDF', 'Get the full PDF', '領取完整 PDF'],
  openCover: ['查看封面大图', 'View the cover', '查看封面大圖'],
  fcTitle: ['读完之后，用 Foliarc 把它变成自己的', 'Read it, then make it yours in Foliarc', '讀完之後，用 Foliarc 把它變成自己的'],
  fcMore: ['了解 Foliarc →', 'Learn about Foliarc →', '了解 Foliarc →'],
  priceSub: ['上线前预约，锁定首发价 · 含 1 年更新', 'Join before launch to lock in the price · 1 year of updates', '推出前預約，鎖定首發價 · 含一年更新'],
  dlBtn: ['下载 PDF · 13.7 MB', 'Download PDF · 13.7 MB', '下載 PDF · 13.7 MB'],
} as const
