// Teacher Pack PDFs: word searches and word scrambles drawn with pdf-lib, each version followed
// by its answer key. The puzzles are made again from the same words, settings and seed as the
// page (lib/puzzles), so version 1 is exactly the puzzle on screen; versions 2+ use
// versionSeed(). Pure Node (no Next imports), so scripts/test-teacher-pack.mjs can run it.
//
// Standard PDF fonts only cover Western European letters (WinAnsi), so titles and
// instructions are passed through safeText(); the puzzle letters are always A–Z.

import { LineCapStyle, PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import { parseWordList } from '../puzzles/clean.js'
import { makeWordSearch } from '../puzzles/wordsearch.js'
import { makeScramble } from '../puzzles/scramble.js'
import { DIRECTION_OPTIONS, MAX_GRID, MIN_GRID, SCRAMBLE_LEVELS, SEARCH_LEVELS, describeDirections, directionName } from '../puzzles/levels.js'
import { MAX_LIST_TEXT, MAX_VERSIONS, versionSeed } from './config.js'

const PAPER = { letter: [612, 792], a4: [595.28, 841.89] }
const MARGIN = 36 // 0.5 inch, the same as the page's print margin
const INK = rgb(0.07, 0.07, 0.07)
const LETTER_SCALE = { large: 0.72, normal: 0.58, small: 0.46 }

const QUOTES = { '‘': "'", '’': "'", '“': '"', '”': '"', '–': '-', '—': '-', '…': '...' }

/** Text the standard fonts can draw: straight quotes, Latin-1 letters, nothing else. */
export function safeText(text, max = 200) {
  return String(text || '')
    .replace(/[‘’“”–—…]/g, (c) => QUOTES[c])
    .replace(/[^ -~ -ÿ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
}

const cased = (s, lowercase) => (lowercase ? s.toLowerCase() : s)

/** Checks and tidies what the browser sent. Returns { options } or { error }. */
export function readPdfRequest(body) {
  const b = body && typeof body === 'object' ? body : {}
  const tool = b.tool === 'scramble' ? 'scramble' : b.tool === 'search' ? 'search' : null
  if (!tool) return { error: 'Unknown worksheet type.' }
  const words = String(b.words || '')
  if (words.length > MAX_LIST_TEXT) return { error: 'That word list is too long.' }
  const levels = tool === 'search' ? SEARCH_LEVELS : SCRAMBLE_LEVELS
  const level = Object.hasOwn(levels, b.level) ? b.level : 'older'
  const versions = Math.min(MAX_VERSIONS, Math.max(1, Math.floor(Number(b.versions) || 1)))
  const seed = Number.isFinite(Number(b.seed)) ? Number(b.seed) >>> 0 : 1
  const paper = b.paper === 'a4' ? 'a4' : 'letter'
  const look = b.look || {}
  const options = {
    tool,
    words,
    level,
    versions,
    seed,
    paper,
    look: {
      title: safeText(look.title, 80),
      nameLine: look.nameLine !== false,
      instructions: safeText(look.instructions, 300),
      lowercase: Boolean(look.lowercase),
      letterSize: Object.hasOwn(LETTER_SCALE, look.letterSize) ? look.letterSize : 'normal',
      hint: ['first', 'blanks', 'none'].includes(look.hint) ? look.hint : SCRAMBLE_LEVELS[level]?.hint || 'blanks',
      wordBank: Boolean(look.wordBank),
    },
  }
  if (tool === 'search') {
    const ids = DIRECTION_OPTIONS.map((d) => d.id)
    const dirs = Array.isArray(b.directions) ? b.directions.filter((d) => ids.includes(d)) : []
    options.directions = dirs.length ? dirs : SEARCH_LEVELS[level].directions
    const size = Math.floor(Number(b.size))
    options.size = size >= MIN_GRID && size <= MAX_GRID ? size : SEARCH_LEVELS[level].size
  } else {
    options.mixOrder = Boolean(b.mixOrder)
  }
  return { options }
}

/** The puzzles for every version, made exactly as the page makes them. */
export function makeVersions(options) {
  const { words } = parseWordList(options.words)
  const out = []
  for (let k = 1; k <= options.versions; k++) {
    const seed = versionSeed(options.seed, k)
    out.push(
      options.tool === 'search'
        ? makeWordSearch({ words, level: options.level, size: options.size, directions: options.directions, seed })
        : makeScramble({ words, level: options.level, mixOrder: options.mixOrder, seed }),
    )
  }
  return out
}

// ---- Drawing helpers ------------------------------------------------------------------------

function wrap(text, font, size, width) {
  const lines = []
  let line = ''
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (font.widthOfTextAtSize(next, size) <= width || !line) line = next
    else {
      lines.push(line)
      line = word
    }
  }
  if (line) lines.push(line)
  return lines
}

/** Title, name/date line and instructions. Returns the y below them. */
function drawHeader(page, fonts, { title, nameLine, instructions }, top, width) {
  let y = top - 20
  page.drawText(title, { x: MARGIN, y, size: 20, font: fonts.bold, color: INK })
  y -= 26
  if (nameLine) {
    page.drawText('Name:', { x: MARGIN, y, size: 11, font: fonts.regular, color: INK })
    page.drawLine({ start: { x: MARGIN + 36, y: y - 2 }, end: { x: MARGIN + 236, y: y - 2 }, thickness: 0.8, color: INK })
    page.drawText('Date:', { x: MARGIN + 262, y, size: 11, font: fonts.regular, color: INK })
    page.drawLine({ start: { x: MARGIN + 292, y: y - 2 }, end: { x: MARGIN + 412, y: y - 2 }, thickness: 0.8, color: INK })
    y -= 22
  }
  if (instructions) {
    for (const line of wrap(instructions, fonts.regular, 11, width)) {
      page.drawText(line, { x: MARGIN, y, size: 11, font: fonts.regular, color: INK })
      y -= 15
    }
    y -= 4
  }
  return y
}

function centered(page, text, font, size, cx, y) {
  page.drawText(text, { x: cx - font.widthOfTextAtSize(text, size) / 2, y, size, font, color: INK })
}

/** Lays a list out in columns, top to bottom. Returns the y below it. */
function drawColumns(page, items, { x, y, width, cols, rowHeight, draw }) {
  const perCol = Math.ceil(items.length / cols)
  const colW = width / cols
  items.forEach((item, i) => {
    const c = Math.floor(i / perCol)
    const r = i % perCol
    draw(item, x + c * colW, y - r * rowHeight, colW, i)
  })
  return y - perCol * rowHeight
}

// ---- Word search ----------------------------------------------------------------------------

function drawSearchPage(doc, fonts, puzzle, look, paper, label, isKey) {
  const [W, H] = PAPER[paper]
  const page = doc.addPage([W, H])
  const width = W - 2 * MARGIN
  const words = puzzle.placements
  const n = puzzle.size
  const instructions = look.instructions || `Find each word in the grid. Words go ${describeDirections(puzzle.directions)}.`
  const title = `${look.title || 'Word Search'}${isKey ? ': answer key' : ''}${label}`
  let y = drawHeader(page, fonts, { title, nameLine: look.nameLine && !isKey, instructions: isKey ? '' : instructions }, H - MARGIN, width)

  // Space under the grid for the word bank (puzzle) or the answer list (key).
  const listCols = isKey ? 2 : words.length > 20 ? 5 : words.length > 16 ? 4 : 3
  const listSize = isKey ? 9 : words.length > 20 ? 10 : words.length > 16 ? 10.5 : 12
  const listRow = listSize + (isKey ? 3 : 5)
  const listH = Math.ceil(words.length / listCols) * listRow + 14
  const maxGrid = isKey ? Math.min(width, 0.54 * 72 * n, 5.4 * 72) : Math.min(width, 0.62 * 72 * n, 6.1 * 72)
  const gridW = Math.max(120, Math.min(maxGrid, y - MARGIN - listH - 10))
  const cell = gridW / n
  const gx = (W - gridW) / 2
  const gyTop = y - 6

  page.drawRectangle({ x: gx, y: gyTop - gridW, width: gridW, height: gridW, borderWidth: 2, borderColor: INK })
  const size = cell * LETTER_SCALE[look.letterSize]
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const ch = cased(puzzle.grid[r][c], look.lowercase)
      const cy = gyTop - (r + 0.5) * cell - size * 0.36
      centered(page, ch, fonts.bold, size, gx + (c + 0.5) * cell, cy)
    }
  }
  if (isKey) {
    for (const p of words) {
      const end = p.letters.length - 1
      page.drawLine({
        start: { x: gx + (p.col + 0.5) * cell, y: gyTop - (p.row + 0.5) * cell },
        end: { x: gx + (p.col + p.dc * end + 0.5) * cell, y: gyTop - (p.row + p.dr * end + 0.5) * cell },
        thickness: cell * 0.6,
        color: INK,
        opacity: 0.22,
        lineCap: LineCapStyle.Round,
      })
    }
  }
  y = gyTop - gridW - 20

  const list = isKey ? [...words].sort((a, b) => a.display.localeCompare(b.display)) : words
  drawColumns(page, list, {
    x: MARGIN,
    y,
    width,
    cols: listCols,
    rowHeight: listRow,
    draw: (p, x, yy) => {
      if (isKey) {
        const name = cased(p.display, look.lowercase)
        page.drawText(name, { x, y: yy, size: listSize, font: fonts.bold, color: INK })
        page.drawText(`: row ${p.row + 1}, column ${p.col + 1}, ${directionName(p.dr, p.dc)}`, {
          x: x + fonts.bold.widthOfTextAtSize(name, listSize),
          y: yy,
          size: listSize,
          font: fonts.regular,
          color: INK,
        })
      } else {
        page.drawText(cased(p.display, look.lowercase), { x, y: yy, size: listSize, font: fonts.bold, color: INK })
      }
    },
  })
}

// ---- Word scramble --------------------------------------------------------------------------

function drawBlanks(page, fonts, item, look, x, y, colW, size, isKey) {
  const cellW = size * 1.1
  const gap = size * 0.33
  const groupGap = size
  let cx = x
  let index = 0
  item.groups.forEach((len) => {
    if (cx + len * (cellW + gap) > x + colW - 8 && cx > x) {
      // Long phrases wrap inside their column.
      cx = x
      y -= size * 1.6
    }
    for (let i = 0; i < len; i++, index++) {
      page.drawLine({ start: { x: cx, y: y - 2 }, end: { x: cx + cellW, y: y - 2 }, thickness: 1.4, color: INK })
      const show = isKey || (look.hint === 'first' && index === 0)
      if (show) centered(page, cased(item.letters[index], look.lowercase), fonts.mono, size, cx + cellW / 2, y + 1)
      cx += cellW + gap
    }
    cx += groupGap
  })
}

function drawScramblePage(doc, fonts, sheet, look, paper, label, isKey) {
  const [W, H] = PAPER[paper]
  const page = doc.addPage([W, H])
  const width = W - 2 * MARGIN
  const items = sheet.items
  let instructions = look.instructions
  if (!instructions) {
    instructions = 'Unscramble the letters to spell each word.'
    if (look.hint === 'first') instructions += ' The first letter is filled in for you.'
    if (look.wordBank) instructions += ' Check your answers against the word bank.'
  }
  const title = `${look.title || 'Word Scramble'}${isKey ? ': answer key' : ''}${label}`
  let y = drawHeader(page, fonts, { title, nameLine: look.nameLine && !isKey, instructions: isKey ? '' : instructions }, H - MARGIN, width)

  const cols = items.length > 20 ? 3 : items.length > 8 ? 2 : 1
  const mixSize = cols === 3 ? 11 : 14
  const blankSize = cols === 3 ? 10 : 13
  const rows = Math.ceil(items.length / cols)
  const bankH = look.wordBank && !isKey ? 70 : 0
  const rowHeight = Math.min(64, Math.max(34, (y - MARGIN - bankH - 10) / Math.max(rows, 1)))
  const numW = 22

  y -= mixSize
  const bottom = drawColumns(page, items, {
    x: MARGIN,
    y,
    width,
    cols,
    rowHeight,
    draw: (item, x, yy, colW, i) => {
      page.drawText(`${i + 1}.`, { x, y: yy, size: mixSize - 2, font: fonts.regular, color: INK })
      const mixed = [...cased(item.scrambled, look.lowercase)].join(' ')
      page.drawText(mixed, { x: x + numW, y: yy, size: mixSize, font: fonts.mono, color: INK })
      const answerY = yy - mixSize - 8
      if (isKey) {
        page.drawText(cased(item.display, look.lowercase), { x: x + numW, y: answerY, size: blankSize, font: fonts.bold, color: INK })
      } else if (look.hint === 'none') {
        page.drawLine({ start: { x: x + numW, y: answerY - 2 }, end: { x: x + colW - 16, y: answerY - 2 }, thickness: 1.4, color: INK })
      } else {
        drawBlanks(page, fonts, item, look, x + numW, answerY, colW - numW, blankSize, false)
      }
    },
  })

  if (look.wordBank && !isKey && sheet.bank.length) {
    const boxTop = bottom - 4
    const size = cols === 3 ? 9 : 11
    const words = sheet.bank.map((d) => cased(d, look.lowercase))
    // Flow the bank words left to right, wrapping inside the box.
    const lines = []
    let line = []
    let lineW = 0
    for (const w of words) {
      const wW = fonts.regular.widthOfTextAtSize(w, size) + 18
      if (lineW + wW > width - 20 && line.length) {
        lines.push(line)
        line = []
        lineW = 0
      }
      line.push(w)
      lineW += wW
    }
    if (line.length) lines.push(line)
    const boxH = 22 + lines.length * (size + 5)
    page.drawRectangle({ x: MARGIN, y: boxTop - boxH, width, height: boxH, borderWidth: 1.5, borderColor: INK })
    page.drawText('Word bank', { x: MARGIN + 10, y: boxTop - 15, size: size + 1, font: fonts.bold, color: INK })
    lines.forEach((ws, li) => {
      let x = MARGIN + 10
      for (const w of ws) {
        page.drawText(w, { x, y: boxTop - 30 - li * (size + 5), size, font: fonts.regular, color: INK })
        x += fonts.regular.widthOfTextAtSize(w, size) + 18
      }
    })
  }
}

// ---- The document ---------------------------------------------------------------------------

/** @returns {Promise<{ bytes: Uint8Array, pages: number, puzzles: object[] }>} */
export async function makeTeacherPdf(options) {
  const doc = await PDFDocument.create()
  doc.setTitle(options.look.title || (options.tool === 'search' ? 'Word Search' : 'Word Scramble'))
  doc.setCreator('WordUnscramblr Teacher Pack')
  doc.setProducer('WordUnscramblr')
  const fonts = {
    regular: await doc.embedFont(StandardFonts.Helvetica),
    bold: await doc.embedFont(StandardFonts.HelveticaBold),
    mono: await doc.embedFont(StandardFonts.CourierBold),
  }
  const puzzles = makeVersions(options)
  puzzles.forEach((p, i) => {
    const label = options.versions > 1 ? ` (version ${i + 1})` : ''
    for (const isKey of [false, true]) {
      if (options.tool === 'search') drawSearchPage(doc, fonts, p, options.look, options.paper, label, isKey)
      else drawScramblePage(doc, fonts, p, options.look, options.paper, label, isKey)
    }
  })
  const bytes = await doc.save()
  return { bytes, pages: doc.getPageCount(), puzzles }
}
