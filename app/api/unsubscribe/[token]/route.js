import { supabaseAdmin } from '@/lib/supabaseAdmin'

// POST only, so link scanners and prefetchers that open the email link can't
// unsubscribe anyone. Used by the confirm button on /unsubscribe/[token] and by
// mail apps' one-click "Unsubscribe" (RFC 8058, List-Unsubscribe-Post).
export async function POST(request, { params }) {
  const { token } = await params

  const { error } = await supabaseAdmin
    .from('word_of_day_subscribers')
    .update({ unsubscribed_at: new Date().toISOString() })
    .eq('unsubscribe_token', token)
    .is('unsubscribed_at', null)

  const body = await request.text().catch(() => '')
  if (body.includes('List-Unsubscribe=One-Click')) {
    return new Response(error ? 'Error' : 'Unsubscribed', { status: error ? 500 : 200 })
  }

  const url = new URL(`/unsubscribe/${encodeURIComponent(token)}`, request.url)
  url.searchParams.set(error ? 'error' : 'done', '1')
  return Response.redirect(url, 303)
}
