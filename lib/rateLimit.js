// Per-visitor limits for server calls, counted in Supabase (supabase/rate-limits.sql) so
// they hold across every server instance. Server only.
// If the count can't be reached, the request is let through: a limit must never
// stop a teacher because of our own outage.

import { createHash } from 'node:crypto'
import { supabaseAdmin } from '@/lib/supabaseAdmin'

export const LIMITS = {
  meanings: { max: 60, windowSeconds: 3600 }, // dictionary lookups per visitor per hour
  pdf: { max: 30, windowSeconds: 3600 }, // Teacher Pack PDFs per teacher per hour
}

/** The visitor's IP as a one-way hash, so no address is stored. */
export function visitorKey(request) {
  const h = request.headers
  const ip = h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'
  return createHash('sha256').update(`wordunscramblr:${ip}`).digest('hex').slice(0, 32)
}

/** true while `who` is within the limit for `kind`; counts this request. */
export async function withinLimit(kind, who) {
  const { max, windowSeconds } = LIMITS[kind]
  const { data, error } = await supabaseAdmin.rpc('api_rate_limit_hit', {
    p_key: `${kind}:${who}`,
    p_max: max,
    p_window_seconds: windowSeconds,
  })
  if (error) {
    console.error(`rate limit check failed (${kind}):`, error.message)
    return true
  }
  return data !== false
}

/**
 * Delete counts older than a day (the Privacy Policy promises this). Called by the nightly
 * /api/pick-word-of-the-day job. Returns how many rows went, or null if it failed.
 */
export async function clearOldCounts() {
  const cutoff = new Date(Date.now() - 86400000).toISOString()
  const { count, error } = await supabaseAdmin.from('api_rate_limits').delete({ count: 'exact' }).lt('window_start', cutoff)
  if (error) {
    console.error('clearing old usage counts failed:', error.message)
    return null
  }
  return count
}

/** The 429 response, never cached (the meanings route is otherwise cached by the CDN). */
export function tooMany(message) {
  return Response.json({ error: message }, { status: 429, headers: { 'Cache-Control': 'no-store', 'Retry-After': '3600' } })
}
