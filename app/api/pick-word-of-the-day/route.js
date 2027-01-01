import { pickWordForDate, dateInZone, addDays } from '@/lib/wordOfTheDay'
import { sendPickNotice } from '@/lib/pickNotice'
import { clearOldCounts } from '@/lib/rateLimit'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

// Nightly (vercel.json cron): picks tomorrow's Word Of The Day from today's trending searches.
// Optional ?date=YYYY-MM-DD to (re)pick a specific day.
// Optional ?dry=1 to see what would be picked: nothing is saved and no email is sent.
export async function GET(request) {
  if (request.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const requested = new URL(request.url).searchParams.get('date')
  const featureDate = /^\d{4}-\d{2}-\d{2}$/.test(requested || '') ? requested : addDays(dateInZone(), 1)
  const dryRun = new URL(request.url).searchParams.get('dry') === '1'

  try {
    if (dryRun) return Response.json(await pickWordForDate(featureDate, { dryRun: true }))
    const result = await pickWordForDate(featureDate)
    console.log('[word-of-the-day] picked', JSON.stringify(result))
    try {
      result.noticeSent = await sendPickNotice(featureDate)
    } catch (e) {
      console.error('[word-of-the-day] pick email failed', e)
      result.noticeSent = false
    }
    // Housekeeping that rides on this nightly job: day-old usage counts (lib/rateLimit.js).
    result.usageCountsCleared = await clearOldCounts()
    return Response.json(result)
  } catch (e) {
    console.error('[word-of-the-day] pick failed', e)
    return Response.json({ error: e.message }, { status: 500 })
  }
}
