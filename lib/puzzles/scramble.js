// Word scramble generator. Pure functions, so the self-test can run it in Node.
//
// Every mixed-up word it returns:
// - is different from the real word,
// - doesn't spell another word on the same list (LISTEN / SILENT),
// - doesn't start with the word's own first letter,
// - moves at least half its letters (as many as possible for adults),
// - uses exactly the word's letters, and
// - doesn't spell a blocked word (lib/puzzles/screen.js).
// Words that can't be mixed (AAA) are listed in `problems` with the reason.

import { makeRng, shuffle } from './random.js'
import { containsBlocked } from './screen.js'
import { SCRAMBLE_LEVELS } from './levels.js'

const ENUMERATE_UP_TO = 6 // try every arrangement for short words (up to 720); sample longer ones
const SAMPLES = 800

const sortLetters = (s) => [...s].sort().join('')

/** Every distinct arrangement of the letters (multiset permutations). */
function arrangements(letters) {
  const counts = new Map()
  for (const ch of letters) counts.set(ch, (counts.get(ch) || 0) + 1)
  const keys = [...counts.keys()]
  const out = []
  const current = []
  ;(function walk() {
    if (current.length === letters.length) {
      out.push(current.join(''))
      return
    }
    for (const k of keys) {
      if (!counts.get(k)) continue
      counts.set(k, counts.get(k) - 1)
      current.push(k)
      walk()
      current.pop()
      counts.set(k, counts.get(k) + 1)
    }
  })()
  return out
}

const moved = (a, b) => [...a].reduce((n, ch, i) => n + (ch !== b[i] ? 1 : 0), 0)

/** Rules every mix must pass. */
export function isGoodMix(mix, letters, otherWords) {
  return (
    mix !== letters &&
    mix[0] !== letters[0] &&
    !otherWords.has(mix) &&
    sortLetters(mix) === sortLetters(letters) &&
    !containsBlocked(mix)
  )
}

export function scrambleLetters(letters, { mix, otherWords, rng }) {
  const need = Math.ceil(letters.length / 2)
  const good = (m) => isGoodMix(m, letters, otherWords) && moved(m, letters) >= need

  let candidates
  if (letters.length <= ENUMERATE_UP_TO) {
    candidates = arrangements(letters).filter(good)
  } else {
    candidates = []
    for (let i = 0; i < SAMPLES && candidates.length < 60; i++) {
      const m = shuffle([...letters], rng).join('')
      if (good(m)) candidates.push(m)
    }
  }
  if (!candidates.length) return null

  if (mix === 'most') {
    const most = Math.max(...candidates.map((m) => moved(m, letters)))
    candidates = candidates.filter((m) => moved(m, letters) === most)
  }
  return candidates[Math.floor(rng() * candidates.length)]
}

/**
 * @param {object} opts
 * @param {{display: string, letters: string}[]} opts.words  cleaned words (lib/puzzles/clean.js)
 * @param {'young'|'older'|'adults'} opts.level
 * @param {boolean} [opts.mixOrder] list the words in a random order
 * @param {number} opts.seed
 */
export function makeScramble({ words, level = 'older', mixOrder = false, seed = 1 }) {
  const settings = SCRAMBLE_LEVELS[level] || SCRAMBLE_LEVELS.older
  const rng = makeRng(seed)
  const problems = []

  let list = []
  for (const w of words) {
    if (w.letters.length > settings.maxLetters) {
      problems.push({ word: w.display, reason: `is longer than ${settings.maxLetters} letters, the most for ${settings.label}` })
    } else list.push(w)
  }
  if (list.length > settings.maxWords) {
    for (const w of list.slice(settings.maxWords)) {
      problems.push({ word: w.display, reason: `is over the ${settings.label} limit of ${settings.maxWords} words` })
    }
    list = list.slice(0, settings.maxWords)
  }

  const allLetters = new Set(list.map((w) => w.letters))
  const items = []
  for (const w of list) {
    if (new Set(w.letters).size === 1) {
      problems.push({ word: w.display, reason: "can't be mixed up, because its letters are all the same" })
      continue
    }
    const otherWords = new Set([...allLetters].filter((l) => l !== w.letters))
    const scrambled = scrambleLetters(w.letters, { mix: settings.mix, otherWords, rng })
    if (!scrambled) {
      problems.push({ word: w.display, reason: "can't be mixed up without spelling another word on your list" })
      continue
    }
    items.push({
      display: w.display,
      letters: w.letters,
      scrambled,
      groups: w.display.split(' ').map((part) => part.length), // "ICE CREAM" -> [3, 5]
    })
  }

  const ordered = mixOrder ? shuffle(items, rng) : items

  // The word bank lists the same words in a different order from the worksheet.
  let bank = shuffle(ordered.map((i) => i.display), rng)
  for (let i = 0; i < 20 && bank.length > 1 && bank.every((d, k) => d === ordered[k].display); i++) {
    bank = shuffle(bank, rng)
  }

  return { level, items: ordered, bank, problems, seed }
}
