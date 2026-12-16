import { previewQueueResolution } from '../shared/engine';

import type { GameSnapshot, GameState, PlayerIndex, PlayerView } from '../shared/types';

/**
 * UI-only forecast: resolve my queued cards with the real rules engine on a
 * clone rebuilt from (public + own) snapshot data. This runs the exact same
 * resolution the server runs on End Turn, so the preview cannot drift from
 * reality. It never feeds back into game state: HP deltas, ward absorption,
 * self-damage (Bloodletting, Thornbond reflections) and healing are all read
 * from the simulated post-resolution players.
 *
 * Draw effects are stubbed (empty piles in the clone), as they cannot change
 * HP. Aside *ticks* at the next turn start are not previewed: only the
 * queued resolution itself.
 */

export interface Forecast {
  /** HP the foe will lose when the queue resolves (0..foeHp). */
  hpLoss: number;
  /** HP the foe will lose after the queue (healing included), clamped 0..maxHp. */
  foeHpAfter: number;
  /** HP I will lose when the queue resolves (self-damage + thorn reflections). */
  selfLoss: number;
  /** HP I will have after the queue (healing/self-damage included). */
  selfHpAfter: number;
  absorbed: number;
  lethal: boolean;
  selfLethal: boolean;
  winner: PlayerIndex | null;
}

function clonePlayer(view: PlayerView, own: boolean): GameState['players'][number] {
  return {
    name: view.name,
    hp: view.hp,
    maxHp: view.maxHp,
    energy: view.energy,
    maxEnergy: view.maxEnergy,
    bonusEnergy: 0,
    strength: view.strength,
    vuln: view.vuln,
    weak: view.weak,
    lastAside: own && view.lastAside ? { ...view.lastAside } : null,
    hand: own ? view.hand.map(c => ({ ...c })) : [],
    queued: own ? view.queued.map(c => ({ ...c })) : [],
    asides: view.asides.map(a => ({ ...a })),
    // Empty piles: draws cannot change HP, and this keeps the clone free of
    // any private draw-order information.
    draw: [],
    discard: [],
    wards: view.wards.map(w => ({ ...w })),
    turnPlays: [],
    mulligansLeft: view.mulligansLeft,
  };
}

/** Rebuild an engine state from a snapshot, from seat `me`'s perspective. */
export function forecastStateFromSnapshot(snapshot: GameSnapshot, me: PlayerIndex): GameState {
  const bySeat: [PlayerView, PlayerView] = [snapshot.players[0], snapshot.players[1]];
  const players: [GameState['players'][number], GameState['players'][number]] = [
    clonePlayer(bySeat[0], 0 === me),
    clonePlayer(bySeat[1], 1 === me),
  ];
  return {
    seed: 0,
    rngState: 0,
    nextUid: 1_000_000,
    turn: snapshot.turn,
    active: snapshot.active,
    planning: snapshot.planning,
    ready: [snapshot.ready[0], snapshot.ready[1]],
    status: snapshot.status,
    winner: snapshot.winner,
    reason: snapshot.reason,
    players,
    log: [],
  };
}

/** Forecast resolving my queued cards (from my snapshot). */
export function forecastQueue(snapshot: GameSnapshot): Forecast {
  const me = snapshot.you;
  const foe: PlayerIndex = me === 0 ? 1 : 0;
  const mine = snapshot.players[me];
  const theirs = snapshot.players[foe];
  const zero: Forecast = {
    hpLoss: 0,
    foeHpAfter: theirs.hp,
    selfLoss: 0,
    selfHpAfter: mine.hp,
    absorbed: 0,
    lethal: false,
    selfLethal: false,
    winner: null,
  };
  if (snapshot.status !== 'playing' || mine.queued.length === 0) return zero;

  const draft = forecastStateFromSnapshot(snapshot, me);
  const { state, events } = previewQueueResolution(draft, me);
  const foeAfter = state.players[foe].hp;
  const selfAfter = state.players[me].hp;
  const absorbed = events.reduce((sum, ev) => sum + (ev.type === 'wardHit' ? ev.absorbed : 0), 0);
  return {
    hpLoss: Math.max(0, theirs.hp - foeAfter),
    foeHpAfter: foeAfter,
    selfLoss: Math.max(0, mine.hp - selfAfter),
    selfHpAfter: selfAfter,
    absorbed,
    lethal: foeAfter <= 0,
    selfLethal: selfAfter <= 0,
    winner: state.winner,
  };
}
