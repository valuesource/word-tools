// Evening email to the site owner with tomorrow's Word Of The Day pick,
// plus a link to swap it before the morning email goes out (server only).

import crypto from 'node:crypto'
import { Resend } from 'resend'
import { getScheduled, trendLabel } from '@/lib/wordOfTheDay'

const SITE = 'https://wordunscramblr.net'

/** Token proving a swap link came from us (signed with CRON_SECRET). */
export function swapToken(featureDate, skip) {
  return crypto
    .createHmac('sha256', process.env.CRON_SECRET || '')
    .update(`${featureDate}|${skip}`)
    .digest('hex')
    .slice(0, 32)
}

export function validSwapToken(featureDate, skip, token) {
  const expected = swapToken(featureDate, skip)
  return typeof token === 'string' && token.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expected))
}

/** URL of the swap page; `skip` lists every word id already swapped out for this date. */
export function swapUrl(featureDate, skipIds) {
  const skip = skipIds.join(',')
  const q = new URLSearchParams({ date: featureDate, skip, token: swapToken(featureDate, skip) })
  return `${SITE}/api/swap-word-of-the-day?${q}`
}

export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
}

/** Emails WOTD_ADMIN_EMAIL the scheduled word for featureDate. Returns false if no address is set. */
export async function sendPickNotice(featureDate, skippedIds = []) {
  const to = process.env.WOTD_ADMIN_EMAIL
  if (!to) return false
  const scheduled = await getScheduled(featureDate)
  const word = scheduled?.daily_words
  if (!word) return false

  const source = scheduled.source === 'trending'
    ? escapeHtml(trendLabel(scheduled.trend_source, scheduled.trend_term))
    : 'No trending word qualified, so this came from your word list.'
  const link = swapUrl(featureDate, [...skippedIds, word.id])

  await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: 'WordUnscramblr <word@wordunscramblr.net>',
    to,
    subject: `Tomorrow's word (${featureDate}): ${word.word.toUpperCase()}`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111;">
        <h2>Tomorrow's Word Of The Day: ${escapeHtml(word.word.toUpperCase())}</h2>
        <p>${source}</p>
        <p><strong>Definition:</strong> ${escapeHtml(word.definition)}</p>
        <p><strong>Pronunciation:</strong> ${escapeHtml(word.pronunciation || '—')}</p>
        <p>It goes to subscribers at 7 am Central (8 am in summer).
           If you don't like it, swap it before then:</p>
        <p><a href="${link}" style="display:inline-block;padding:10px 18px;background:#111;color:#fff;text-decoration:none;border-radius:6px;">Pick a different word</a></p>
        <p style="font-size:12px;color:#666;">Do nothing to keep it.</p>
      </div>`,
  })
  return true
}
