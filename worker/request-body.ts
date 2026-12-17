export type Json = Record<string, unknown>

const MAX_BODY_BYTES = 4 * 1024

export async function readBody(request: Request): Promise<Json | null> {
  const declared = Number(request.headers.get('Content-Length') ?? 0)
  if (declared > MAX_BODY_BYTES) return null
  const reader = request.body?.getReader()
  const decoder = new TextDecoder()
  let text = ''
  let bytes = 0
  if (reader) {
    try {
      for (;;) {
        const { value, done } = await reader.read()
        if (done) break
        bytes += value.byteLength
        if (bytes > MAX_BODY_BYTES) {
          await reader.cancel()
          return null
        }
        text += decoder.decode(value, { stream: true })
      }
      text += decoder.decode()
    } catch {
      return null
    } finally {
      reader.releaseLock()
    }
  }
  const type = request.headers.get('Content-Type') ?? ''
  try {
    if (type.includes('application/x-www-form-urlencoded')) {
      return Object.fromEntries(new URLSearchParams(text))
    }
    const parsed: unknown = JSON.parse(text || '{}')
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Json) : null
  } catch {
    return null
  }
}
