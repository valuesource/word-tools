// Level settings for both generators. The level changes the puzzle itself, not just a label.

export const MAX_GRID = 20 // the largest word search that still prints clearly on one page
export const MIN_GRID = 6

export const SEARCH_LEVELS = {
  young: {
    label: 'Young children',
    size: 10,
    maxWords: 12,
    directions: ['across', 'down'],
    letterSize: 'large',
    borrow: 0, // share of filler letters taken from the words themselves
  },
  older: {
    label: 'Older students',
    size: 13,
    maxWords: 20,
    directions: ['across', 'down', 'diagonal'],
    letterSize: 'normal',
    borrow: 0.3,
  },
  adults: {
    label: 'Adults',
    size: 16,
    maxWords: 30,
    directions: ['across', 'down', 'diagonal', 'backward'],
    letterSize: 'normal',
    borrow: 0.5,
  },
}

export const SCRAMBLE_LEVELS = {
  young: { label: 'Young children', maxWords: 10, maxLetters: 10, hint: 'first', wordBank: true, mix: 'half' },
  older: { label: 'Older students', maxWords: 20, maxLetters: MAX_GRID, hint: 'blanks', wordBank: false, mix: 'half' },
  adults: { label: 'Adults', maxWords: 30, maxLetters: MAX_GRID, hint: 'none', wordBank: false, mix: 'most' },
}

export const DIRECTION_OPTIONS = [
  { id: 'across', label: 'Across' },
  { id: 'down', label: 'Down' },
  { id: 'diagonal', label: 'Diagonal' },
  { id: 'backward', label: 'Backward' },
]

/** [rowStep, colStep] pairs for the chosen directions. "Backward" adds the reverse of each one. */
export function vectorsFor(directions) {
  const set = new Set(directions)
  const forward = []
  if (set.has('across')) forward.push([0, 1])
  if (set.has('down')) forward.push([1, 0])
  if (set.has('diagonal')) forward.push([1, 1], [-1, 1])
  if (!forward.length) forward.push([0, 1])
  return set.has('backward') ? [...forward, ...forward.map(([r, c]) => [-r, -c])] : forward
}

export const ALL_VECTORS = [
  [0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1],
]

const NAMES = {
  '0,1': 'across',
  '0,-1': 'backward (right to left)',
  '1,0': 'down',
  '-1,0': 'up',
  '1,1': 'diagonally down and right',
  '-1,1': 'diagonally up and right',
  '1,-1': 'diagonally down and left',
  '-1,-1': 'diagonally up and left',
}

export function directionName(dr, dc) {
  return NAMES[`${dr},${dc}`]
}

/** "across and down", "across, down and diagonally", ... for the instructions line. */
export function describeDirections(directions) {
  const set = new Set(directions)
  const parts = []
  if (set.has('across')) parts.push('across')
  if (set.has('down')) parts.push('down')
  if (set.has('diagonal')) parts.push('diagonally')
  if (!parts.length) parts.push('across')
  const text = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0]
  return set.has('backward') ? `${text}, forward or backward` : text
}

// ---- Missing letters, ABC order, spelling practice, vocabulary matching -----------------------

export const MISSING_LEVELS = {
  young: { label: 'Young children', maxWords: 12, maxLetters: 10, share: 'few', which: 'vowels', keepFirst: true, wordBank: true },
  older: { label: 'Older students', maxWords: 20, maxLetters: MAX_GRID, share: 'some', which: 'any', keepFirst: true, wordBank: false },
  adults: { label: 'Adults', maxWords: 30, maxLetters: MAX_GRID, share: 'many', which: 'any', keepFirst: false, wordBank: false },
}

/** Share of each word's letters to hide. At least one letter is always hidden and one shown. */
export const MISSING_SHARES = { few: 0.25, some: 0.35, many: 0.55 }

export const ABC_LEVELS = {
  young: { label: 'Young children', maxWords: 10, format: 'write' },
  older: { label: 'Older students', maxWords: 20, format: 'write' },
  adults: { label: 'Adults', maxWords: 30, format: 'number' },
}

export const PRACTICE_LEVELS = {
  young: { label: 'Young children', maxWords: 10, lineSize: 'large', lines: 2, lowercase: true },
  older: { label: 'Older students', maxWords: 20, lineSize: 'normal', lines: 2, lowercase: true },
  adults: { label: 'Adults', maxWords: 30, lineSize: 'small', lines: 1, lowercase: false },
}

export const MATCHING_LEVELS = {
  young: { label: 'Young children', maxWords: 8, format: 'lines' },
  older: { label: 'Older students', maxWords: 12, format: 'letters' },
  adults: { label: 'Adults', maxWords: 15, format: 'letters' },
}

/** Longest meaning that still fits on a matching sheet. */
export const MAX_MEANING = 160
