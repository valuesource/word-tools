// Alphabetical order (ABC order) worksheet. Pure functions, so the self-test can run it in Node.
//
// Words are put in order letter by letter, ignoring spaces, so ICEBERG (ICEB…) comes before
// ICE CREAM (ICEC…), the way most dictionaries do it. The sheet never shows the
// words already in order, and `depth` says how many letters a child has to compare for the
// hardest pair (1 = the first letters are all different).

import { makeRng, shuffle } from './random.js'
import { ABC_LEVELS } from './levels.js'

export const abcCompare = (a, b) => (a.letters < b.letters ? -1 : a.letters > b.letters ? 1 : 0)

/** How many letters you must read to tell a and b apart (a shorter word that starts the other counts its full length + 1). */
export function lettersToCompare(a, b) {
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i++
  return i + 1
}

const inOrder = (list) => list.every((w, i) => i === 0 || abcCompare(list[i - 1], w) <= 0)

/**
 * @param {object} opts
 * @param {{display: string, letters: string}[]} opts.words  cleaned words (lib/puzzles/clean.js)
 * @param {'young'|'older'|'adults'} opts.level
 * @param {number} opts.seed
 */
export function makeAbcOrder({ words, level = 'older', seed = 1 }) {
  const settings = ABC_LEVELS[level] || ABC_LEVELS.older
  const rng = makeRng(seed)
  const problems = []

  let list = [...words]
  if (list.length > settings.maxWords) {
    for (const w of list.slice(settings.maxWords)) {
      problems.push({ word: w.display, reason: `is over the ${settings.label} limit of ${settings.maxWords} words` })
    }
    list = list.slice(0, settings.maxWords)
  }

  const sorted = [...list].sort(abcCompare)

  let shown = shuffle(list, rng)
  for (let i = 0; i < 30 && shown.length > 1 && (inOrder(shown) || shown[0] === sorted[0]); i++) {
    shown = shuffle(list, rng)
  }

  let depth = 1
  const sharedStarts = []
  for (let i = 1; i < sorted.length; i++) {
    const d = lettersToCompare(sorted[i - 1].letters, sorted[i].letters)
    depth = Math.max(depth, d)
    if (d > 1) sharedStarts.push([sorted[i - 1].display, sorted[i].display])
  }

  const position = new Map(sorted.map((w, i) => [w.letters, i + 1]))
  const items = shown.map((w) => ({ display: w.display, letters: w.letters, answer: position.get(w.letters) }))

  return { level, items, sorted: sorted.map((w) => w.display), depth, sharedStarts, problems, seed }
}
