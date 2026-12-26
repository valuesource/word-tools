// Missing letters generator. Pure functions, so the self-test can run it in Node.
//
// Every word it returns:
// - hides at least one letter and shows at least one,
// - keeps the first letter when asked to,
// - hides vowels only when asked to (a word with no vowels, like GYM, falls back to any letter),
// - tries not to hide two letters side by side, and
// - can't be read as another word on the same list: with CAT and CUT on one sheet, C _ T is
//   never shown, because a letter that tells them apart is put back.
// Words that can't be used come back in `problems` with the reason.

import { makeRng, shuffle } from './random.js'
import { MISSING_LEVELS, MISSING_SHARES } from './levels.js'

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U'])

/** True when `other` fits every shown letter of `letters` (same length, same letters where shown). */
export function fitsPattern(letters, hidden, other) {
  if (other.length !== letters.length) return false
  for (let i = 0; i < letters.length; i++) if (!hidden.has(i) && other[i] !== letters[i]) return false
  return true
}

/** Positions to hide, as a Set. */
export function pickHidden(letters, { share, which, keepFirst, rng }) {
  const n = letters.length
  let positions = [...Array(n).keys()]
  if (keepFirst) positions = positions.filter((i) => i !== 0)

  let pool = positions
  if (which === 'vowels') {
    const vowels = positions.filter((i) => VOWELS.has(letters[i]))
    if (vowels.length) pool = vowels
  }

  const target = Math.max(1, Math.min(n - 1, pool.length, Math.round(n * share)))
  const order = shuffle(pool, rng)
  const picked = new Set()
  for (const i of order) {
    if (picked.size >= target) break
    if (!picked.has(i - 1) && !picked.has(i + 1)) picked.add(i)
  }
  for (const i of order) {
    if (picked.size >= target) break
    picked.add(i)
  }
  return picked
}

/**
 * Puts letters back until no other list word fits the pattern. Returns false if that would
 * leave nothing hidden.
 */
function settle(letters, hidden, others) {
  for (const other of others) {
    if (!fitsPattern(letters, hidden, other)) continue
    const tell = [...hidden].find((i) => other[i] !== letters[i])
    if (tell === undefined || hidden.size === 1) return false
    hidden.delete(tell)
  }
  return hidden.size > 0
}

/**
 * @param {object} opts
 * @param {{display: string, letters: string}[]} opts.words  cleaned words (lib/puzzles/clean.js)
 * @param {'young'|'older'|'adults'} opts.level
 * @param {'few'|'some'|'many'} [opts.share]
 * @param {'vowels'|'any'} [opts.which]
 * @param {boolean} [opts.keepFirst]
 * @param {boolean} [opts.mixOrder]
 * @param {number} opts.seed
 */
export function makeMissingLetters({ words, level = 'older', share, which, keepFirst, mixOrder = false, seed = 1 }) {
  const settings = MISSING_LEVELS[level] || MISSING_LEVELS.older
  const rng = makeRng(seed)
  const shareValue = MISSING_SHARES[share ?? settings.share] ?? MISSING_SHARES.some
  const options = { share: shareValue, which: which ?? settings.which, keepFirst: keepFirst ?? settings.keepFirst, rng }
  const problems = []

  let list = []
  for (const w of words) {
    if (w.letters.length > settings.maxLetters) {
      problems.push({ word: w.display, reason: `is longer than ${settings.maxLetters} letters, the most for ${settings.label}` })
    } else if (w.letters.length < (options.keepFirst ? 3 : 2)) {
      problems.push({
        word: w.display,
        reason: options.keepFirst
          ? 'is too short: with the first letter kept, only one letter would be left to hide'
          : 'is too short to hide a letter and still show one',
      })
    } else list.push(w)
  }
  if (list.length > settings.maxWords) {
    for (const w of list.slice(settings.maxWords)) {
      problems.push({ word: w.display, reason: `is over the ${settings.label} limit of ${settings.maxWords} words` })
    }
    list = list.slice(0, settings.maxWords)
  }

  const allLetters = list.map((w) => w.letters)
  const items = []
  for (const w of list) {
    const others = allLetters.filter((l) => l !== w.letters)
    let hidden = null
    for (let tries = 0; tries < 30 && !hidden; tries++) {
      const pick = pickHidden(w.letters, options)
      if (settle(w.letters, pick, others)) hidden = pick
    }
    if (!hidden) {
      problems.push({ word: w.display, reason: "can't have letters hidden without looking like another word on your list" })
      continue
    }
    items.push({
      display: w.display,
      letters: w.letters,
      hidden: [...hidden].sort((a, b) => a - b),
      groups: w.display.split(' ').map((part) => part.length),
    })
  }

  const ordered = mixOrder ? shuffle(items, rng) : items
  let bank = shuffle(ordered.map((i) => i.display), rng)
  for (let i = 0; i < 20 && bank.length > 1 && bank.every((d, k) => d === ordered[k].display); i++) {
    bank = shuffle(bank, rng)
  }

  return { level, items: ordered, bank, problems, seed }
}
