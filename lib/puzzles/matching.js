// Vocabulary matching worksheet. Pure functions, so the self-test can run it in Node.
//
// Words are numbered 1, 2, 3… and meanings lettered A, B, C… in a shuffled order where no
// meaning sits on the same row as its own word (when there are two or more). Words without a
// meaning, or with one that's too long to print, come back in `problems` with the reason.

import { makeRng, shuffle } from './random.js'
import { MATCHING_LEVELS, MAX_MEANING } from './levels.js'

export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

/** Tidy one meaning: single spaces, no line breaks, no trailing full stop doubling. */
export function cleanMeaning(text) {
  return String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** A shuffled order of 0..n-1 where no index stays in place (n >= 2). */
export function derangement(n, rng) {
  if (n < 2) return [...Array(n).keys()]
  for (let tries = 0; tries < 200; tries++) {
    const order = shuffle([...Array(n).keys()], rng)
    if (order.every((v, i) => v !== i)) return order
  }
  // Fallback that always works: rotate by one.
  return [...Array(n).keys()].map((i) => (i + 1) % n)
}

/**
 * @param {object} opts
 * @param {{display: string, letters: string}[]} opts.words  cleaned words (lib/puzzles/clean.js)
 * @param {Record<string, string>} opts.meanings  keyed by `letters`
 * @param {'young'|'older'|'adults'} opts.level
 * @param {boolean} [opts.mixOrder] list the words in a random order too
 * @param {number} opts.seed
 */
export function makeMatching({ words, meanings = {}, level = 'older', mixOrder = false, seed = 1 }) {
  const settings = MATCHING_LEVELS[level] || MATCHING_LEVELS.older
  const rng = makeRng(seed)
  const problems = []

  let list = []
  const seenMeanings = new Map()
  for (const w of words) {
    const meaning = cleanMeaning(meanings[w.letters])
    if (!meaning) {
      problems.push({ word: w.display, reason: 'has no meaning yet' })
    } else if (meaning.length > MAX_MEANING) {
      problems.push({ word: w.display, reason: `has a meaning longer than ${MAX_MEANING} characters` })
    } else if (seenMeanings.has(meaning.toLowerCase())) {
      problems.push({ word: w.display, reason: `has the same meaning as ${seenMeanings.get(meaning.toLowerCase())}` })
    } else {
      seenMeanings.set(meaning.toLowerCase(), w.display)
      list.push({ ...w, meaning })
    }
  }
  if (list.length > settings.maxWords) {
    for (const w of list.slice(settings.maxWords)) {
      problems.push({ word: w.display, reason: `is over the ${settings.label} limit of ${settings.maxWords} words` })
    }
    list = list.slice(0, settings.maxWords)
  }

  const shownWords = mixOrder ? shuffle(list, rng) : list
  const order = derangement(shownWords.length, rng)
  // Row i of the meanings column shows the meaning of shownWords[order[i]].
  const meaningRows = order.map((wordIndex, row) => ({ label: LETTERS[row], meaning: shownWords[wordIndex].meaning, wordIndex }))
  const labelFor = new Map(meaningRows.map((m) => [m.wordIndex, m.label]))

  const items = shownWords.map((w, i) => ({
    number: i + 1,
    display: w.display,
    letters: w.letters,
    meaning: w.meaning,
    answer: labelFor.get(i),
  }))

  return { level, items, meanings: meaningRows.map(({ label, meaning }) => ({ label, meaning })), problems, seed }
}
