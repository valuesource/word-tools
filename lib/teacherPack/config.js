// Teacher Pack settings, shared by the pages, the API routes and the self-test.
//
// Price: decided by the owner Dec 26, 2026: $4.99 a year, one plan. The amount shown on the site
// comes from here; the amount charged comes from the Stripe price whose ID is in
// STRIPE_PRICE_YEARLY. Change both together.
// A monthly plan could be added later as a second Stripe price (STRIPE_PRICE_MONTHLY) and a
// second button, but at $4.99 a year anything over about 42 cents a month costs more.

export const PRICE_YEARLY_CENTS = 499
export const PRICE_YEARLY_LABEL = '$4.99'

export const MAX_VERSIONS = 30 // versions in one PDF
export const MAX_LISTS = 200 // saved word lists per teacher (also enforced in supabase/teacher-pack.sql)
export const MAX_LIST_NAME = 80
export const MAX_LIST_TEXT = 4000

/** Stripe subscription statuses that count as "the Teacher Pack is on". */
export const ACTIVE_STATUSES = ['active', 'trialing', 'past_due']

/**
 * Is this membership row on right now? past_due keeps access while Stripe retries the card;
 * a period end in the past switches it off even if a webhook was missed.
 */
export function isActiveMembership(row, now = Date.now()) {
  if (!row || !ACTIVE_STATUSES.includes(row.status)) return false
  if (!row.current_period_end) return true
  return new Date(row.current_period_end).getTime() > now
}

export const SITE_URL = 'https://wordunscramblr.net'
export const SITE_LINE = 'Made free at wordunscramblr.net'

/** Seed for version k (1-based). Version 1 is the seed on screen, so it matches what the teacher sees. */
export function versionSeed(seed, k) {
  return k === 1 ? seed >>> 0 : (Math.imul((seed >>> 0) ^ 0x9e3779b9, k * 2654435761) + k) >>> 0
}
