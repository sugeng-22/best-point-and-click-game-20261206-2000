// A small deterministic random source (mulberry32), so a seed fixes every twinkle,
// wave and gull bob, and the same seed always paints the same frame.

export function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick a stable value in [min, max) from a seeded stream, once per call. */
export function range(random, min, max) {
  return min + random() * (max - min);
}
