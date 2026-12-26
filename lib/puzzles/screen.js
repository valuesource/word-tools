// Words that the puzzles' own random letters must never spell, in any direction.
// The visitor's own words are never changed; only filler letters (word search) and
// mixed-up letters (word scramble) are drawn again when they spell one of these.
// Add more here: capitals, letters only.
export const BLOCKED = [
  'ANAL', 'ANUS', 'ARSE', 'ASS', 'BITCH', 'BOLLOCK', 'BONER', 'BOOB', 'CLIT', 'COCK', 'COON', 'CRAP', 'CUM',
  'CUNT', 'DAMN', 'DICK', 'DYKE', 'FAG', 'FUCK', 'FUK', 'GOOK', 'HOMO', 'JIZZ', 'KIKE', 'KKK', 'NAZI', 'NIGGA',
  'NIGGER', 'PENIS', 'PISS', 'PORN', 'PRICK', 'PUBE', 'PUSSY', 'RAPE', 'SEX', 'SHAG', 'SHIT', 'SLUT', 'SPIC',
  'TIT', 'TURD', 'TWAT', 'VAGINA', 'WANK', 'WHORE', 'WTF', 'XXX',
]

/** Every [start, end) range in `text` (capitals) where a blocked word appears. */
export function findBlocked(text) {
  const hits = []
  for (const bad of BLOCKED) {
    let at = text.indexOf(bad)
    while (at !== -1) {
      hits.push([at, at + bad.length])
      at = text.indexOf(bad, at + 1)
    }
  }
  return hits
}

export function containsBlocked(text) {
  return BLOCKED.some((bad) => text.includes(bad))
}
