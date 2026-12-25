import { cache } from 'react'
import { notFound } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { wordSelect } from '@/lib/wordQueries'
import { fetchWords } from '@/lib/wordPages'
import tips from '@/content/list-tips.json'

// Shared data + metadata for the word-list pages
// (N-letter-words, words-starting-with, words-ending-with, words-containing).
// Read-only: every query here is a SELECT against the existing `words` table.

export const PAGE_SIZE = 300
const LENGTHS = Array.from({ length: 15 }, (_, i) => i + 1)
const LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('')

// `value` is already letters-only (lettersParam in lib/wordPages), so `%` and `_`
// can't act as wildcards here.
function applyFilter(query, kind, value) {
  switch (kind) {
    case 'length':
      return query.eq('length', value)
    case 'starts':
      return value.length === 1 ? query.eq('starts_with', value) : query.like('word', `${value}%`)
    case 'ends':
      return value.length === 1 ? query.eq('ends_with', value) : query.like('word', `%${value}`)
    case 'contains':
      return query.like('word', `%${value}%`)
    default:
      throw new Error(`Unknown list kind: ${kind}`)
  }
}

function countQuery(kind, value) {
  return applyFilter(supabase.from('words').select('*', { count: 'exact', head: true }), kind, value)
}

// ?page=N → N. Missing → 1. Anything that isn't a positive whole number → 404.
export function parsePage(raw) {
  if (raw === undefined) return 1
  const text = Array.isArray(raw) ? raw[0] : raw
  if (!/^[1-9]\d*$/.test(text)) notFound()
  return Number(text)
}

export function pageQuery(page) {
  return page > 1 ? `?page=${page}` : ''
}

export function pageHref(path, page, hash = '') {
  return `${path}${pageQuery(page)}${hash}`
}

const MEANINGS_SHOWN = 15
const POS_ORDER = ['noun', 'verb', 'adjective', 'adverb']

// The most common words on the page that have a WordNet meaning (word_meanings table),
// up to 2 parts of speech each, most used first. Words with no meaning are skipped. A failed lookup
// leaves the section out instead of breaking the page.
async function getTopMeanings(words) {
  const candidates = words
    .filter((w) => w.frequency > 0)
    .sort((a, b) => b.frequency - a.frequency)
    .slice(0, 80)
  if (!candidates.length) return []

  const { data, error } = await supabase
    .from('word_meanings')
    .select('word, part_of_speech, meaning, tag_count')
    .in('word', candidates.map((w) => w.word))
  if (error) {
    console.error('word_meanings lookup failed:', error.message)
    return []
  }

  const byWord = new Map()
  for (const row of data || []) {
    if (!byWord.has(row.word)) byWord.set(row.word, [])
    byWord.get(row.word).push(row)
  }

  return candidates
    .filter((w) => byWord.has(w.word))
    .slice(0, MEANINGS_SHOWN)
    .map((w) => ({
      word: w.word,
      // Most-used part of speech first (WordNet tag counts). A second one only when it is
      // actually used too, so "about" isn't shown as an adjective meaning "on the move".
      senses: byWord
        .get(w.word)
        .sort(
          (a, b) =>
            b.tag_count - a.tag_count || POS_ORDER.indexOf(a.part_of_speech) - POS_ORDER.indexOf(b.part_of_speech),
        )
        .filter((s, i) => i === 0 || (i === 1 && s.tag_count > 0))
        .map(({ part_of_speech, meaning }) => ({ partOfSpeech: part_of_speech, meaning })),
    }))
}

// Wrapped in cache() so generateMetadata and the page share one set of queries per request.
export const getListData = cache(async (kind, value, page) => {
  const lengths = kind === 'length' ? [value] : LENGTHS

  // Length pages hold a single length, so their chart counts words by first letter instead.
  const letters = kind === 'length' ? LETTERS : []

  const [countResults, letterResults, topResult, bestResult] = await Promise.all([
    Promise.all(lengths.map((len) => countQuery(kind, value).eq('length', len))),
    Promise.all(letters.map((l) => countQuery(kind, value).eq('starts_with', l))),
    applyFilter(supabase.from('words').select(wordSelect()), kind, value)
      .gt('frequency', 0)
      .order('frequency', { ascending: false })
      .limit(3),
    applyFilter(supabase.from('words').select(wordSelect()), kind, value)
      .order('scrabble_score', { ascending: false, nullsFirst: false })
      .order('frequency', { ascending: false, nullsFirst: false })
      .order('word')
      .limit(1),
  ])

  // A database failure throws, so visitors get the error page and Google a 500 (same as fetchWords).
  const error = [...countResults, ...letterResults, topResult, bestResult].find((r) => r.error)?.error
  if (error) throw new Error(`Word lookup failed: ${error.message}`)

  const lengthCounts = lengths
    .map((len, i) => ({ length: len, count: countResults[i].count || 0 }))
    .filter((row) => row.count > 0)
  const total = lengthCounts.reduce((sum, row) => sum + row.count, 0)
  if (total === 0) notFound()
  const pages = Math.ceil(total / PAGE_SIZE)
  if (page > pages) notFound()

  // Where each length starts in the full list (sorted by length), so jump links
  // can point at the page that holds it.
  let offset = 0
  for (const row of lengthCounts) {
    row.start = offset
    row.startPage = Math.floor(offset / PAGE_SIZE) + 1
    row.endPage = Math.floor((offset + row.count - 1) / PAGE_SIZE) + 1
    offset += row.count
  }

  const from = (page - 1) * PAGE_SIZE
  const words = await fetchWords(
    applyFilter(supabase.from('words').select(`${wordSelect()}, length`), kind, value)
      .order('length')
      .order('frequency', { ascending: false, nullsFirst: false })
      .order('scrabble_score', { ascending: false, nullsFirst: false })
      .order('word')
      .range(from, from + PAGE_SIZE - 1),
  )

  const pageStart = (page - 1) * PAGE_SIZE
  const groups = []
  for (const w of words) {
    let group = groups[groups.length - 1]
    if (!group || group.length !== w.length) {
      const info = lengthCounts.find((row) => row.length === w.length)
      group = { length: w.length, total: info?.count || 0, continued: (info?.start ?? 0) < pageStart, words: [] }
      groups.push(group)
    }
    group.words.push(w)
  }

  const letterCounts = letters
    .map((l, i) => ({ letter: l, count: letterResults[i].count || 0 }))
    .filter((row) => row.count > 0)

  // "Top words and what they mean": page 1 only, so each meaning appears on one indexable page.
  const meanings = page === 1 ? await getTopMeanings(words) : []

  return {
    meanings,
    kind,
    total,
    pages,
    page,
    lengthCounts,
    letterCounts,
    groups,
    fiveLetterCount: lengthCounts.find((row) => row.length === 5)?.count || 0,
    top: topResult.data || [],
    best: bestResult.data?.[0] || null,
    shortest: lengthCounts[0]?.length ?? null,
    longest: lengthCounts[lengthCounts.length - 1]?.length ?? null,
  }
})

// Key = the page path without the leading slash, e.g. "words-ending-with/z", "5-letter-words".
export function getTip(path) {
  const tip = tips[path.replace(/^\//, '')]
  return typeof tip === 'string' && tip.trim() ? tip : null
}

export function listMetadata({ title, description, path, page, pages }) {
  const paged = pages > 1 ? ` – Page ${page} of ${pages}` : ''
  return {
    title: `${title}${paged}`,
    description,
    // Relative: the root layout's metadataBase makes it https://wordunscramblr.net/...
    alternates: { canonical: pageHref(path, page) },
    ...(page > 1 ? { robots: { index: false, follow: true } } : {}),
  }
}
