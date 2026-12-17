import { normalizeEmail } from '../../worker/email'

export function matchesWaitlistReceipt(storedEmail: string, claimEmail: string | undefined, confirmedEmail: string) {
  if (claimEmail === undefined) return true
  const stored = normalizeEmail(storedEmail)
  return !!stored && (stored === normalizeEmail(claimEmail) || stored === normalizeEmail(confirmedEmail))
}
