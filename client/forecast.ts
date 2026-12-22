import { previewEndTurnResolution } from '../shared/engine';
import { MAX_TRIGGERS_PER_LISTENER } from '../shared/procs';

import type { GameSnapshot, GameState, PlayerIndex, PlayerView } from '../shared/types';

/**
 * UI-only forecast: simulate my full End Turn with the real rules engine on a
 * clone rebuilt from (public + own) snapshot data. This runs the same
 * resolution the server runs on End Turn (queue resolution, own status tick
 * and the opponent's turn-start aside ticks), so the preview cannot drift
 * from reality. It never feeds back into game state.
 *
 * Draw effects are stubbed (empty piles in the clone), as they cannot change
 * HP or statuses.
 */

interface ForecastStatus {
  strength: number;
  vuln: number;
  weak: number;
}

export interface Forecast {
  /** HP the foe will lose by the time my End Turn finishes. */
  hpLoss: number;
  /** Foe HP after my End Turn (my queue + their turn-start aside ticks), clamped 0..maxHp. */
  foeHpAfter: number;
  /** HP I will lose when the queue resolves (self-damage + thorn reflections). */
  selfLoss: number;
  /** My HP after the queue resolves (healing/self-damage included). */
  selfHpAfter: number;
  absorbed: number;
  lethal: boolean;
  selfLethal: boolean;
  winner: PlayerIndex | null;
  /** My status effect counters after my End Turn (Vulnerable/Weak tick down once). */
  selfStatus: ForecastStatus;
  /** Foe status counters after my End Turn (includes foe turn-start buffs). */
  foeStatus: ForecastStatus;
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
    strengthRound: view.strengthRound,
    vulnRound: view.vulnRound,
    weakRound: view.weakRound,
    nextAttackBonus: view.nextAttackBonus,
    nextAttackVuln: 0,
    bloodPact: view.bloodPact,
    bulwark: view.bulwark,
    ironSkin: view.ironSkin,
    dealtDamageThisTurn: false,
    dealtDamageLastTurn: view.dealtDamageLastTurn,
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
    classId: view.classId,
    handSize: view.handSize,
    overspendCardUid: view.overspendCardUid,
    overspendHpLost: 0,
    discountCardUid: view.discountCardUid,
    bleed: view.bleed,
    listeners: view.listeners.map(l => ({ uid: l.uid, cardId: l.cardId })),
    powerCards: [],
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
    mode: snapshot.mode,
    ruleset: snapshot.ruleset,
    firstSeat: snapshot.firstSeat,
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
    // Seed the ledger so listeners already exhausted this turn do not preview as firing.
    procCounts: Object.fromEntries(
      [snapshot.players[0], snapshot.players[1]].flatMap(p =>
        p.listeners.map(l => [`l:${l.uid}`, MAX_TRIGGERS_PER_LISTENER - l.remainingTriggers] as const),
      ),
    ),
    listenerTriggers: snapshot.listenerTriggers,
  };
}

function statusOf(p: GameState['players'][number]): ForecastStatus {
  return { strength: p.strength, vuln: p.vuln, weak: p.weak };
}

function emptyForecast(snapshot: GameSnapshot): Forecast {
  const me = snapshot.you;
  const foe: PlayerIndex = me === 0 ? 1 : 0;
  const mine = snapshot.players[me];
  const theirs = snapshot.players[foe];
  return {
    hpLoss: 0,
    foeHpAfter: theirs.hp,
    selfLoss: 0,
    selfHpAfter: mine.hp,
    absorbed: 0,
    lethal: false,
    selfLethal: false,
    winner: null,
    selfStatus: { strength: mine.strength, vuln: mine.vuln, weak: mine.weak },
    foeStatus: { strength: theirs.strength, vuln: theirs.vuln, weak: theirs.weak },
  };
}

function runForecast(snapshot: GameSnapshot, draft: GameState): Forecast {
  const me = snapshot.you;
  const foe: PlayerIndex = me === 0 ? 1 : 0;
  const mine = snapshot.players[me];
  const theirs = snapshot.players[foe];
  const { state, events } = previewEndTurnResolution(draft, me);
  const foePlayer = state.players[foe];
  const selfPlayer = state.players[me];
  const absorbed = events.reduce((sum, ev) => sum + (ev.type === 'wardHit' ? ev.absorbed : 0), 0);
  return {
    hpLoss: Math.max(0, theirs.hp - foePlayer.hp),
    foeHpAfter: foePlayer.hp,
    selfLoss: Math.max(0, mine.hp - selfPlayer.hp),
    selfHpAfter: selfPlayer.hp,
    absorbed,
    lethal: foePlayer.hp <= 0,
    selfLethal: selfPlayer.hp <= 0,
    winner: state.winner,
    selfStatus: statusOf(selfPlayer),
    foeStatus: statusOf(foePlayer),
  };
}

/** Forecast my End Turn (from my snapshot). */
export function forecastQueue(snapshot: GameSnapshot): Forecast {
  const me = snapshot.you;
  if (snapshot.status !== 'playing' || snapshot.planning || snapshot.players[me].queued.length === 0) {
    return emptyForecast(snapshot);
  }
  return runForecast(snapshot, forecastStateFromSnapshot(snapshot, me));
}

/** Forecast my End Turn as if the hand card `cardUid` were queued last. */
export function forecastWithCard(snapshot: GameSnapshot, cardUid: string): Forecast | null {
  const me = snapshot.you;
  const card = snapshot.players[me].hand.find(c => c.uid === cardUid);
  if (!card || snapshot.status !== 'playing' || snapshot.planning) return null;
  const draft = forecastStateFromSnapshot(snapshot, me);
  draft.players[me].queued.push({ ...card });
  return runForecast(snapshot, draft);
}
