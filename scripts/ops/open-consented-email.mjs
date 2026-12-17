// Pipe the JSON rows returned by handbook-consented-claims.sql to stdin.
const secret = process.env.HANDBOOK_EMAIL_KEY
if (!secret || !/^[0-9a-f]{64}$/.test(secret)) throw new Error('Missing handbook email encryption key')
let input = ''
for await (const chunk of process.stdin) input += chunk
const rows = JSON.parse(input)
const key = await crypto.subtle.importKey('raw', Buffer.from(secret, 'hex'), 'AES-GCM', false, ['decrypt'])
for (const { recipient_hash, email_encrypted, ...counts } of rows) {
  const [iv, ciphertext] = email_encrypted.split('.').map(value => Buffer.from(value, 'base64'))
  const plaintext = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv, additionalData: Buffer.from(recipient_hash) },
    key,
    ciphertext,
  )
  process.stdout.write(JSON.stringify({ email: new TextDecoder().decode(plaintext), ...counts }) + '\n')
}
