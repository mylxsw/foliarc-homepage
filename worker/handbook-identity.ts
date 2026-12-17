export async function sealClaimEmail(email: string, recipient: string, secret: string | undefined) {
  if (!secret || !/^[0-9a-f]{64}$/.test(secret)) throw new Error('Missing handbook email encryption key')
  const bytes = Uint8Array.from(secret.match(/../g)!, hex => Number.parseInt(hex, 16))
  const key = await crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt'])
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const encoder = new TextEncoder()
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: encoder.encode(recipient) },
    key,
    encoder.encode(email),
  )
  const encode = (value: Uint8Array) => btoa(String.fromCharCode(...value))
  return encode(iv) + '.' + encode(new Uint8Array(ciphertext))
}
