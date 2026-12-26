// Server-only helpers for the Teacher Pack API routes. Never import from a client component.
//
// A teacher is identified by the Supabase access token the browser sends in the
// Authorization header ("Bearer <token>"). Membership is read with the service key from
// teacher_pack_members, which only the Stripe webhook writes.

import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { isActiveMembership } from './config'

/** The signed-in Supabase user, or null. */
export async function getUser(request) {
  const header = request.headers.get('authorization') || ''
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : ''
  if (!token) return null
  const { data, error } = await supabaseAdmin.auth.getUser(token)
  if (error || !data?.user) return null
  return data.user
}

export async function getMembership(userId) {
  const { data, error } = await supabaseAdmin
    .from('teacher_pack_members')
    .select('user_id, status, current_period_end, cancel_at_period_end, stripe_customer_id, stripe_subscription_id')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) {
    console.error('teacher_pack_members lookup failed:', error.message)
    throw new Error('membership lookup failed')
  }
  return data
}

/** { user, membership, active } or a Response to return (401 when signed out). */
export async function requireUser(request) {
  const user = await getUser(request)
  if (!user) return { response: Response.json({ error: 'Please sign in first.' }, { status: 401 }) }
  const membership = await getMembership(user.id)
  return { user, membership, active: isActiveMembership(membership) }
}

/** Where to send people back to: this site, or the preview/local address the request came from. */
export function siteOrigin(request) {
  const origin = request.headers.get('origin')
  if (origin && /^https?:\/\/(localhost(:\d+)?|[a-z0-9-]+\.vercel\.app|(www\.)?wordunscramblr\.net)$/.test(origin)) {
    return origin
  }
  return 'https://wordunscramblr.net'
}

/** Writes a Stripe subscription into teacher_pack_members (service key; RLS doesn't apply). */
export async function saveSubscription(userId, subscription) {
  const item = subscription.items?.data?.[0]
  // Since Stripe API 2025-03-31 the period end lives on the subscription item.
  const periodEnd = item?.current_period_end ?? subscription.current_period_end ?? null
  const customer = typeof subscription.customer === 'string' ? subscription.customer : subscription.customer?.id
  const row = {
    user_id: userId,
    stripe_customer_id: customer || null,
    stripe_subscription_id: subscription.id,
    status: subscription.status,
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
    cancel_at_period_end: Boolean(subscription.cancel_at_period_end || subscription.cancel_at),
    updated_at: new Date().toISOString(),
  }
  const { error } = await supabaseAdmin.from('teacher_pack_members').upsert(row, { onConflict: 'user_id' })
  if (error) throw new Error(`teacher_pack_members upsert failed: ${error.message}`)
  return row
}
