// GET /api/teacher-pack/status: is the signed-in teacher's Teacher Pack on?
// Signed out: { signedIn: false }. Never cached: it's different for every teacher.

import { getMembership, getUser } from '@/lib/teacherPack/server'
import { isActiveMembership } from '@/lib/teacherPack/config'
import { stripeConfigured } from '@/lib/teacherPack/stripe'

export const dynamic = 'force-dynamic'

export async function GET(request) {
  const headers = { 'Cache-Control': 'private, no-store' }
  const user = await getUser(request)
  if (!user) return Response.json({ signedIn: false, configured: stripeConfigured() }, { headers })
  try {
    const m = await getMembership(user.id)
    return Response.json(
      {
        signedIn: true,
        email: user.email,
        active: isActiveMembership(m),
        status: m?.status || null,
        currentPeriodEnd: m?.current_period_end || null,
        cancelAtPeriodEnd: Boolean(m?.cancel_at_period_end),
        hasBilling: Boolean(m?.stripe_customer_id),
        configured: stripeConfigured(),
      },
      { headers },
    )
  } catch {
    return Response.json({ error: 'Your Teacher Pack status couldn’t be checked. Try again in a minute.' }, { status: 503, headers })
  }
}
