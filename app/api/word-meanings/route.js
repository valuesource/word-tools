// GET /api/word-meanings?words=cat,dog,planet
// One meaning per word from the word_meanings table (WordNet 3.0, first sense), for the
// vocabulary matching worksheet. Single words only; phrases aren't in the table.
// Response: { meanings: { cat: { partOfSpeech: 'noun', meaning: '…' } } }  (words not found are left out)

import { supabase } from '@/lib/supabase'
import { tooMany, visitorKey, withinLimit } from '@/lib/rateLimit'

const MAX_WORDS = 30
const POS_ORDER = ['noun', 'verb', 'adjective', 'adverb']
const SHORT = 120 // a gloss longer than this keeps only its first clause

/**
 * WordNet gloss -> one line for a worksheet: no leading subject label like "(physics)",
 * only the first clause of a long gloss, a capital first letter and no full stop.
 */
function forWorksheet(gloss) {
  let text = String(gloss || '')
    .replace(/^\s*\([^)]*\)\s*/, '')
    .trim()
  if (text.length > SHORT && text.includes(';')) text = text.slice(0, text.indexOf(';'))
  text = text.replace(/[\s.;:,]+$/, '')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const words = [
    ...new Set(
      (searchParams.get('words') || '')
        .toLowerCase()
        .split(',')
        .map((w) => w.trim())
        .filter((w) => /^[a-z]{2,30}$/.test(w)),
    ),
  ].slice(0, MAX_WORDS)

  if (!words.length) return Response.json({ meanings: {} })

  // Repeat lookups are answered from the CDN cache and never reach this line.
  if (!(await withinLimit('meanings', visitorKey(request)))) {
    return tooMany('That’s a lot of dictionary lookups in one hour. Please try again later, or type the meanings in.')
  }

  const { data, error } = await supabase
    .from('word_meanings')
    .select('word, part_of_speech, meaning, tag_count')
    .in('word', words)

  if (error) {
    console.error('word-meanings lookup failed:', error.message)
    return Response.json({ error: 'lookup failed' }, { status: 502 })
  }

  const best = {}
  for (const row of data || []) {
    const current = best[row.word]
    const better =
      !current ||
      row.tag_count > current.tag_count ||
      (row.tag_count === current.tag_count &&
        POS_ORDER.indexOf(row.part_of_speech) < POS_ORDER.indexOf(current.part_of_speech))
    if (better) best[row.word] = row
  }

  const meanings = Object.fromEntries(
    Object.values(best).map((r) => [r.word, { partOfSpeech: r.part_of_speech, meaning: forWorksheet(r.meaning) }]),
  )
  return Response.json({ meanings }, { headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' } })
}
