import { randomInt } from 'node:crypto';

import type { ClockSeconds } from '../shared/competitive';
import type { ClassId, GameMode } from '../shared/types';

/** Index picker for matchmaking choices (opponent, mode); injectable in tests. */
export type RandomIndex = (maxExclusive: number) => number;

/** Crypto-backed default: randomInt is uniform, so no modulo or float bias. */
export const secureRandomIndex: RandomIndex = maxExclusive => randomInt(maxExclusive);

/** The four unranked modes that share one multi-queue. */
export const MULTI_QUEUE_MODES: readonly GameMode[] = ['quicks', 'duels', 'drafts', 'timed'];
/** Ranked always queues alone and never combines with the multi-queue. */
const RANKED_MODE: GameMode = 'ranked';
/** Clock choices for Timed mode. */
const TIMED_CLOCKS: readonly ClockSeconds[] = [300, 900, 1440];
/** Clock for Timed mode when neither player picked one. */
const DEFAULT_TIMED_CLOCK: ClockSeconds = 900;
/** Ranked is fixed at 30 minutes per player. */
export const RANKED_CLOCK_SECONDS: ClockSeconds = 1800;

/** Ranked rating band: +-100 at first, +100 every 30s, capped at +-600 unless widened. */
const RATING_BAND_START = 100;
const RATING_BAND_STEP = 100;
const RATING_BAND_INTERVAL_MS = 30_000;
const RATING_BAND_CAP = 600;
/** The widen action unlocks after this long without a match. */
export const WIDEN_AFTER_MS = 180_000;
/** Same text the HTTP API returns when a queued account tries to change class, deck or settings. */
export const QUEUE_LOCK_MESSAGE = 'Leave the matchmaking queue before changing your class, deck or account settings.';

export interface QueueEntry<TConn = unknown> {
  conn: TConn;
  userId: string;
  name: string;
  classId: ClassId | null;
  /** Modes this entry waits for: several unranked modes, or ranked alone. */
  modes: GameMode[];
  /** Ignore the ranked rating cap. */
  widen: boolean;
  /** Clock chosen for Timed mode, null otherwise. */
  clock: ClockSeconds | null;
  /** Elo used for ranked band matching. */
  rating: number | null;
  joinedAt: number;
}

export interface QueuedMatch<TConn> {
  mode: GameMode;
  /** Match clock for the mode, null for turn-timer modes. */
  clock: ClockSeconds | null;
  a: QueueEntry<TConn>;
  b: QueueEntry<TConn>;
}

const ALL_QUEUE_MODES: readonly GameMode[] = [...MULTI_QUEUE_MODES, RANKED_MODE];

export function isQueueMode(value: unknown): value is GameMode {
  return typeof value === 'string' && (ALL_QUEUE_MODES as readonly string[]).includes(value);
}

/** Strict queueJoin modes: 1-4 distinct unranked modes, or ranked alone. */
export function parseQueueModes(value: unknown): GameMode[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > ALL_QUEUE_MODES.length) return null;
  const modes: GameMode[] = [];
  for (const item of value) {
    if (!isQueueMode(item) || modes.includes(item)) return null;
    modes.push(item);
  }
  if (modes.includes(RANKED_MODE) && modes.length > 1) return null;
  return modes;
}

export function isTimedClock(value: unknown): value is ClockSeconds {
  return TIMED_CLOCKS.some(clock => clock === value);
}

function sharedModes(a: readonly GameMode[], b: readonly GameMode[]): GameMode[] {
  return a.filter(mode => b.includes(mode));
}

function sameModes(a: readonly GameMode[], b: readonly GameMode[]): boolean {
  return a.length === b.length && a.every(mode => b.includes(mode));
}

/** Rating band a ranked entry searches with right now (Infinity once widened). */
export function ratingBand(entry: QueueEntry, now: number): number {
  if (entry.widen) return Number.POSITIVE_INFINITY;
  const waited = Math.max(0, now - entry.joinedAt);
  const steps = Math.floor(waited / RATING_BAND_INTERVAL_MS);
  return Math.min(RATING_BAND_CAP, RATING_BAND_START + steps * RATING_BAND_STEP);
}

export function canWiden(entry: QueueEntry, now: number): boolean {
  return entry.modes.includes(RANKED_MODE) && !entry.widen && now - entry.joinedAt >= WIDEN_AFTER_MS;
}

/**
 * One entry per account. Unranked modes pair on any shared mode (FIFO for the
 * oldest entry); ranked pairs only within the wider of the two rating bands.
 */
export class MatchQueue<TConn> {
  private readonly entries: QueueEntry<TConn>[] = [];

  get size(): number {
    return this.entries.length;
  }

  all(): readonly QueueEntry<TConn>[] {
    return this.entries;
  }

  entryForConn(conn: TConn): QueueEntry<TConn> | undefined {
    return this.entries.find(entry => entry.conn === conn);
  }

  isUserQueued(userId: string): boolean {
    return this.entries.some(entry => entry.userId === userId);
  }

  /**
   * Add an entry, replacing any entry for the same account. A repeat join from
   * the same connection with the same modes updates in place and keeps its
   * place (and elapsed time) in the queue. Returns the entry it replaced.
   */
  join(entry: QueueEntry<TConn>): QueueEntry<TConn> | null {
    const index = this.entries.findIndex(existing => existing.userId === entry.userId);
    if (index < 0) {
      this.entries.push(entry);
      return null;
    }
    const existing = this.entries[index]!;
    if (existing.conn === entry.conn && sameModes(existing.modes, entry.modes)) {
      // A widen (or other) refresh keeps the queue place, the chosen modes and the clock.
      Object.assign(existing, entry, { joinedAt: existing.joinedAt, modes: existing.modes, clock: existing.clock });
      return null;
    }
    this.entries.splice(index, 1);
    this.entries.push(entry);
    return existing;
  }

  leaveByConn(conn: TConn): QueueEntry<TConn> | null {
    const index = this.entries.findIndex(entry => entry.conn === conn);
    return index < 0 ? null : this.entries.splice(index, 1)[0] ?? null;
  }

  leaveByUser(userId: string): QueueEntry<TConn> | null {
    const index = this.entries.findIndex(entry => entry.userId === userId);
    return index < 0 ? null : this.entries.splice(index, 1)[0] ?? null;
  }

  /** Drop entries rejected by `keep` (closed sockets) and return them. */
  prune(keep: (entry: QueueEntry<TConn>) => boolean): QueueEntry<TConn>[] {
    const dropped: QueueEntry<TConn>[] = [];
    for (let i = this.entries.length - 1; i >= 0; i--) {
      const entry = this.entries[i]!;
      if (keep(entry)) continue;
      dropped.push(entry);
      this.entries.splice(i, 1);
    }
    return dropped;
  }

  clear(): void {
    this.entries.length = 0;
  }

  counts(): Record<GameMode, number> {
    const counts: Record<GameMode, number> = { quicks: 0, duels: 0, drafts: 0, timed: 0, ranked: 0 };
    for (const entry of this.entries) {
      for (const mode of entry.modes) counts[mode] += 1;
    }
    return counts;
  }

  /** Remove and return the next compatible pair, oldest entry first. */
  tryMatch(now: number, random: RandomIndex = secureRandomIndex): QueuedMatch<TConn> | null {
    for (let i = 0; i < this.entries.length; i++) {
      const a = this.entries[i]!;
      const candidates: Array<{ entry: QueueEntry<TConn>; modes: GameMode[] }> = [];
      for (let j = i + 1; j < this.entries.length; j++) {
        const b = this.entries[j]!;
        // Timed pairs must agree on the clock, so neither player gets the other's time.
        const modes = sharedModes(a.modes, b.modes).filter(mode => mode !== 'timed' || timedClock(a) === timedClock(b));
        if (modes.length === 0) continue;
        if (modes.includes(RANKED_MODE)) {
          const band = Math.max(ratingBand(a, now), ratingBand(b, now));
          if (Math.abs((a.rating ?? 1000) - (b.rating ?? 1000)) > band) continue;
        }
        candidates.push({ entry: b, modes });
      }
      if (candidates.length === 0) continue;
      const picked = candidates[random(candidates.length)]!;
      const mode = picked.modes[random(picked.modes.length)]!;
      this.entries.splice(this.entries.indexOf(picked.entry), 1);
      this.entries.splice(i, 1);
      return { mode, clock: clockForMode(mode, a), a, b: picked.entry };
    }
    return null;
  }
}

function timedClock(entry: QueueEntry): ClockSeconds {
  return entry.clock ?? DEFAULT_TIMED_CLOCK;
}

function clockForMode(mode: GameMode, a: QueueEntry): ClockSeconds | null {
  if (mode === RANKED_MODE) return RANKED_CLOCK_SECONDS;
  if (mode === 'timed') return timedClock(a);
  return null;
}
