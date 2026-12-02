/** Shared by the Worker and the browser form so both judge an email the same way. */

const EMAIL_RE =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z]{2,}$/

/** Trim, remove zero-width characters, lower-case. Returns '' for non-strings. */
export function normalizeEmail(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value
    .normalize('NFKC')
    .replace(/[​-‍﻿]/g, '')
    .trim()
    .toLowerCase()
}

export function isValidEmail(email: string): boolean {
  if (email.length < 6 || email.length > 254) return false
  const [local] = email.split('@')
  if (!local || local.length > 64 || local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false
  return EMAIL_RE.test(email)
}
