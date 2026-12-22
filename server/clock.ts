import type { ClockSeconds, ClockStateMessage } from '../shared/competitive';
import type { GameEvent, GameState, LogEntry, PlayerIndex } from '../shared/types';

/** How often a running clock is pushed to both seats. */
export const CLOCK_BROADCAST_MS = 5_000;

/**
 * Chess clock for a clocked match. Plain data so it can be persisted with the
 * rest of the room; the timeout and broadcast handles live on the room.
 */
export interface MatchClock {
  /** Time left per seat in ms, charged as far as `runningSince`. */
  remainingMs: [number, number];
  /** Seat whose clock is running, or null while stopped. */
  running: PlayerIndex | null;
  /** Epoch ms when the running seat's clock started. */
  runningSince: number | null;
}

export function createMatchClock(seconds: ClockSeconds): MatchClock {
  const ms = seconds * 1000;
  return { remainingMs: [ms, ms], running: null, runningSince: null };
}

/** Time left for a seat now: its banked time minus the running share. */
export function clockRemainingMs(clock: MatchClock, seat: PlayerIndex, now: number): number {
  const banked = clock.remainingMs[seat];
  const elapsed = clock.running === seat && clock.runningSince !== null ? now - clock.runningSince : 0;
  return Math.max(0, banked - elapsed);
}

/** Charge elapsed time to the running seat and stop the clock. */
export function stopMatchClock(clock: MatchClock, now: number): void {
  const seat = clock.running;
  if (seat !== null) clock.remainingMs[seat] = clockRemainingMs(clock, seat, now);
  clock.running = null;
  clock.runningSince = null;
}

/** Charge the running seat and start the next seat's clock (no-op when it is already running). */
export function startMatchClock(clock: MatchClock, seat: PlayerIndex, now: number): void {
  if (clock.running === seat) return;
  stopMatchClock(clock, now);
  clock.running = seat;
  clock.runningSince = now;
}

/** Seat whose clock has run out, or null. */
export function expiredSeat(clock: MatchClock, now: number): PlayerIndex | null {
  const seat = clock.running;
  if (seat === null) return null;
  return clockRemainingMs(clock, seat, now) <= 0 ? seat : null;
}

/** Clock message from one seat's point of view. */
export function clockStateFor(clock: MatchClock, seat: PlayerIndex, now: number): ClockStateMessage {
  const foe: PlayerIndex = seat === 0 ? 1 : 0;
  return {
    type: 'clockState',
    yourMs: clockRemainingMs(clock, seat, now),
    oppMs: clockRemainingMs(clock, foe, now),
    running: clock.running,
  };
}

/**
 * End the match for the seat whose clock ran out: the opponent wins with
 * reason 'timeout'. Returns null when the match is already over.
 */
export function timeoutMatch(state: GameState, loser: PlayerIndex): { state: GameState; events: GameEvent[] } | null {
  if (state.status !== 'playing') return null;
  const winner: PlayerIndex = loser === 0 ? 1 : 0;
  const result: LogEntry = { kind: 'result', winner, reason: 'timeout' };
  return {
    state: { ...state, status: 'over', winner, reason: 'timeout', log: [...state.log, result] },
    events: [{ type: 'matchOver', winner, reason: 'timeout' }],
  };
}
