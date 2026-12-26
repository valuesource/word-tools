// Turns what a visitor typed into a clean word list.
// - One word per line, or separated by commas or semicolons.
// - Accents are dropped (CAFÉ -> CAFE); numbers and punctuation are left out.
// - Spaces inside a phrase are kept for display ("POLAR BEAR") but not in the puzzle ("POLARBEAR").
// Nothing is dropped quietly: every entry that can't be used comes back in `problems` with a reason.

/**
 * @returns {{ words: { display: string, letters: string }[], problems: { word: string, reason: string }[] }}
 */
export function parseWordList(text) {
  const words = []
  const problems = []
  const seen = new Set()

  for (const raw of String(text || '').split(/[\n,;]+/)) {
    const original = raw.trim()
    if (!original) continue

    const display = original
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toUpperCase()
      .replace(/[^A-Z\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
    const letters = display.replace(/ /g, '')

    if (!letters) {
      problems.push({ word: original, reason: 'has no letters' })
    } else if (letters.length < 2) {
      problems.push({ word: display, reason: 'is only one letter' })
    } else if (seen.has(letters)) {
      problems.push({ word: display, reason: 'is on the list twice' })
    } else {
      seen.add(letters)
      words.push({ display, letters })
    }
  }

  return { words, problems }
}
