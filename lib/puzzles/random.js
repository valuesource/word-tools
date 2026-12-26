// Seeded random numbers, so a puzzle can be rebuilt exactly from its seed
// (the server and the browser draw the same first puzzle, and the self-test can repeat a run).

/** mulberry32: small, fast, good enough for shuffling letters. Returns () => [0, 1). */
export function makeRng(seed) {
  let a = seed >>> 0
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A fresh random seed (used by "Create puzzle" and "Shuffle again"). */
export function randomSeed() {
  return Math.floor(Math.random() * 4294967296) >>> 0
}

/** Whole number in [0, n). */
export function randInt(n, rng) {
  return Math.floor(rng() * n)
}

/** A shuffled copy (Fisher–Yates). */
export function shuffle(list, rng) {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = randInt(i + 1, rng)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
