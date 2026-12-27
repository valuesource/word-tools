// Self-test for the Teacher Pack PDFs and rules (lib/teacherPack).
// Run with Node 22+:  node scripts/test-teacher-pack.mjs
// Prints OK and the counts, or the first failures and exits with code 1.
// The API routes, Stripe and Supabase are checked separately (see WORDTOOLS_JOURNAL.md).

import { PDFDocument } from 'pdf-lib'
import { makeTeacherPdf, makeVersions, readPdfRequest, safeText } from '../lib/teacherPack/pdf.js'
import { MAX_VERSIONS, isActiveMembership, versionSeed } from '../lib/teacherPack/config.js'
import { parseWordList } from '../lib/puzzles/clean.js'
import { makeWordSearch } from '../lib/puzzles/wordsearch.js'
import { makeScramble } from '../lib/puzzles/scramble.js'
import { SCRAMBLE_LEVELS, SEARCH_LEVELS } from '../lib/puzzles/levels.js'
import { TOPICS } from '../lib/puzzles/topics.js'

const failures = []
const fail = (msg) => failures.length < 25 && failures.push(msg)
let pdfs = 0
let pages = 0

const LISTS = [
  TOPICS.animals.words.join('\n'),
  TOPICS.christmas.words.join('\n'), // has CANDY CANE
  Array.from({ length: 30 }, (_, i) => 'abcdefghijklmnopqrstuvwxyz'.slice(i % 18, (i % 18) + 4 + (i % 6))).join('\n'),
]

for (const tool of ['search', 'scramble']) {
  const levels = Object.keys(tool === 'search' ? SEARCH_LEVELS : SCRAMBLE_LEVELS)
  for (const level of levels) {
    for (const paper of ['letter', 'a4']) {
      for (const [li, words] of LISTS.entries()) {
        for (const versions of [1, 5, MAX_VERSIONS]) {
          if (versions === MAX_VERSIONS && (paper === 'a4' || li !== 0)) continue // keep the run quick
          const seed = 1000 + li * 17 + versions
          const label = `${tool}/${level}/${paper}/list${li}/${versions}v`
          const body = {
            tool,
            words,
            level,
            seed,
            versions,
            paper,
            look: { title: `Test ${tool}`, nameLine: true, letterSize: 'normal', hint: SCRAMBLE_LEVELS[level].hint, wordBank: level === 'young' },
            ...(tool === 'search' ? { size: SEARCH_LEVELS[level].size, directions: SEARCH_LEVELS[level].directions } : { mixOrder: false }),
          }
          const { options, error } = readPdfRequest(body)
          if (error) {
            fail(`${label}: request refused: ${error}`)
            continue
          }
          const { bytes, pages: n, puzzles } = await makeTeacherPdf(options)
          pdfs++
          pages += n
          if (n !== versions * 2) fail(`${label}: ${n} pages for ${versions} versions (want ${versions * 2})`)

          const doc = await PDFDocument.load(bytes)
          if (doc.getPageCount() !== n) fail(`${label}: saved PDF has ${doc.getPageCount()} pages`)
          const first = doc.getPage(0)
          const want = paper === 'a4' ? [595, 842] : [612, 792]
          if (Math.round(first.getWidth()) !== want[0] || Math.round(first.getHeight()) !== want[1]) {
            fail(`${label}: page size ${first.getWidth()}x${first.getHeight()}`)
          }

          // Version 1 is exactly what the page shows for the same words, settings and seed.
          const parsed = parseWordList(words).words
          const screen =
            tool === 'search'
              ? makeWordSearch({ words: parsed, level, size: options.size, directions: options.directions, seed })
              : makeScramble({ words: parsed, level, mixOrder: false, seed })
          const sig = (p) => (tool === 'search' ? p.grid.map((r) => r.join('')).join('/') : p.items.map((i) => i.scrambled).join('/'))
          if (sig(puzzles[0]) !== sig(screen)) fail(`${label}: version 1 doesn't match the screen`)

          // Every version is its own puzzle.
          if (versions > 1) {
            const distinct = new Set(puzzles.map(sig)).size
            if (distinct !== versions) fail(`${label}: only ${distinct} different puzzles in ${versions} versions`)
          }
          for (const [k, p] of puzzles.entries()) {
            const count = tool === 'search' ? p.placements.length : p.items.length
            if (!count) fail(`${label}: version ${k + 1} is empty`)
          }
        }
      }
    }
  }
}

// Same request twice gives the same puzzles (a teacher can download again and get the same PDF).
{
  const { options } = readPdfRequest({ tool: 'search', words: LISTS[0], level: 'older', seed: 42, versions: 3 })
  const a = makeVersions(options).map((p) => p.grid.flat().join(''))
  const b = makeVersions(options).map((p) => p.grid.flat().join(''))
  if (a.join() !== b.join()) fail('same request gave different puzzles')
}

// Request checks.
const bad = [
  [{ tool: 'nope', words: 'cat' }, 'unknown tool'],
  [{ tool: 'search', words: 'x'.repeat(5000) }, 'too long'],
]
for (const [body, why] of bad) if (!readPdfRequest(body).error) fail(`request not refused: ${why}`)
{
  const { options } = readPdfRequest({ tool: 'scramble', words: 'cat', versions: 999, level: 'bogus', paper: 'legal' })
  if (options.versions !== MAX_VERSIONS) fail(`versions not capped: ${options.versions}`)
  if (options.level !== 'older') fail('bad level not reset')
  if (options.paper !== 'letter') fail('bad paper not reset')
  const s = readPdfRequest({ tool: 'search', words: 'cat', size: 99, directions: ['sideways'] }).options
  if (s.size !== SEARCH_LEVELS.older.size) fail('bad grid size not reset')
  if (s.directions.join() !== SEARCH_LEVELS.older.directions.join()) fail('bad directions not reset')
  const zero = readPdfRequest({ tool: 'search', words: 'cat', versions: 0 }).options
  if (zero.versions !== 1) fail('0 versions not raised to 1')
}
const safe = safeText('“Smart” quotes — and émoji 🎄 ok')
if (safe !== '"Smart" quotes - and émoji ok') fail(`safeText: ${safe}`)

// Version seeds: version 1 is the screen seed; the rest differ.
if (versionSeed(77, 1) !== 77) fail('version 1 seed is not the screen seed')
if (new Set(Array.from({ length: MAX_VERSIONS }, (_, i) => versionSeed(77, i + 1))).size !== MAX_VERSIONS) fail('version seeds repeat')

// Membership rule (the same rule is in supabase/teacher-pack.sql).
const day = 86400000
const now = Date.now()
const cases = [
  [null, false],
  [{ status: 'active', current_period_end: new Date(now + day).toISOString() }, true],
  [{ status: 'trialing', current_period_end: new Date(now + day).toISOString() }, true],
  [{ status: 'past_due', current_period_end: new Date(now + day).toISOString() }, true],
  [{ status: 'active', current_period_end: new Date(now - day).toISOString() }, false],
  [{ status: 'canceled', current_period_end: new Date(now + day).toISOString() }, false],
  [{ status: 'incomplete', current_period_end: null }, false],
  [{ status: 'unpaid', current_period_end: new Date(now + day).toISOString() }, false],
  [{ status: 'active', current_period_end: null }, true],
]
for (const [row, want] of cases) if (isActiveMembership(row, now) !== want) fail(`isActiveMembership(${JSON.stringify(row)}) should be ${want}`)

if (failures.length) {
  console.error(`FAILED (${failures.length}${failures.length === 25 ? '+' : ''} problems):`)
  for (const f of failures) console.error(' -', f)
  process.exit(1)
}
console.log(`OK: ${pdfs} PDFs, ${pages} pages; versions, request checks and membership rules passed.`)
