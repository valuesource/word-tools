import { getFeaturedDays, wordPath } from '@/lib/wotdArchive'

// Rebuild hourly so each night's new Word of the Day is listed without a redeploy.
export const revalidate = 3600

const baseUrl = 'https://wordunscramblr.net'
const letters = 'abcdefghijklmnopqrstuvwxyz'.split('')

// Every page listed here is a real page with content. Thin or empty pages
// (e.g. random two-letter combinations) are left out on purpose: Google
// judges the whole site by them.
const staticPages = [
  ['', 1.0],
  ['/crossword', 0.9],
  ['/word-of-the-day', 0.9],
  ['/wordle-solver', 0.9],
  ['/wordle-helper', 0.7],
  ['/scrabble-word-finder', 0.8],
  ['/best-wordle-starting-words', 0.8],
  ['/highest-scoring-words', 0.7],
  ['/word-lists', 0.8],
  ['/worksheets', 0.8],
  ['/word-search-generator', 0.8],
  ['/word-scramble-generator', 0.8],
  ['/missing-letters-worksheet', 0.8],
  ['/abc-order-worksheet', 0.8],
  ['/spelling-practice-worksheet', 0.8],
  ['/vocabulary-matching-worksheet', 0.8],
  ['/teacher-pack', 0.6],
  ['/guides', 0.7],
  ['/guides/how-to-win-wordle', 0.7],
  ['/guides/best-wordle-strategies', 0.7],
  ['/guides/best-scrabble-words', 0.7],
  ['/guides/q-without-u-words', 0.7],
  ['/about', 0.4],
  ['/contact', 0.3],
  ['/privacy-policy', 0.3],
  ['/terms', 0.3],
]

const commonPatterns = [
  'ing', 'tion', 'er', 'ed', 'ly', 'qu', 'th', 'sh', 'ch', 'ph', 'ck', 'oo',
  'ee', 'ai', 'ou', 'ea', 'ar', 'or', 'st', 'tr', 'pr', 'br', 'cr', 'gr',
]

// Real words people commonly look up anagrams for.
const unscrambleExamples = ['react', 'stone', 'listen', 'earth', 'heart', 'night', 'train', 'words', 'games', 'stare']

export default async function sitemap() {
  const entries = staticPages.map(([path, priority]) => ({ path, priority }))

  // Past Words of the Day: the archive and one page per word (up to today only).
  entries.push({ path: '/word-of-the-day/archive', priority: 0.6 })
  try {
    for (const day of await getFeaturedDays()) {
      const path = wordPath(day.word)
      if (path) entries.push({ path, priority: 0.5 })
    }
  } catch (error) {
    console.error('sitemap: Word of the Day archive skipped', error.message)
  }

  for (let i = 2; i <= 15; i++) entries.push({ path: `/${i}-letter-words`, priority: 0.8 })

  for (const letter of letters) {
    entries.push({ path: `/words-starting-with/${letter}`, priority: 0.6 })
    entries.push({ path: `/words-ending-with/${letter}`, priority: 0.6 })
    entries.push({ path: `/words-containing/${letter}`, priority: 0.5 })
  }

  for (const pattern of commonPatterns) entries.push({ path: `/words-containing/${pattern}`, priority: 0.5 })

  // One page per letter set (the old /unscramble/ addresses redirect here).
  for (const word of unscrambleExamples) entries.push({ path: `/words-from-letters/${word}`, priority: 0.5 })

  const seen = new Set()
  return entries
    .filter(({ path }) => !seen.has(path) && seen.add(path))
    .map(({ path, priority }) => ({
      url: `${baseUrl}${path}`,
      changeFrequency: path === '/word-of-the-day' || path === '/crossword' ? 'daily' : 'weekly',
      priority,
    }))
}
