import { type Language } from '../src/lib/routes'

const copy = {
  'zh-CN': [
    '领取《Anthropic AI Agent 工程实践手册》',
    '打开 Foliarc 官网领取页，点击下载即可获得完整的中文手册。链接有效期为 24 小时。过期后可在官网重新领取。',
  ],
  'zh-TW': [
    '領取《Anthropic AI Agent 工程實踐手冊》',
    '開啟 Foliarc 官網領取頁，點擊下載即可取得完整的中文手冊。連結有效期為 24 小時。過期後可在官網重新領取。',
  ],
  en: [
    'Download the Anthropic AI Agent Engineering Handbook',
    'Open the Foliarc download page and choose Download to get the full handbook in Chinese. The link expires in 24 hours. You can request a new link from the site.',
  ],
} satisfies Record<Language, [string, string]>

export type HandbookMailer = (message: {
  email: string
  language: Language
  link: string
  id: string
}) => Promise<boolean>

export function resendMailer(apiKey: string, from: string): HandbookMailer {
  return async ({ email, language, link, id }) => {
    const [subject, instructions] = copy[language]
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `foliarc-handbook/${id}`,
      },
      body: JSON.stringify({ from, to: [email], subject, text: instructions + '\n\n' + link }),
      redirect: 'manual',
      signal: AbortSignal.timeout(5000),
    })

    // The API returning an ID means the provider accepted the message.
    if (!response.ok) {
      await response.body?.cancel()
      return false
    }
    const data = await response.json<{ id?: unknown }>()
    return typeof data.id === 'string' && data.id.length > 0
  }
}
