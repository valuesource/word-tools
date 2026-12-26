// Self-test for the word search and word scramble generators (lib/puzzles).
// Run with Node 22+:  node scripts/test-puzzles.mjs
// It re-checks every rule with its own code, on every topic list, every level and many shuffles,
// plus awkward lists (phrases, accents, duplicates, too-long words, AAA, LISTEN/SILENT).
// Prints OK and the counts, or the first failures and exits with code 1.

import { parseWordList } from '../lib/puzzles/clean.js'
import { makeWordSearch, readBack } from '../lib/puzzles/wordsearch.js'
import { makeScramble } from '../lib/puzzles/scramble.js'
import { makeMissingLetters, fitsPattern } from '../lib/puzzles/missing.js'
import { makeAbcOrder } from '../lib/puzzles/abc.js'
import { makeMatching } from '../lib/puzzles/matching.js'
import { BLOCKED } from '../lib/puzzles/screen.js'
import {
  ABC_LEVELS,
  ALL_VECTORS,
  MATCHING_LEVELS,
  MAX_GRID,
  MISSING_LEVELS,
  SCRAMBLE_LEVELS,
  SEARCH_LEVELS,
  vectorsFor,
} from '../lib/puzzles/levels.js'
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

// ---- Missing letters, ABC order, matching -----------------------------------------------------

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U'])
let missingSheets = 0
let abcSheets = 0
let matchingSheets = 0

function checkMissing(input, level, opts, seed, label) {
  const { words } = parseWordList(input)
  const s = makeMissingLetters({ words, level, seed, ...opts })
  const settings = MISSING_LEVELS[level]
  const which = opts.which ?? settings.which
  const keepFirst = opts.keepFirst ?? settings.keepFirst
  if (s.items.length + s.problems.length !== words.length) fail(`${label}: ${words.length} words, ${s.items.length} + ${s.problems.length}`)
  for (const pr of s.problems) if (!pr.reason) fail(`${label}: ${pr.word} has no reason`)
  if (s.items.length > settings.maxWords) fail(`${label}: over the word limit`)
  const all = s.items.map((i) => i.letters)
  for (const it of s.items) {
    const w = `${label}: ${it.display}`
    const hidden = new Set(it.hidden)
    if (!hidden.size) fail(`${w} hides nothing`)
    if (hidden.size >= it.letters.length) fail(`${w} hides every letter`)
    if ([...hidden].some((i) => i < 0 || i >= it.letters.length)) fail(`${w} hides a position outside the word`)
    if (keepFirst && hidden.has(0)) fail(`${w} hides the first letter`)
    const hasVowel = [...it.letters].some((ch, i) => VOWELS.has(ch) && !(keepFirst && i === 0))
    if (which === 'vowels' && hasVowel && [...hidden].some((i) => !VOWELS.has(it.letters[i]))) fail(`${w} hides a consonant`)
    for (const other of all) if (other !== it.letters && fitsPattern(it.letters, hidden, other)) fail(`${w} also reads as ${other}`)
    if (it.groups.reduce((a, b) => a + b, 0) !== it.letters.length) fail(`${w} groups don't add up`)
  }
  if (sort(s.bank.join('|')) !== sort(s.items.map((i) => i.display).join('|'))) fail(`${label}: word bank differs`)
  missingSheets++
}

function checkAbc(input, level, seed, label) {
  const { words } = parseWordList(input)
  const s = makeAbcOrder({ words, level, seed })
  const settings = ABC_LEVELS[level]
  if (s.items.length + s.problems.length !== words.length) fail(`${label}: words don't add up`)
  if (s.items.length > settings.maxWords) fail(`${label}: over the word limit`)
  const expect = [...s.items].sort((a, b) => (a.letters < b.letters ? -1 : 1)).map((i) => i.display)
  if (expect.join('|') !== s.sorted.join('|')) fail(`${label}: key not in ABC order`)
  if (s.items.length > 1) {
    if (s.items.map((i) => i.display).join('|') === s.sorted.join('|')) fail(`${label}: shown already in order`)
    if (s.items[0].display === s.sorted[0]) fail(`${label}: first word shown is the first answer`)
  }
  for (const it of s.items) if (s.sorted[it.answer - 1] !== it.display) fail(`${label}: ${it.display} numbered ${it.answer}`)
  abcSheets++
}

function checkMatching(input, level, seed, label, mixOrder) {
  const { words } = parseWordList(input)
  const meanings = Object.fromEntries(words.map((w, i) => [w.letters, i % 7 === 6 ? '' : `Meaning number ${i} for ${w.letters.length} letters`]))
  const s = makeMatching({ words, meanings, level, seed, mixOrder })
  const settings = MATCHING_LEVELS[level]
  if (s.items.length + s.problems.length !== words.length) fail(`${label}: words don't add up`)
  if (s.items.length > settings.maxWords) fail(`${label}: over the word limit`)
  if (s.meanings.length !== s.items.length) fail(`${label}: ${s.meanings.length} meanings for ${s.items.length} words`)
  s.items.forEach((it, i) => {
    const row = s.meanings.findIndex((m) => m.label === it.answer)
    if (row < 0 || s.meanings[row].meaning !== it.meaning) fail(`${label}: ${it.display} key points to the wrong meaning`)
    if (s.items.length > 1 && row === i) fail(`${label}: ${it.display} sits next to its own meaning`)
  })
  matchingSheets++
}

const allLists = [...Object.values(TOPICS).map((t) => t.words.join('\n')), ...AWKWARD, 'cat, cut, cot, cap, cop, cup, hat, hot, hut, gym, sky, fly']
allLists.forEach((list, li) => {
  for (const level of levels) {
    for (let seed = 1; seed <= 8; seed++) {
      checkMissing(list, level, {}, seed * 389, `missing #${li}/${level}/${seed}`)
      checkMissing(list, level, { which: 'vowels', share: 'many', keepFirst: true }, seed * 397, `missing-v #${li}/${level}/${seed}`)
      checkMissing(list, level, { which: 'any', share: 'few', keepFirst: false }, seed * 401, `missing-a #${li}/${level}/${seed}`)
      checkAbc(list, level, seed * 409, `abc #${li}/${level}/${seed}`)
      checkMatching(list, level, seed * 419, `match #${li}/${level}/${seed}`, seed % 2 === 0)
    }
  }
})

// Fixed cases from the page copy.
const catCut = makeMissingLetters({ words: parseWordList('cat, cut').words, level: 'older', which: 'vowels', seed: 3 })
if (catCut.items.length + catCut.problems.length !== 2) fail('CAT/CUT: words lost')
const iceOrder = makeAbcOrder({ words: parseWordList('ice cream, iceberg').words, level: 'older', seed: 1 })
if (iceOrder.sorted.join('|') !== 'ICEBERG|ICE CREAM') fail(`ABC: ICEBERG should come before ICE CREAM, got ${iceOrder.sorted.join(', ')}`)
const carOrder = makeAbcOrder({ words: parseWordList('cart, card, car, care').words, level: 'older', seed: 1 })
if (carOrder.sorted.join('|') !== 'CAR|CARD|CARE|CART') fail(`ABC: got ${carOrder.sorted.join(', ')}`)
if (carOrder.depth !== 4) fail(`ABC: CAR/CARD should need 4 letters, got ${carOrder.depth}`)

if (failures.length) {
  console.error(`FAILED (${failures.length}${failures.length === 25 ? '+' : ''} problems):`)
  for (const f of failures) console.error(' -', f)
  process.exit(1)
}
console.log(
  `OK: ${searches} word searches, ${scrambles} scramble sheets, ${missingSheets} missing-letter sheets, ${abcSheets} ABC order sheets and ${matchingSheets} matching sheets passed every check.`,
)
