import { isClassId } from './classes';
import type { ReplayActionEntry } from './competitive';
import { applyAction, timeoutMatch } from './engine';
import { isGameMode } from './modes';
import type { GameAction, GameState } from './types';

/**
 * Exact replay support: fold the live-match action trail over the match's
 * initial engine state. The trail is the append-only server log, so a replay
 * runs the same pure engine calls, in the same order, that the room ran.
 *
 * Everything here is total: a corrupt entry or initial state is skipped, never
 * thrown, so a bad stored row can only make a replay shorter, not break it.
 */

/** Trail kind for engine commits: the payload is a GameAction or GameAction[]. */
export const REPLAY_ACTION_KIND = 'action';
/** Trail kind for a chess-clock timeout: the payload is { loser: PlayerIndex }. */
export const REPLAY_TIMEOUT_KIND = 'timeout';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isPair(value: unknown): value is [unknown, unknown] {
  return Array.isArray(value) && value.length === 2;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isCardList(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.every(card => isRecord(card) && typeof card.uid === 'string' && typeof card.cardId === 'string')
  );
}

function isPlayerState(value: unknown): boolean {
  if (!isRecord(value)) return false;
  if (typeof value.name !== 'string') return false;
  if (!isFiniteNumber(value.hp) || !isFiniteNumber(value.maxHp)) return false;
  if (!isFiniteNumber(value.energy) || !isFiniteNumber(value.maxEnergy)) return false;
  if (!isCardList(value.hand) || !isCardList(value.draw) || !isCardList(value.discard) || !isCardList(value.queued)) {
    return false;
  }
  if (!Array.isArray(value.wards) || !Array.isArray(value.asides) || !Array.isArray(value.listeners)) return false;
  if (value.classId !== null && !isClassId(value.classId)) return false;
  return true;
}

/** Guard for a stored or received engine state: a value that fails this is never trusted. */
export function isGameState(value: unknown): value is GameState {
  if (!isRecord(value)) return false;
  if (!isFiniteNumber(value.seed) || !isFiniteNumber(value.rngState) || !isFiniteNumber(value.nextUid)) return false;
  if (!isGameMode(value.mode)) return false;
  if (value.firstSeat !== 0 && value.firstSeat !== 1) return false;
  if (value.active !== 0 && value.active !== 1) return false;
  if (!isFiniteNumber(value.turn)) return false;
  if (typeof value.planning !== 'boolean') return false;
  if (!isPair(value.ready) || typeof value.ready[0] !== 'boolean' || typeof value.ready[1] !== 'boolean') return false;
  if (value.status !== 'playing' && value.status !== 'over') return false;
  if (value.winner !== null && value.winner !== 0 && value.winner !== 1) return false;
  if (value.reason !== null && !['hp', 'surrender', 'forfeit', 'timeout'].includes(value.reason as string)) return false;
  if (!isPair(value.players) || !isPlayerState(value.players[0]) || !isPlayerState(value.players[1])) return false;
  if (!Array.isArray(value.log)) return false;
  if (!isRecord(value.procCounts) || !isFiniteNumber(value.listenerTriggers)) return false;
  return true;
}

/**
 * The same state with seat display names neutralized. Replay logs are
 * anonymous: the viewer resolves seat names from ownership, never from here.
 */
export function anonymizeReplayState(state: GameState): GameState {
  const names: [string, string] = ['Player 1', 'Player 2'];
  if (state.players[0].name === names[0] && state.players[1].name === names[1]) return state;
  return {
    ...state,
    players: [
      { ...state.players[0], name: names[0] },
      { ...state.players[1], name: names[1] },
    ],
  };
}

/** Parse a stored initial state; corrupt JSON or a foreign shape becomes null. */
export function parseReplayInitial(raw: string | null): GameState | null {
  if (raw === null) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isGameState(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** Guard for one action-log entry; the payload stays unknown on purpose. */
export function isReplayActionEntry(value: unknown): value is ReplayActionEntry {
  if (!isRecord(value)) return false;
  if (!isFiniteNumber(value.seq) || !isFiniteNumber(value.atMs)) return false;
  if (value.seat !== null && value.seat !== 0 && value.seat !== 1) return false;
  if (typeof value.kind !== 'string') return false;
  return 'payload' in value;
}

/** Guard for a recorded engine action. */
export function isGameAction(value: unknown): value is GameAction {
  if (!isRecord(value)) return false;
  if (value.side !== 0 && value.side !== 1) return false;
  switch (value.type) {
    case 'placeCard':
    case 'unplaceCard':
      return typeof value.cardUid === 'string';
    case 'moveQueued':
      return typeof value.cardUid === 'string' && isFiniteNumber(value.toIndex) && Number.isInteger(value.toIndex);
    case 'mulliganHand':
      return Array.isArray(value.cardUids) && value.cardUids.every(uid => typeof uid === 'string');
    case 'endTurn':
    case 'surrender':
    case 'forfeit':
      return true;
    default:
      return false;
  }
}

function applyTimeout(state: GameState, payload: unknown): GameState {
  if (!isRecord(payload)) return state;
  const loser = payload.loser;
  if (loser !== 0 && loser !== 1) return state;
  return timeoutMatch(state, loser)?.state ?? state;
}

function applyRecordedActions(state: GameState, payload: unknown): GameState {
  const list = Array.isArray(payload) ? payload : [payload];
  let next = state;
  for (const raw of list) {
    if (!isGameAction(raw)) continue;
    try {
      const result = applyAction(next, raw);
      if (result.ok) next = result.state;
    } catch {
      // A malformed action can never break the viewer; keep the last good state.
    }
  }
  return next;
}

/**
 * Apply one recorded entry. Unknown kinds (draft picks, pauses, ...) and
 * invalid payloads return the state unchanged.
 */
export function applyReplayEntry(state: GameState, entry: ReplayActionEntry): GameState {
  try {
    if (entry.kind === REPLAY_ACTION_KIND) return applyRecordedActions(state, entry.payload);
    if (entry.kind === REPLAY_TIMEOUT_KIND) return applyTimeout(state, entry.payload);
  } catch {
    // Defensive: the runner's contract is to never throw.
  }
  return state;
}

/** Fold the whole action log from the initial state. */
export function runReplay(initial: GameState, entries: readonly ReplayActionEntry[]): GameState {
  let state = initial;
  for (const entry of entries) state = applyReplayEntry(state, entry);
  return state;
}

/**
 * True when the action log replays exactly to the expected state. Used once at
 * match end to refuse storing a log that would show a wrong board.
 */
export function replayMatches(initial: GameState, entries: readonly ReplayActionEntry[], expected: GameState): boolean {
  try {
    return JSON.stringify(runReplay(initial, entries)) === JSON.stringify(expected);
  } catch {
    return false;
  }
}
