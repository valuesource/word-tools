// POST /api/stripe-webhook: Stripe tells us when a Teacher Pack starts, renews, changes or ends.
// Only events signed with STRIPE_WEBHOOK_SECRET are accepted, and they're the only thing that
// writes teacher_pack_members. Events: checkout.session.completed,
// customer.subscription.created / .updated / .deleted.
//
// Each event fetches the subscription fresh from Stripe and saves its current state, so events
// arriving late or twice can't leave an old status behind.

import { getStripe, webhookSecret } from '@/lib/teacherPack/stripe'
import { saveSubscription } from '@/lib/teacherPack/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'

export const dynamic = 'force-dynamic'

async function userForSubscription(sub) {
  if (sub.metadata?.user_id) return sub.metadata.user_id
  const customer = typeof sub.customer === 'string' ? sub.customer : sub.customer?.id
  if (!customer) return null
  const { data } = await supabaseAdmin
    .from('teacher_pack_members')
    .select('user_id')
    .eq('stripe_customer_id', customer)
    .maybeSingle()
  return data?.user_id || null
}

export async function POST(request) {
  const secret = webhookSecret()
  if (!secret || !process.env.STRIPE_SECRET_KEY) {
    console.error('stripe-webhook: STRIPE_WEBHOOK_SECRET or STRIPE_SECRET_KEY is not set')
    return Response.json({ error: 'not configured' }, { status: 500 })
  }

  const stripe = getStripe()
  let event
  try {
    event = stripe.webhooks.constructEvent(await request.text(), request.headers.get('stripe-signature') || '', secret)
  } catch (err) {
    console.warn('stripe-webhook: bad signature:', err.message)
    return Response.json({ error: 'bad signature' }, { status: 400 })
  }

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object
      if (session.mode === 'subscription' && session.subscription) {
        const userId = session.client_reference_id || session.metadata?.user_id
        if (!userId) {
          console.error('stripe-webhook: checkout session without a user id', session.id)
        } else {
          const subId = typeof session.subscription === 'string' ? session.subscription : session.subscription.id
          await saveSubscription(userId, await stripe.subscriptions.retrieve(subId))
        }
      }
    } else if (event.type.startsWith('customer.subscription.')) {
      const sub = event.data.object
      const userId = await userForSubscription(sub)
      if (!userId) {
        console.warn('stripe-webhook: no teacher for subscription', sub.id)
      } else {
        const current = event.type === 'customer.subscription.deleted' ? sub : await stripe.subscriptions.retrieve(sub.id)
        await saveSubscription(userId, current)
      }
    }
  } catch (err) {
    // A 500 makes Stripe send the event again later.
    console.error('stripe-webhook: failed to save', event.type, err.message)
    return Response.json({ error: 'save failed' }, { status: 500 })
  }

  return Response.json({ received: true })
}
