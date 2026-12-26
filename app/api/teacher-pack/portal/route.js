// POST /api/teacher-pack/portal: opens Stripe's billing page (cancel, change card, receipts).

import { requireUser, siteOrigin } from '@/lib/teacherPack/server'
import { getStripe } from '@/lib/teacherPack/stripe'

export const dynamic = 'force-dynamic'

export async function POST(request) {
  const { membership, response } = await requireUser(request)
  if (response) return response
  if (!membership?.stripe_customer_id) {
    return Response.json({ error: 'There’s no billing to manage yet.' }, { status: 404 })
  }
  try {
    const session = await getStripe().billingPortal.sessions.create({
      customer: membership.stripe_customer_id,
      return_url: `${siteOrigin(request)}/account`,
    })
    return Response.json({ url: session.url })
  } catch (err) {
    console.error('Stripe billing portal failed:', err.message)
    return Response.json({ error: 'The billing page couldn’t be opened. Please try again.' }, { status: 502 })
  }
}
