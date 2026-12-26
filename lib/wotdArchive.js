// Past Words of the Day, for the archive and the per-word pages.
// Only dates up to today (America/Chicago) are shown, so tomorrow's pick stays a surprise.

import { cache } from 'react'
import { supabase } from '@/lib/supabase'
import { dateInZone } from '@/lib/wordOfTheDay'

const FIELDS = 'feature_date, daily_words!inner(word, pronunciation, definition, etymology, scrabble_score, wordle_suitability, notes)'

/** Every featured date up to today, newest first: [{ date, word, pronunciation, definition, ... }]. */
export const getFeaturedDays = cache(async () => {
  const { data, error } = await supabase
    .from('word_of_day_schedule')
    .select(FIELDS)
    .lte('feature_date', dateInZone())
    .order('feature_date', { ascending: false })
  if (error) throw new Error(`Word of the Day archive read failed: ${error.message}`)
  return (data || []).map(({ feature_date, daily_words }) => ({ date: feature_date, ...daily_words }))
})

/** The page address for a word, or null when it isn't a plain lowercase word. */
export function wordPath(word) {
  const w = String(word || '').toLowerCase()
  return /^[a-z]+$/.test(w) ? `/word-of-the-day/${w}` : null
}

/** "December 25, 2026" from an ISO date. */
export function formatDate(iso, options = {}) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
    ...options,
  })
}

/**
 * The notes field reads like `Part of speech: verb. Example: "We grumbled ...". Trending in searches for "...".`
 * Split out the part of speech and the example; whatever is left stays as a note.
 */
export function parseNotes(notes) {
  let rest = String(notes || '')
  let partOfSpeech = null
  let example = null

  rest = rest.replace(/Part of speech:\s*([^.]+)\.\s*/i, (_, pos) => {
    partOfSpeech = pos.trim()
    return ''
  })
  rest = rest.replace(/Example:\s*["“](.+?)["”]\.?\s*/i, (_, ex) => {
    example = ex.trim()
    return ''
  })

  return { partOfSpeech, example, other: rest.trim() || null }
}
