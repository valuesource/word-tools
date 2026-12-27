// POST /api/teacher-pack/checkout: opens Stripe Checkout for the yearly Teacher Pack.
// Returns { url } to send the teacher to. The pack is switched on by the Stripe webhook,
// not here: the success page only says thank you and waits for it.

import { requireUser, siteOrigin } from '@/lib/teacherPack/server'
import { getStripe, stripeConfigured, yearlyPriceId } from '@/lib/teacherPack/stripe'

export const dynamic = 'force-dynamic'

export async function POST(request) {
  const { user, membership, active, response } = await requireUser(request)
  if (response) return response
  if (active) return Response.json({ error: 'Your Teacher Pack is already on.' }, { status: 409 })
  if (!stripeConfigured()) {
    return Response.json({ error: 'Payments aren’t set up yet. Please try again later.' }, { status: 503 })
  }

  const origin = siteOrigin(request)
  try {
    const session = await getStripe().checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price: yearlyPriceId(), quantity: 1 }],
      client_reference_id: user.id,
      // Reuse the Stripe customer from an earlier, ended subscription so receipts stay together.
      ...(membership?.stripe_customer_id ? { customer: membership.stripe_customer_id } : { customer_email: user.email }),
      subscription_data: { metadata: { user_id: user.id } },
      metadata: { user_id: user.id },
      success_url: `${origin}/account?welcome=1`,
      cancel_url: `${origin}/teacher-pack`,
    })
    return Response.json({ url: session.url })
  } catch (err) {
    console.error('Stripe checkout failed:', err.message)
    return Response.json({ error: 'Checkout couldn’t be opened. Please try again.' }, { status: 502 })
  }
}
