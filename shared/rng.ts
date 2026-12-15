/**
 * Seeded RNG (mulberry32). The state is a single uint32 carried in GameState, so
 * every shuffle is reproducible from the match seed and the action history.
 */

export interface RngStep {
  /** Uniform value in [0, 1). */
  value: number;
  /** Next RNG state. */
  state: number;
}

export function nextRandom(state: number): RngStep {
  const next = (state + 0x6d2b79f5) >>> 0;
  let t = next;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return { value, state: next };
}

/** Fisher-Yates using the sequential RNG stream. Never mutates the input. */
export function shuffleWithRng<T>(items: readonly T[], rngState: number): { items: T[]; rngState: number } {
  const out = items.slice();
  let state = rngState >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    const step = nextRandom(state);
    state = step.state;
    const j = Math.floor(step.value * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return { items: out, rngState: state };
}
