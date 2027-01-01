import { pickWordForDate, getScheduled, dateInZone, trendLabel } from '@/lib/wordOfTheDay'
import { validSwapToken, swapUrl, escapeHtml } from '@/lib/pickNotice'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

// Linked from the evening pick email. GET shows a confirm button (so link
// scanners can't swap the word by visiting it); POST does the swap.

function page(body, status = 200) {
  return new Response(
    `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
     <title>Swap Word Of The Day</title></head>
     <body style="font-family:Arial,sans-serif;line-height:1.6;color:#111;max-width:560px;margin:40px auto;padding:0 16px;">${body}</body></html>`,
    { status, headers: { 'content-type': 'text/html; charset=utf-8' } },
  )
}

function readParams(params) {
  const date = params.get('date') || ''
  const skip = params.get('skip') || ''
  const token = params.get('token') || ''
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^[\d,]*$/.test(skip)) return null
  if (!validSwapToken(date, skip, token)) return null
  return { date, skip, token, skipIds: skip.split(',').filter(Boolean).map(Number) }
}

function tooLate(date) {
  return date <= dateInZone()
}

export async function GET(request) {
  const p = readParams(new URL(request.url).searchParams)
  if (!p) return page('<p>This link is not valid.</p>', 400)
  if (tooLate(p.date)) return page(`<p>The word for ${p.date} has already gone out, so it can't be swapped.</p>`)

  const scheduled = await getScheduled(p.date)
  const current = scheduled?.daily_words?.word || '(none)'
  const action = `/api/swap-word-of-the-day?${new URLSearchParams({ date: p.date, skip: p.skip, token: p.token })}`
  return page(`
    <h2>Swap the word for ${p.date}?</h2>
    <p>Currently scheduled: <strong>${escapeHtml(current.toUpperCase())}</strong></p>
    <form method="post" action="${escapeHtml(action)}">
      <button type="submit" style="padding:10px 18px;background:#111;color:#fff;border:0;border-radius:6px;font-size:16px;cursor:pointer;">Pick a different word</button>
    </form>`)
}

export async function POST(request) {
  const p = readParams(new URL(request.url).searchParams)
  if (!p) return page('<p>This link is not valid.</p>', 400)
  if (tooLate(p.date)) return page(`<p>The word for ${p.date} has already gone out, so it can't be swapped.</p>`)

  try {
    const result = await pickWordForDate(p.date, { excludeIds: p.skipIds })
    console.log('[word-of-the-day] swapped', JSON.stringify(result))
    const scheduled = await getScheduled(p.date)
    const w = scheduled.daily_words
    const why = result.source === 'trending'
      ? escapeHtml(trendLabel(result.trendSource, result.trend))
      : 'From your word list (no other trending word qualified).'
    return page(`
      <h2>New word for ${p.date}: ${escapeHtml(w.word.toUpperCase())}</h2>
      <p>${why}</p>
      <p><strong>Definition:</strong> ${escapeHtml(w.definition)}</p>
      <p>Still not right? <a href="${swapUrl(p.date, [...p.skipIds, w.id])}">Pick another</a></p>`)
  } catch (e) {
    console.error('[word-of-the-day] swap failed', e)
    return page(`<p>Couldn't swap the word: ${escapeHtml(e.message)}</p>`, 500)
  }
}
