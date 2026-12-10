// Word Of The Day scheduling (server only).
//
// Each night /api/pick-word-of-the-day reads Google's daily trending searches
// (and the news headlines attached to them), finds the most-used real word,
// adds it to daily_words if it is new, and schedules it for the next day.
// Rules: a word is never featured if it was featured in the last 30 days
// (which also rules out back-to-back repeats). If no trending word qualifies,
// a word from daily_words that hasn't run in 30 days is used instead.

import { supabaseAdmin } from '@/lib/supabaseAdmin'

export const TIME_ZONE = 'America/Chicago'
export const REPEAT_GAP_DAYS = 30

const TRENDS_FEEDS = ['https://trends.google.com/trending/rss?geo=US']
const DICTIONARY_API = 'https://api.dictionaryapi.dev/api/v2/entries/en/'
const MAX_COMMON_FREQUENCY = 200000 // skip everyday words like "with", "have", "said"
const MIN_LENGTH = 4
const MAX_LENGTH = 12

const STOPWORDS = new Set(`
about above after again against also always another anyone around back been before being below between both
came cannot come could does doing done down during each even ever every first from further gets give going gone
have having here hers herself himself into itself just know last like made make many more most much must near
never news next only other ours ourselves over said same says should show since some still such take than that
their theirs them themselves then there these they this those through today told took under until upon very
want week were what when where which while whom whose will with within without would year years your yours
yourself yourselves live watch update updates time vs`.split(/\s+/).filter(Boolean))

// ---- Dates (America/Chicago) ------------------------------------------------

export function dateInZone(date = new Date()) {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(date)
}

export function addDays(isoDate, days) {
  const d = new Date(`${isoDate}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

// ---- Schedule ---------------------------------------------------------------

export async function getScheduled(featureDate, client = supabaseAdmin) {
  const { data, error } = await client
    .from('word_of_day_schedule')
    .select('feature_date, source, trend_term, daily_words(*)')
    .eq('feature_date', featureDate)
    .maybeSingle()
  if (error) throw new Error(`schedule read failed: ${error.message}`)
  return data
}

/** Ids of daily_words featured within REPEAT_GAP_DAYS before (and after) featureDate. */
async function recentlyFeaturedIds(featureDate) {
  const { data, error } = await supabaseAdmin
    .from('word_of_day_schedule')
    .select('daily_word_id')
    .gt('feature_date', addDays(featureDate, -REPEAT_GAP_DAYS))
    .lt('feature_date', addDays(featureDate, REPEAT_GAP_DAYS))
    .neq('feature_date', featureDate)
  if (error) throw new Error(`schedule read failed: ${error.message}`)
  return new Set(data.map((r) => r.daily_word_id))
}

async function saveSchedule(featureDate, dailyWordId, source, trendTerm = null) {
  const { error } = await supabaseAdmin
    .from('word_of_day_schedule')
    .upsert({ feature_date: featureDate, daily_word_id: dailyWordId, source, trend_term: trendTerm })
  if (error) throw new Error(`schedule write failed: ${error.message}`)
}

// ---- Trending words ---------------------------------------------------------

function decodeEntities(s) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
}

function trafficWeight(text) {
  const n = parseInt(String(text || '').replace(/[^0-9]/g, ''), 10)
  return Number.isFinite(n) && n > 0 ? Math.log10(n) : 1
}

/** Reads the trending feeds. Returns [{ term, text, weight }]. */
export async function fetchTrends() {
  const trends = []
  for (const url of TRENDS_FEEDS) {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; WordUnscramblr/1.0)' },
      cache: 'no-store',
    })
    if (!res.ok) throw new Error(`trends feed ${res.status}`)
    const xml = await res.text()
    for (const item of xml.split('<item>').slice(1)) {
      const term = decodeEntities((item.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '').trim()
      if (!term) continue
      const headlines = [...item.matchAll(/<ht:news_item_title>([\s\S]*?)<\/ht:news_item_title>/g)]
        .map((m) => decodeEntities(m[1]))
      const weight = trafficWeight((item.match(/<ht:approx_traffic>([\s\S]*?)<\/ht:approx_traffic>/) || [])[1])
      trends.push({ term, text: [term, ...headlines].join(' '), weight })
    }
  }
  return trends
}

/**
 * Ranks the words used across trending searches and their headlines.
 * A word scores by how many trends use it (weighted by search traffic);
 * a word in the search term itself counts double. Only real words in our
 * dictionary that aren't everyday filler are kept. Ties go to the rarer word.
 */
export async function rankTrendingWords(trends) {
  const scores = new Map() // word -> { score, term }
  for (const t of trends) {
    const termWords = new Set(t.term.toLowerCase().match(/[a-z]+/g) || [])
    const allWords = new Set(t.text.toLowerCase().match(/[a-z]+/g) || [])
    for (const w of allWords) {
      if (w.length < MIN_LENGTH || w.length > MAX_LENGTH || STOPWORDS.has(w)) continue
      const add = t.weight * (termWords.has(w) ? 2 : 1)
      const cur = scores.get(w) || { score: 0, term: t.term }
      cur.score += add
      if (termWords.has(w)) cur.term = t.term
      scores.set(w, cur)
    }
  }
  if (scores.size === 0) return []

  const { data, error } = await supabaseAdmin
    .from('words')
    .select('word, frequency, scrabble_score')
    .in('word', [...scores.keys()])
  if (error) throw new Error(`words lookup failed: ${error.message}`)

  return data
    .filter((r) => (r.frequency ?? 0) <= MAX_COMMON_FREQUENCY)
    .map((r) => ({ ...r, ...scores.get(r.word) }))
    .sort((a, b) => b.score - a.score || (a.frequency ?? 0) - (b.frequency ?? 0))
}

// ---- Word details -----------------------------------------------------------

export function wordleSuitability(word) {
  const n = word.length
  if (n > 5) return `Too long for Wordle (${n} letters); great for Scrabble and crosswords.`
  if (n < 5) return `Too short for Wordle (${n} letters); handy for Scrabble and crosswords.`
  const distinct = new Set(word).size
  const vowels = [...new Set(word)].filter((c) => 'aeiou'.includes(c)).length
  if (distinct === 5) {
    return `Playable in Wordle: 5 different letters, ${vowels} vowel${vowels === 1 ? '' : 's'} and no repeats, a solid guess.`
  }
  return `Playable in Wordle: repeated letters (${distinct} different), a tricky guess.`
}

/** Definition, pronunciation and origin from the free dictionary API; null if it has no entry. */
async function lookupDefinition(word) {
  const res = await fetch(DICTIONARY_API + encodeURIComponent(word), { cache: 'no-store' })
  if (!res.ok) return null
  const entries = await res.json()
  if (!Array.isArray(entries) || entries.length === 0) return null
  const entry = entries[0]
  const meaning = (entry.meanings || []).find((m) => m.definitions?.length)
  if (!meaning) return null
  const pronunciation =
    entry.phonetic || (entry.phonetics || []).map((p) => p.text).find(Boolean) || null
  return {
    definition: meaning.definitions[0].definition,
    partOfSpeech: meaning.partOfSpeech || null,
    pronunciation,
    etymology: entry.origin || null,
  }
}

/** Returns the daily_words row for this word, creating it if needed; null if no definition exists. */
async function findOrCreateDailyWord(candidate, trendTerm) {
  const { data: existing, error } = await supabaseAdmin
    .from('daily_words')
    .select('*')
    .ilike('word', candidate.word)
    .limit(1)
  if (error) throw new Error(`daily_words read failed: ${error.message}`)
  if (existing.length) return existing[0]

  const info = await lookupDefinition(candidate.word)
  if (!info) return null

  const notes = [
    info.partOfSpeech ? `Part of speech: ${info.partOfSpeech}.` : null,
    trendTerm ? `Trending in searches for “${trendTerm}”.` : null,
  ].filter(Boolean).join(' ')

  const { data: created, error: insertError } = await supabaseAdmin
    .from('daily_words')
    .insert({
      word: candidate.word,
      pronunciation: info.pronunciation,
      definition: info.definition,
      etymology: info.etymology,
      scrabble_score: candidate.scrabble_score ?? 0,
      wordle_suitability: wordleSuitability(candidate.word),
      notes: notes || null,
    })
    .select('*')
    .single()
  if (insertError) throw new Error(`daily_words insert failed: ${insertError.message}`)
  return created
}

// ---- Picking ----------------------------------------------------------------

/** The daily_words row that ran longest ago (or never), skipping recent ones. */
async function pickRotationWord(featureDate, recent) {
  const { data: words, error } = await supabaseAdmin.from('daily_words').select('id').order('id')
  if (error) throw new Error(`daily_words read failed: ${error.message}`)
  const { data: history, error: hErr } = await supabaseAdmin
    .from('word_of_day_schedule')
    .select('daily_word_id, feature_date')
    .lt('feature_date', featureDate)
  if (hErr) throw new Error(`schedule read failed: ${hErr.message}`)

  const lastRun = new Map()
  for (const h of history) {
    const prev = lastRun.get(h.daily_word_id)
    if (!prev || h.feature_date > prev) lastRun.set(h.daily_word_id, h.feature_date)
  }
  const eligible = words.filter((w) => !recent.has(w.id))
  if (eligible.length === 0) throw new Error('no daily word is eligible (all ran in the last 30 days)')
  // Never-run words first (in id order), then the one that ran longest ago.
  eligible.sort((a, b) => (lastRun.get(a.id) || '') .localeCompare(lastRun.get(b.id) || '') || a.id - b.id)
  return eligible[0].id
}

/**
 * Chooses and saves the word for featureDate. Tries trending words first,
 * then falls back to the rotation. Returns a summary for logs.
 */
export async function pickWordForDate(featureDate, { useTrends = true, excludeIds = [] } = {}) {
  const recent = await recentlyFeaturedIds(featureDate)
  const vetoed = new Set(excludeIds.map(Number))
  const skipped = []

  if (useTrends) {
    let ranked = []
    try {
      ranked = await rankTrendingWords(await fetchTrends())
    } catch (e) {
      skipped.push(`trends unavailable: ${e.message}`)
    }
    for (const candidate of ranked.slice(0, 15)) {
      const row = await findOrCreateDailyWord(candidate, candidate.term)
      if (!row) { skipped.push(`${candidate.word}: no dictionary entry`); continue }
      if (vetoed.has(row.id)) { skipped.push(`${candidate.word}: swapped out`); continue }
      if (recent.has(row.id)) { skipped.push(`${candidate.word}: ran in the last ${REPEAT_GAP_DAYS} days`); continue }
      await saveSchedule(featureDate, row.id, 'trending', candidate.term)
      return { featureDate, word: row.word, wordId: row.id, source: 'trending', trend: candidate.term, skipped }
    }
  }

  const id = await pickRotationWord(featureDate, new Set([...recent, ...vetoed]))
  await saveSchedule(featureDate, id, 'rotation')
  const { data: row } = await supabaseAdmin.from('daily_words').select('word').eq('id', id).single()
  return { featureDate, word: row?.word, wordId: id, source: 'rotation', skipped }
}

/** Today's scheduled word, picking one from the rotation if the nightly job didn't run. */
export async function ensureTodaysWord() {
  const today = dateInZone()
  let scheduled = await getScheduled(today)
  if (!scheduled) {
    await pickWordForDate(today, { useTrends: false })
    scheduled = await getScheduled(today)
  }
  return scheduled
}
