// Word Of The Day scheduling (server only).
//
// Each night /api/pick-word-of-the-day reads what is trending:
//   - Google's daily trending searches (and their news headlines) for the US, UK,
//     Canada and Australia,
//   - Wikipedia's most-read articles from the day before,
//   - X trends for the US, only when X_BEARER_TOKEN is set (X charges per request).
// It ranks the real words in them, adds the winner to daily_words if it is new, and
// schedules it for the next day. Definitions come from our own word_meanings table
// (WordNet), not an outside dictionary: dictionaryapi.dev refuses requests from
// Vercel's servers, which is why almost every pick used to fall back to the word list.
// Rules: a word is never featured if it was featured in the last 30 days
// (which also rules out back-to-back repeats). If no trending word qualifies,
// a word from daily_words that hasn't run in 30 days is used instead.
// What each source returned and why words were skipped is saved in
// word_of_day_schedule.pick_notes (Vercel keeps logs for only about an hour).

import { supabaseAdmin } from '@/lib/supabaseAdmin'

export const TIME_ZONE = 'America/Chicago'
export const REPEAT_GAP_DAYS = 30

// weight: how much one trend from this source counts, compared with a US Google search.
const GOOGLE_FEEDS = [
  { name: 'Google US', geo: 'US', weight: 1 },
  { name: 'Google UK', geo: 'GB', weight: 0.6 },
  { name: 'Google Canada', geo: 'CA', weight: 0.6 },
  { name: 'Google Australia', geo: 'AU', weight: 0.6 },
]
const WIKIPEDIA_WEIGHT = 0.8
const X_WEIGHT = 0.8
const X_US_WOEID = 23424977
const USER_AGENT = 'Mozilla/5.0 (compatible; WordUnscramblr/1.0; +https://wordunscramblr.net)'
const FETCH_TIMEOUT_MS = 8000
// Optional extras only (pronunciation, origin). A failed lookup never blocks a pick.
const DICTIONARY_API = 'https://api.dictionaryapi.dev/api/v2/entries/en/'

// A good Word Of The Day is a word people know but don't use every day.
// frequency = uses in the words table's sample (the median word is 758).
// For scale: glint 295, savor 757, village 50,792, dream 95,089, game 157,501.
const MIN_FREQUENCY = 100
const MAX_FREQUENCY = 30000
const MIN_LENGTH = 4
const MAX_LENGTH = 12
const CANDIDATES_TO_TRY = 15

const STOPWORDS = new Set(`
about above after again against also always another anyone around back been before being below between both
came cannot come could does doing done down during each even ever every first from further gets give going gone
have having here hers herself himself into itself just know last like made make many more most much must near
never news next only other ours ourselves over said same says should show since some still such take than that
their theirs them themselves then there these they this those through today told took under until upon very
want week were what when where which while whom whose will with within without would year years your yours
yourself yourselves live watch update updates time vs
monday tuesday wednesday thursday friday saturday sunday tonight yesterday tomorrow
january february march april june july august september october november december
game games team teams season player players score scores odds pick picks preview previews prediction
predictions recap highlights schedule stream streaming report reports video official
film films movie series episode trailer born deaths list`.split(/\s+/).filter(Boolean))

// A WordNet entry that is only a noun and starts like one of these is a person or a place:
// "The largest city in North Carolina" (charlotte), "A Stuart king of Scotland" (james),
// "United States writer ..." (a surname).
const PLACE_OR_TITLE = 'city|town|state|country|nation|republic|kingdom|province|county|region|territory|capital|river|island|lake|port|king|queen|emperor|pope|saint'
const JOB = 'writer|novelist|poet|playwright|dramatist|actor|actress|singer|composer|painter|sculptor|statesman|president|general|philosopher|explorer|inventor|physicist|chemist|economist|filmmaker|architect|astronomer'
const NAME_GLOSSES = [
  new RegExp(`^(an?|the)\\s+(\\S+\\s+){0,3}(${PLACE_OR_TITLE})\\b`, 'i'),
  new RegExp(`^([A-Z][a-z]+\\s+){1,3}(${JOB}|${PLACE_OR_TITLE})\\b`),
]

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
    .select('feature_date, source, trend_term, trend_source, daily_words(*)')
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

async function saveSchedule(featureDate, dailyWordId, source, { trendTerm = null, trendSource = null, notes = null } = {}) {
  const { error } = await supabaseAdmin.from('word_of_day_schedule').upsert({
    feature_date: featureDate,
    daily_word_id: dailyWordId,
    source,
    trend_term: trendTerm,
    trend_source: trendSource,
    pick_notes: notes,
  })
  if (error) throw new Error(`schedule write failed: ${error.message}`)
}

/** "Trending in searches for “…”" / "Trending on Wikipedia: “…”" for emails and notes. */
export function trendLabel(trendSource, trendTerm) {
  if (!trendTerm) return null
  if (trendSource === 'Wikipedia') return `Trending on Wikipedia: “${trendTerm}”.`
  if (trendSource === 'X') return `Trending on X: “${trendTerm}”.`
  const where = trendSource && trendSource !== 'Google US' ? ` (${trendSource.replace('Google ', '')})` : ''
  return `Trending in searches for “${trendTerm}”${where}.`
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

/** fetch with a timeout and one retry (after 2 s) on a network error, a 429 or a 5xx. */
async function fetchWithRetry(url, options = {}) {
  let lastError
  for (let attempt = 1; attempt <= 2; attempt++) {
    if (attempt > 1) await new Promise((r) => setTimeout(r, 2000))
    try {
      const res = await fetch(url, { ...options, cache: 'no-store', signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) })
      if (res.ok) return res
      lastError = new Error(`HTTP ${res.status}`)
      if (res.status !== 429 && res.status < 500) break
    } catch (e) {
      lastError = e
    }
  }
  throw lastError
}

async function fetchGoogle({ name, geo, weight }) {
  const res = await fetchWithRetry(`https://trends.google.com/trending/rss?geo=${geo}`, {
    headers: { 'User-Agent': USER_AGENT },
  })
  const xml = await res.text()
  const trends = []
  for (const item of xml.split('<item>').slice(1)) {
    const term = decodeEntities((item.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '').trim()
    if (!term) continue
    const headlines = [...item.matchAll(/<ht:news_item_title>([\s\S]*?)<\/ht:news_item_title>/g)]
      .map((m) => decodeEntities(m[1]))
    const traffic = trafficWeight((item.match(/<ht:approx_traffic>([\s\S]*?)<\/ht:approx_traffic>/) || [])[1])
    trends.push({ source: name, term, text: [term, ...headlines].join(' '), caseTexts: headlines, weight: traffic * weight })
  }
  return trends
}

/** Wikipedia's most-read articles (the featured feed for today lists yesterday's). */
async function fetchWikipedia() {
  const path = dateInZone().replace(/-/g, '/')
  const res = await fetchWithRetry(`https://api.wikimedia.org/feed/v1/wikipedia/en/featured/${path}`, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
  })
  const data = await res.json()
  return (data?.mostread?.articles || [])
    .filter((a) => a.normalizedtitle && !/^(deaths in|list of)\b/i.test(a.normalizedtitle))
    .map((a) => ({
      source: 'Wikipedia',
      term: a.normalizedtitle,
      // Score the title only: descriptions repeat "American actor", "Indian film" every day.
      // They still help spot names (a capital letter mid-sentence).
      text: a.normalizedtitle,
      caseTexts: [a.description || ''],
      weight: trafficWeight(String(a.views || '')) * WIKIPEDIA_WEIGHT,
    }))
}

/** X trends for the US. Only runs when X_BEARER_TOKEN is set; X charges for each request. */
async function fetchX() {
  const token = process.env.X_BEARER_TOKEN
  if (!token) return null
  const res = await fetchWithRetry(`https://api.x.com/2/trends/by/woeid/${X_US_WOEID}?max_trends=30`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json()
  return (data?.data || [])
    .filter((t) => t.trend_name)
    .map((t) => {
      // "#NewYearsEve" -> "New Years Eve"
      const term = t.trend_name.replace(/^#/, '').replace(/([a-z])([A-Z])/g, '$1 $2')
      return { source: 'X', term, text: term, caseTexts: [], weight: trafficWeight(String(t.tweet_count || '')) * X_WEIGHT }
    })
}

/**
 * Reads every source. A source that fails is noted and skipped; the others still count.
 * Returns { trends: [{ source, term, text, caseTexts, weight }], sources: { name: count | 'error: …' } }.
 */
export async function fetchTrends() {
  const jobs = [
    ...GOOGLE_FEEDS.map((feed) => [feed.name, () => fetchGoogle(feed)]),
    ['Wikipedia', fetchWikipedia],
    ['X', fetchX],
  ]
  const results = await Promise.all(jobs.map(async ([name, run]) => {
    try {
      return [name, await run()]
    } catch (e) {
      return [name, new Error(e?.message || String(e))]
    }
  }))
  const trends = []
  const sources = {}
  for (const [name, result] of results) {
    if (result === null) sources[name] = 'off (no X_BEARER_TOKEN)'
    else if (result instanceof Error) sources[name] = `error: ${result.message}`
    else {
      sources[name] = result.length
      trends.push(...result)
    }
  }
  return { trends, sources }
}

/**
 * Notes how each word is written in sentence-case text. A word that only ever shows up
 * with a capital letter mid-sentence ("Andy Cohen", "Kaia Gerber") is a name.
 * Title Case headlines ("Andy Cohen Is Engaged") say nothing either way, so they're skipped.
 */
function collectCase(strings, into) {
  for (const s of strings) {
    const tokens = String(s).match(/[A-Za-z]+/g) || []
    const long = tokens.filter((t) => t.length >= MIN_LENGTH)
    const capitalised = long.filter((t) => /^[A-Z]/.test(t)).length
    if (long.length >= 3 && capitalised / long.length > 0.6) continue
    tokens.forEach((t, i) => {
      if (i === 0 || t.length < MIN_LENGTH) return
      const w = t.toLowerCase()
      const seen = into.get(w) || { upper: 0, lower: 0 }
      if (/^[A-Z]/.test(t)) seen.upper++
      else seen.lower++
      into.set(w, seen)
    })
  }
}

async function selectIn(table, columns, words) {
  const rows = []
  for (let i = 0; i < words.length; i += 200) {
    const { data, error } = await supabaseAdmin.from(table).select(columns).in('word', words.slice(i, i + 200))
    if (error) throw new Error(`${table} lookup failed: ${error.message}`)
    rows.push(...data)
  }
  return rows
}

/** The WordNet sense to show: the most-used one, nouns before verbs on a tie. */
function bestSense(senses) {
  const order = ['noun', 'verb', 'adjective', 'adverb']
  return [...senses].sort(
    (a, b) => (b.tag_count ?? 0) - (a.tag_count ?? 0) || order.indexOf(a.part_of_speech) - order.indexOf(b.part_of_speech),
  )[0]
}

/** Why a scored word can't be the Word Of The Day, or null if it can. */
function rejectReason(word, row, senses, caseSeen) {
  if (!row) return 'not in our word list'
  const f = row.frequency ?? 0
  if (f > MAX_FREQUENCY) return `too everyday (frequency ${f})`
  if (f < MIN_FREQUENCY) return `too obscure (frequency ${f})`
  if (!senses?.length) return 'no WordNet meaning'
  if (caseSeen && caseSeen.upper > 0 && caseSeen.lower === 0) return 'looks like a name'
  const nounOnly = senses.every((s) => s.part_of_speech === 'noun')
  if (nounOnly && NAME_GLOSSES.some((re) => re.test(senses[0].meaning || ''))) return 'a person or place in WordNet'
  const used = Math.max(...senses.map((s) => s.tag_count ?? 0))
  if (!caseSeen && used === 0) return 'rarely used in WordNet (may be a name)'
  return null
}

/**
 * Ranks the words used across all trends. A word scores by how many trends use it
 * (weighted by traffic and by source); a word in the trend's own title counts double.
 * Only real words with a WordNet meaning, in the frequency sweet spot and not a name,
 * are kept. Ties go to the rarer word.
 * Returns { ranked: [{ word, score, term, source, frequency, scrabble_score, sense }], rejected: ['word: why'] }.
 */
export async function rankTrendingWords(trends) {
  const scores = new Map() // word -> { score, term, source, best }
  const caseMap = new Map()
  for (const t of trends) {
    collectCase(t.caseTexts || [], caseMap)
    const termWords = new Set(t.term.toLowerCase().match(/[a-z]+/g) || [])
    const allWords = new Set(t.text.toLowerCase().match(/[a-z]+/g) || [])
    for (const w of allWords) {
      if (w.length < MIN_LENGTH || w.length > MAX_LENGTH || STOPWORDS.has(w)) continue
      const add = t.weight * (termWords.has(w) ? 2 : 1)
      const cur = scores.get(w) || { score: 0, term: t.term, source: t.source, best: 0 }
      cur.score += add
      if (add > cur.best) Object.assign(cur, { best: add, term: t.term, source: t.source })
      scores.set(w, cur)
    }
  }
  if (scores.size === 0) return { ranked: [], rejected: [] }

  const words = [...scores.keys()]
  const rows = new Map((await selectIn('words', 'word, frequency, scrabble_score', words)).map((r) => [r.word, r]))
  const inBand = words.filter((w) => {
    const f = rows.get(w)?.frequency ?? 0
    return f >= MIN_FREQUENCY && f <= MAX_FREQUENCY
  })
  const senses = new Map()
  for (const s of await selectIn('word_meanings', 'word, part_of_speech, meaning, tag_count', inBand)) {
    if (!senses.has(s.word)) senses.set(s.word, [])
    senses.get(s.word).push(s)
  }

  const ranked = []
  const rejected = []
  const byScore = words.sort((a, b) => scores.get(b).score - scores.get(a).score)
  for (const w of byScore) {
    const why = rejectReason(w, rows.get(w), senses.get(w), caseMap.get(w))
    if (why) {
      if (rejected.length < 25) rejected.push(`${w}: ${why}`)
      continue
    }
    const { score, term, source } = scores.get(w)
    const row = rows.get(w)
    ranked.push({ word: w, score, term, source, frequency: row.frequency, scrabble_score: row.scrabble_score, sense: bestSense(senses.get(w)) })
  }
  ranked.sort((a, b) => b.score - a.score || (a.frequency ?? 0) - (b.frequency ?? 0))
  return { ranked, rejected }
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

/** WordNet gloss -> a sentence: no leading "(physics)" label, a capital letter and a full stop. */
function asDefinition(gloss) {
  const text = String(gloss || '').replace(/^\s*\([^)]*\)\s*/, '').trim().replace(/[\s.;:,]+$/, '')
  return text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}.` : null
}

/** Pronunciation and origin from the free dictionary API, if it answers within 4 s; never required. */
async function lookupExtras(word) {
  try {
    const res = await fetch(DICTIONARY_API + encodeURIComponent(word), {
      cache: 'no-store',
      headers: { 'User-Agent': USER_AGENT },
      signal: AbortSignal.timeout(4000),
    })
    if (!res.ok) return {}
    const entry = (await res.json())?.[0]
    if (!entry) return {}
    return {
      pronunciation: entry.phonetic || (entry.phonetics || []).map((p) => p.text).find(Boolean) || null,
      etymology: entry.origin || null,
    }
  } catch {
    return {}
  }
}

async function findDailyWord(word) {
  const { data, error } = await supabaseAdmin.from('daily_words').select('*').ilike('word', word).limit(1)
  if (error) throw new Error(`daily_words read failed: ${error.message}`)
  return data[0] || null
}

/** Returns the daily_words row for this ranked candidate, creating it (from WordNet) if it's new. */
async function findOrCreateDailyWord(candidate) {
  const existing = await findDailyWord(candidate.word)
  if (existing) return existing

  const extras = await lookupExtras(candidate.word)
  const pos = candidate.sense?.part_of_speech
  const notes = [pos ? `Part of speech: ${pos}.` : null, trendLabel(candidate.source, candidate.term)]
    .filter(Boolean)
    .join(' ')

  const { data: created, error: insertError } = await supabaseAdmin
    .from('daily_words')
    .insert({
      word: candidate.word,
      pronunciation: extras.pronunciation || null,
      definition: asDefinition(candidate.sense?.meaning),
      etymology: extras.etymology || null,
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
 * dryRun: decide and report, but save nothing (no new daily_words row, no schedule change).
 */
export async function pickWordForDate(featureDate, { useTrends = true, excludeIds = [], dryRun = false } = {}) {
  const recent = await recentlyFeaturedIds(featureDate)
  const vetoed = new Set(excludeIds.map(Number))
  const skipped = []
  let sources = null

  if (useTrends) {
    let ranked = []
    try {
      const fetched = await fetchTrends()
      sources = fetched.sources
      const result = await rankTrendingWords(fetched.trends)
      ranked = result.ranked
      skipped.push(...result.rejected)
    } catch (e) {
      skipped.push(`trends unavailable: ${e.message}`)
    }
    for (const candidate of ranked.slice(0, CANDIDATES_TO_TRY)) {
      const row = dryRun ? await findDailyWord(candidate.word) : await findOrCreateDailyWord(candidate)
      if (row && vetoed.has(row.id)) { skipped.push(`${candidate.word}: swapped out`); continue }
      if (row && recent.has(row.id)) { skipped.push(`${candidate.word}: ran in the last ${REPEAT_GAP_DAYS} days`); continue }
      const notes = { sources, skipped }
      if (!dryRun) {
        await saveSchedule(featureDate, row.id, 'trending', { trendTerm: candidate.term, trendSource: candidate.source, notes })
      }
      return {
        featureDate, word: candidate.word, wordId: row?.id ?? null, source: 'trending',
        trend: candidate.term, trendSource: candidate.source,
        definition: asDefinition(candidate.sense?.meaning), dryRun, sources, skipped,
        runnersUp: ranked.slice(0, 8).map((c) => `${c.word} (${c.score.toFixed(1)}, ${c.source})`),
      }
    }
  }

  const id = await pickRotationWord(featureDate, new Set([...recent, ...vetoed]))
  if (!dryRun) await saveSchedule(featureDate, id, 'rotation', { notes: useTrends ? { sources, skipped } : null })
  const { data: row } = await supabaseAdmin.from('daily_words').select('word').eq('id', id).single()
  return { featureDate, word: row?.word, wordId: id, source: 'rotation', dryRun, sources, skipped }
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
