import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'

registerHooks({
  resolve(specifier, context, next) {
    return next(specifier === '../../worker/email' ? specifier + '.ts' : specifier, context)
  },
})
const { matchesWaitlistReceipt } = await import('../src/lib/waitlist-receipt.ts')

const remembered = 'test@example.co'
const claim = 'reader@example.test'

// Editing an address, including an exact prefix match with a remembered
// address, produces no confirmed submission to feed into receipt matching.
for (const draft of ['test@example.c', 'test@example.co', 'test@example.com']) {
  assert.equal(matchesWaitlistReceipt(remembered, claim, ''), false, draft)
}
assert.equal(matchesWaitlistReceipt(remembered, ' TEST@EXAMPLE.CO ', ''), true)
assert.equal(matchesWaitlistReceipt('test@example.com', claim, 'TEST@EXAMPLE.COM'), true)
assert.equal(matchesWaitlistReceipt(remembered, claim, 'test@example.com'), false)
assert.equal(matchesWaitlistReceipt(remembered, undefined, ''), true)
assert.equal(matchesWaitlistReceipt('', '', ''), false)
console.log('PASS: waitlist receipt requires the current claim or an accepted submission, never an editing prefix')
