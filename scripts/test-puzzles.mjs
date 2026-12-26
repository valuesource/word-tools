// Self-test for the word search and word scramble generators (lib/puzzles).
// Run with Node 22+:  node scripts/test-puzzles.mjs
// It re-checks every rule with its own code, on every topic list, every level and many shuffles,
// plus awkward lists (phrases, accents, duplicates, too-long words, AAA, LISTEN/SILENT).
// Prints OK and the counts, or the first failures and exits with code 1.

import { parseWordList } from '../lib/puzzles/clean.js'
import { makeWordSearch, readBack } from '../lib/puzzles/wordsearch.js'
import { makeScramble } from '../lib/puzzles/scramble.js'
import { BLOCKED } from '../lib/puzzles/screen.js'
import { ALL_VECTORS, MAX_GRID, SCRAMBLE_LEVELS, SEARCH_LEVELS, vectorsFor } from '../lib/puzzles/levels.js'
import { TOPICS } from '../lib/puzzles/topics.js'

const failures = []
const fail = (msg) => failures.length < 25 && failures.push(msg)
const sort = (s) => [...s].sort().join('')

const AWKWARD = [
  'polar bear, ice cream, café, naïve, jalapeño, tiger, tiger, a, 123, x-ray, rock-n-roll',
  'listen, silent, enlist, tinsel, inlets',
  'aaa, bb, go, no, on, cat, cats, act, scat',
  'supercalifragilisticexpialidocious, antidisestablishment, encyclopedia, hippopotamus',
  Array.from({ length: 35 }, (_, i) => 'abcdefghijklmnopqrstuvwxyz'.slice(i % 20, (i % 20) + 4 + (i % 5))).join('\n'),
  'mom, dad, racecar, level, noon, wow, kayak',
  'sun, son, sin, sit, sat, set, see, sea, bus, gas, tag, nap, pan, pin, tip',
]

// ---- Word search ----------------------------------------------------------------------------

function checkWordSearch(input, level, seed, label) {
  const { words, problems: cleanProblems } = parseWordList(input)
  const p = makeWordSearch({ words, level, seed })
  const n = p.size
  const settings = SEARCH_LEVELS[level]
  const allowed = new Set(vectorsFor(settings.directions).map(([r, c]) => `${r},${c}`))

  // Every word placed, or named with a reason.
  const accounted = p.placements.length + p.problems.length
  if (accounted !== words.length) fail(`${label}: ${words.length} words, ${p.placements.length} placed + ${p.problems.length} named`)
  for (const pr of [...cleanProblems, ...p.problems]) if (!pr.reason) fail(`${label}: ${pr.word} has no reason`)
  if (p.placements.length > settings.maxWords) fail(`${label}: over the word limit`)
  if (n > MAX_GRID) fail(`${label}: grid ${n} is over ${MAX_GRID}`)

  // Grid is full of capitals.
  for (const row of p.grid) for (const ch of row) if (!/^[A-Z]$/.test(ch)) fail(`${label}: bad cell "${ch}"`)

  const filler = p.grid.map((row) => row.map(() => true))
  for (const w of p.placements) {
    if (readBack(p.grid, w) !== w.letters) fail(`${label}: key mismatch for ${w.display}`)
    if (!allowed.has(`${w.dr},${w.dc}`)) fail(`${label}: ${w.display} runs a direction this level doesn't use`)
    for (let i = 0; i < w.letters.length; i++) filler[w.row + w.dr * i][w.col + w.dc * i] = false
  }

  // Each word once (independent search), except inside another placed word.
  const cellSets = p.placements.map((w) => new Set(w.letters.split('').map((_, i) => `${w.row + w.dr * i},${w.col + w.dc * i}`)))
  p.placements.forEach((w, wi) => {
    const L = w.letters.length
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++)
        for (const [dr, dc] of ALL_VECTORS) {
          let read = ''
          const keys = []
          for (let i = 0; i < L; i++) {
            const rr = r + dr * i
            const cc = c + dc * i
            if (rr < 0 || rr >= n || cc < 0 || cc >= n) break
            read += p.grid[rr][cc]
            keys.push(`${rr},${cc}`)
          }
          if (read !== w.letters) continue
          const own = keys.every((k) => cellSets[wi].has(k))
          const inside = cellSets.some((s, i) => i !== wi && keys.every((k) => s.has(k)))
          if (!own && !inside) fail(`${label}: ${w.display} appears twice (at ${r + 1},${c + 1})`)
        }
  })

  // No blocked word that uses a filler letter, in any of the 8 directions.
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++)
      for (const [dr, dc] of ALL_VECTORS)
        for (const bad of BLOCKED) {
          let read = ''
          let usesFiller = false
          for (let i = 0; i < bad.length; i++) {
            const rr = r + dr * i
            const cc = c + dc * i
            if (rr < 0 || rr >= n || cc < 0 || cc >= n) break
            read += p.grid[rr][cc]
            usesFiller ||= filler[rr][cc]
          }
          if (read === bad && usesFiller) fail(`${label}: filler spells ${bad} at ${r + 1},${c + 1}`)
        }
}

// ---- Word scramble --------------------------------------------------------------------------

function checkScramble(input, level, seed, label) {
  const { words } = parseWordList(input)
  const s = makeScramble({ words, level, seed, mixOrder: seed % 2 === 0 })
  const settings = SCRAMBLE_LEVELS[level]
  const listLetters = new Set(s.items.map((i) => i.letters))

  if (s.items.length + s.problems.length !== words.length) {
    fail(`${label}: ${words.length} words, ${s.items.length} mixed + ${s.problems.length} named`)
  }
  if (s.items.length > settings.maxWords) fail(`${label}: over the word limit`)
  for (const it of s.items) {
    const w = `${label}: ${it.display}`
    if (it.scrambled === it.letters) fail(`${w} not mixed`)
    if (sort(it.scrambled) !== sort(it.letters)) fail(`${w} letters don't match`)
    if (it.scrambled[0] === it.letters[0]) fail(`${w} starts with its own first letter`)
    if ([...listLetters].some((l) => l !== it.letters && l === it.scrambled)) fail(`${w} spells another list word`)
    if (BLOCKED.some((b) => it.scrambled.includes(b))) fail(`${w} spells a blocked word`)
    const moved = [...it.scrambled].filter((ch, i) => ch !== it.letters[i]).length
    if (moved < Math.ceil(it.letters.length / 2)) fail(`${w} moved only ${moved} letters`)
    if (it.letters.length > settings.maxLetters) fail(`${w} is longer than the level allows`)
    if (it.groups.reduce((a, b) => a + b, 0) !== it.letters.length) fail(`${w} blank groups don't add up`)
  }
  if (sort(s.bank.join('|')) !== sort(s.items.map((i) => i.display).join('|'))) fail(`${label}: word bank differs`)
  if (s.items.length > 2 && s.bank.every((d, k) => d === s.items[k].display)) fail(`${label}: word bank in worksheet order`)
}

// ---- Run ------------------------------------------------------------------------------------

let searches = 0
let scrambles = 0
const levels = Object.keys(SEARCH_LEVELS)

for (const [key, topic] of Object.entries(TOPICS)) {
  for (const level of levels) {
    for (let seed = 1; seed <= 25; seed++) {
      checkWordSearch(topic.words.join('\n'), level, seed * 101, `search ${key}/${level}/${seed}`)
      searches++
      checkScramble(topic.words.join('\n'), level, seed * 131, `scramble ${key}/${level}/${seed}`)
      scrambles++
    }
  }
}
AWKWARD.forEach((list, i) => {
  for (const level of levels) {
    for (let seed = 1; seed <= 2; seed++) {
      checkWordSearch(list, level, seed * 977, `search awkward#${i}/${level}/${seed}`)
      searches++
      checkScramble(list, level, seed * 983, `scramble awkward#${i}/${level}/${seed}`)
      scrambles++
    }
  }
})

// Topic lists are written to fit every word search level.
for (const [key, t] of Object.entries(TOPICS)) {
  if (t.words.length > SEARCH_LEVELS.young.maxWords) fail(`topic ${key} has more words than the youngest level takes`)
}

// Clean-up rules from the page copy.
const cleaned = parseWordList('polar bear\ncafé, Café; 42, a').words.map((w) => `${w.display}/${w.letters}`)
if (cleaned.join(' ') !== 'POLAR BEAR/POLARBEAR CAFE/CAFE') fail(`clean-up: got ${cleaned.join(' ')}`)
const aaa = makeScramble({ words: parseWordList('aaa').words, level: 'older', seed: 1 })
if (!aaa.problems.length || aaa.items.length) fail('AAA should be named, not mixed')

if (failures.length) {
  console.error(`FAILED (${failures.length}${failures.length === 25 ? '+' : ''} problems):`)
  for (const f of failures) console.error(' -', f)
  process.exit(1)
}
console.log(`OK: ${searches} word searches and ${scrambles} scramble sheets passed every check.`)
