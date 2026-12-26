// Word search generator. Pure functions, no browser APIs, so the self-test can run it in Node.
//
// Every puzzle it returns has been checked by this code:
// 1. Every word is placed, or it is listed in `problems` with the reason.
// 2. The answer key matches: each word is read back from the grid at the spot the key gives.
// 3. Each word appears once. A copy made by the filler letters is drawn again. A short word
//    inside a longer one (CAT inside CATS) is allowed.
// 4. Filler letters never spell a blocked word (lib/puzzles/screen.js) in any of the 8 directions.
//    The visitor's own words are never changed.

import { makeRng, randInt, shuffle } from './random.js'
import { findBlocked } from './screen.js'
import { ALL_VECTORS, MAX_GRID, MIN_GRID, SEARCH_LEVELS, vectorsFor } from './levels.js'

// Roughly how often each letter appears in English text, as a bag to draw filler from.
const ENGLISH =
  'EEEEEEEEEEEETTTTTTTTTAAAAAAAAOOOOOOOIIIIIIINNNNNNNSSSSSSHHHHHHRRRRRRDDDDLLLLCCCUUUMMMWWFFGGYYPPBBVKJXQZ'

const LAYOUT_TRIES = 40
const CLEAN_ROUNDS = 400

const keyOf = (r, c) => `${r},${c}`

function englishLetter(rng) {
  return ENGLISH[randInt(ENGLISH.length, rng)]
}

/** All straight lines through the grid in 4 directions; reading each both ways covers all 8. */
function gridLines(n) {
  const lines = []
  for (let r = 0; r < n; r++) lines.push(Array.from({ length: n }, (_, c) => [r, c]))
  for (let c = 0; c < n; c++) lines.push(Array.from({ length: n }, (_, r) => [r, c]))
  for (let start = -(n - 1); start <= n - 1; start++) {
    const down = []
    const up = []
    for (let c = 0; c < n; c++) {
      const rDown = c - start
      if (rDown >= 0 && rDown < n) down.push([rDown, c])
      const rUp = n - 1 - (c - start)
      if (rUp >= 0 && rUp < n) up.push([rUp, c])
    }
    if (down.length >= 2) lines.push(down)
    if (up.length >= 2) lines.push(up)
  }
  return lines
}

/** Every place `letters` can be read in the grid, in any of the 8 directions: arrays of cells. */
export function findOccurrences(grid, letters) {
  const n = grid.length
  const L = letters.length
  const found = []
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c] !== letters[0]) continue
      for (const [dr, dc] of ALL_VECTORS) {
        const r1 = r + dr * (L - 1)
        const c1 = c + dc * (L - 1)
        if (r1 < 0 || r1 >= n || c1 < 0 || c1 >= n) continue
        let ok = true
        for (let i = 1; i < L; i++) {
          if (grid[r + dr * i][c + dc * i] !== letters[i]) {
            ok = false
            break
          }
        }
        if (ok) found.push(Array.from({ length: L }, (_, i) => [r + dr * i, c + dc * i]))
      }
    }
  }
  return found
}

function placeWords(list, n, vectors, rng) {
  const grid = Array.from({ length: n }, () => Array(n).fill(null))
  const placements = []
  const unplaced = []

  // Longest first (ties in random order), each tried at every start cell and direction in random order.
  const order = shuffle(list, rng).sort((a, b) => b.letters.length - a.letters.length)
  const starts = []
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) for (const v of vectors) starts.push([r, c, v])

  for (const word of order) {
    const L = word.letters.length
    let placed = null
    for (const [r, c, [dr, dc]] of shuffle(starts, rng)) {
      const r1 = r + dr * (L - 1)
      const c1 = c + dc * (L - 1)
      if (r1 < 0 || r1 >= n || c1 < 0 || c1 >= n) continue
      let fits = true
      let fresh = 0
      for (let i = 0; i < L; i++) {
        const ch = grid[r + dr * i][c + dc * i]
        if (ch === null) fresh++
        else if (ch !== word.letters[i]) {
          fits = false
          break
        }
      }
      if (!fits || fresh === 0) continue // must add at least one new square
      placed = { ...word, row: r, col: c, dr, dc }
      break
    }
    if (!placed) {
      unplaced.push(word)
      continue
    }
    placed.cells = Array.from({ length: L }, (_, i) => [placed.row + placed.dr * i, placed.col + placed.dc * i])
    placed.cells.forEach(([r, c], i) => (grid[r][c] = word.letters[i]))
    placements.push(placed)
  }

  return { grid, placements, unplaced }
}

/**
 * Fill the empty squares, then redraw filler letters until the grid passes checks 3 and 4.
 * Returns false when a check fails on the words' own letters alone (needs a new layout).
 */
function fillAndClean(grid, placements, borrow, rng) {
  const n = grid.length
  const filler = grid.map((row) => row.map((ch) => ch === null))
  const pool = placements.map((p) => p.letters).join('')
  const draw = (useBorrow) => (useBorrow && pool && rng() < borrow ? pool[randInt(pool.length, rng)] : englishLetter(rng))

  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (filler[r][c]) grid[r][c] = draw(true)

  const lines = gridLines(n)
  const cellSets = placements.map((p) => new Set(p.cells.map(([r, c]) => keyOf(r, c))))

  for (let round = 0; round < CLEAN_ROUNDS; round++) {
    const redraw = new Set()

    // Check 4: blocked words, read both ways along every line.
    for (const cells of lines) {
      const text = cells.map(([r, c]) => grid[r][c]).join('')
      const reversed = [...text].reverse().join('')
      const hits = [
        ...findBlocked(text).map(([s, e]) => cells.slice(s, e)),
        ...findBlocked(reversed).map(([s, e]) => cells.slice(cells.length - e, cells.length - s)),
      ]
      for (const hit of hits) {
        const fill = hit.filter(([r, c]) => filler[r][c])
        // Spelled only by the visitor's own words: their words are never changed.
        fill.forEach(([r, c]) => redraw.add(keyOf(r, c)))
      }
    }

    // Check 3: each word once.
    for (let w = 0; w < placements.length; w++) {
      for (const cells of findOccurrences(grid, placements[w].letters)) {
        const keys = cells.map(([r, c]) => keyOf(r, c))
        const own = keys.length === cellSets[w].size && keys.every((k) => cellSets[w].has(k)) // incl. palindromes
        if (own) continue
        const insideAnother = cellSets.some((set, i) => i !== w && keys.every((k) => set.has(k))) // CAT in CATS
        if (insideAnother) continue
        const fill = cells.filter(([r, c]) => filler[r][c])
        if (!fill.length) return false // a second copy made only of placed words: try another layout
        fill.forEach(([r, c]) => redraw.add(keyOf(r, c)))
      }
    }

    if (!redraw.size) return true
    for (const k of redraw) {
      const [r, c] = k.split(',').map(Number)
      grid[r][c] = draw(false)
    }
  }
  return false
}

/** Check 2: read each word back from the grid at the spot the key gives. */
export function readBack(grid, p) {
  return Array.from({ length: p.letters.length }, (_, i) => grid[p.row + p.dr * i]?.[p.col + p.dc * i]).join('')
}

/**
 * @param {object} opts
 * @param {{display: string, letters: string}[]} opts.words  cleaned words (lib/puzzles/clean.js)
 * @param {'young'|'older'|'adults'} opts.level
 * @param {number} [opts.size]        requested grid size; grows to fit the longest word
 * @param {string[]} [opts.directions] ids from DIRECTION_OPTIONS
 * @param {number} opts.seed
 */
export function makeWordSearch({ words, level = 'older', size, directions, seed = 1 }) {
  const settings = SEARCH_LEVELS[level] || SEARCH_LEVELS.older
  const dirs = directions?.length ? directions : settings.directions
  const vectors = vectorsFor(dirs)
  const problems = []

  let list = []
  for (const w of words) {
    if (w.letters.length > MAX_GRID) {
      problems.push({ word: w.display, reason: `is longer than ${MAX_GRID} letters, the largest grid that prints clearly` })
    } else list.push(w)
  }
  if (list.length > settings.maxWords) {
    for (const w of list.slice(settings.maxWords)) {
      problems.push({ word: w.display, reason: `is over the ${settings.label} limit of ${settings.maxWords} words` })
    }
    list = list.slice(0, settings.maxWords)
  }

  const requested = Math.min(MAX_GRID, Math.max(MIN_GRID, Number(size) || settings.size))
  const longest = Math.max(0, ...list.map((w) => w.letters.length))
  const n = Math.min(MAX_GRID, Math.max(requested, longest))

  let best = null
  for (let attempt = 0; attempt < LAYOUT_TRIES; attempt++) {
    const rng = makeRng((seed + attempt * 7919) >>> 0)
    const layout = placeWords(list, n, vectors, rng)
    if (!fillAndClean(layout.grid, layout.placements, settings.borrow, rng)) continue
    if (!best || layout.placements.length > best.placements.length) best = layout
    if (!layout.unplaced.length) break
  }

  if (!best) {
    // Extremely unlikely; fall back to an empty puzzle rather than an unchecked one.
    best = { grid: Array.from({ length: n }, () => Array(n).fill('')), placements: [], unplaced: list }
  }

  for (const w of best.unplaced) {
    problems.push({ word: w.display, reason: `didn't fit in a ${n} by ${n} grid. Try a bigger grid or the next level up` })
  }
  for (const p of best.placements) {
    if (readBack(best.grid, p) !== p.letters) throw new Error(`Answer key mismatch for ${p.display}`)
  }

  // Keep the visitor's order for the word list under the puzzle.
  const placedSet = new Set(best.placements.map((p) => p.letters))
  const placements = list.filter((w) => placedSet.has(w.letters)).map((w) => best.placements.find((p) => p.letters === w.letters))

  return { level, size: n, requestedSize: requested, directions: dirs, grid: best.grid, placements, problems, seed }
}
