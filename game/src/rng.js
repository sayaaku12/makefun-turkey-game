// Seeded random numbers for GOBBLE DASH.
// Mulberry32: tiny, fast, and fully deterministic, so the same seed
// always grows the same farmyard — screenshots and self-tests replay.
export function createRandom(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  function next() {
    state = (state + 0x6d2b79f5) | 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }
  function range(low, high) {
    return low + (high - low) * next();
  }
  function pick(list) {
    return list[Math.floor(next() * list.length) % list.length];
  }
  function chance(p) {
    return next() < p;
  }
  return { next, range, pick, chance };
}
