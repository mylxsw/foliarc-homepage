import { type Language } from '../src/lib/routes'

const copy = {
  'zh-CN': {
    subject: '你的手册可以下载了',
    title: 'Anthropic AI Agent 工程实践手册',
    intro: '完整的中文手册已经准备好。点下面的按钮就能下载。',
    button: '下载手册',
    note: '这个链接 7 天内可以反复打开和下载。过期后回到官网，用原来的邮箱再领一次即可。',
  },
  'zh-TW': {
    subject: '你的手冊可以下載了',
    title: 'Anthropic AI Agent 工程實踐手冊',
    intro: '完整的中文手冊已經準備好。點下面的按鈕就能下載。',
    button: '下載手冊',
    note: '這個連結 7 天內可以反覆打開和下載。過期後回到官網，用原來的信箱再領一次即可。',
  },
  en: {
    subject: 'Your handbook is ready',
    title: 'Anthropic AI Agent Engineering Handbook',
    intro: 'The full handbook, in Chinese, is ready. Use the button below to download it.',
    button: 'Download the handbook',
    note: 'This link stays open for 7 days, and you can download again from it. After that, go back to the site and request it again with the same email.',
  },
} satisfies Record<Language, { subject: string, title: string, intro: string, button: string, note: string }>

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

export function handbookMessage(language: Language, link: string) {
  const text = copy[language]
  const safeLink = escapeHtml(link)
  const html = `<!DOCTYPE html>
<html lang="${language === 'en' ? 'en' : language === 'zh-TW' ? 'zh-Hant' : 'zh-Hans'}">
<head><meta charset="utf-8" /></head>
<body style="margin:0;background:#f6f4f0;color:#1d1d1f;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Noto Sans CJK SC',sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(text.intro)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f4f0;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:20px;padding:32px 28px;">
        <tr><td>
          <img src="https://foliarc.app/foliarc-icon.png" width="36" height="36" alt="Foliarc" style="display:block;border:0;border-radius:8px;" />
          <p style="margin:18px 0 0;font-size:13px;letter-spacing:.04em;color:#6e6e73;">FOLIARC</p>
          <h1 style="margin:8px 0 0;font-size:24px;line-height:1.35;font-weight:700;">${escapeHtml(text.title)}</h1>
          <p style="margin:14px 0 0;font-size:16px;line-height:1.6;color:#3a3a3c;">${escapeHtml(text.intro)}</p>
          <p style="margin:24px 0 0;">
            <a href="${safeLink}" style="display:inline-block;background:#b8461f;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;line-height:44px;padding:0 22px;border-radius:999px;">${escapeHtml(text.button)}</a>
          </p>
          <p style="margin:22px 0 0;font-size:13px;line-height:1.6;color:#6e6e73;">${escapeHtml(text.note)}</p>
        </td></tr>
      </table>
      <p style="margin:16px 0 0;font-size:12px;color:#8e8e93;">Foliarc · <a href="https://foliarc.app" style="color:#8e8e93;">foliarc.app</a></p>
    </td></tr>
  </table>
</body>
</html>`
  const plain = `${text.subject}\n\n${text.title}\n\n${text.intro}\n\n${text.button}\n${link}\n\n${text.note}\n\nFoliarc\nhttps://foliarc.app\n`
  return { subject: text.subject, html, text: plain }
}

export type HandbookMailer = (message: {
  email: string
  language: Language
  link: string
  id: string
}) => Promise<boolean>

export function resendMailer(apiKey: string, from: string): HandbookMailer {
  return async ({ email, language, link, id }) => {
    const message = handbookMessage(language, link)
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `foliarc-handbook/${id}`,
      },
      body: JSON.stringify({
        from, to: [email], subject: message.subject, html: message.html, text: message.text,
        reply_to: 'hello@foliarc.app',
      }),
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
