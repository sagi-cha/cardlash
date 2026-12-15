import type { GameSnapshot, PlayerView } from '../shared/types';
import type { CardId } from '../shared/types';

/**
 * Static demo snapshot for visual QA (`?demo=1`). Bypasses the socket
 * entirely: renders the real Match screen with 6 active asides
 * (3 per side) so mat mapping / stacking / peek can be inspected without
 * playing scripted matches. Not shipped gameplay — App only uses it when
 * the `demo` query param is present.
 */
function view(partial: Partial<PlayerView>): PlayerView {
  return {
    name: '?',
    hp: 50,
    maxHp: 50,
    energy: 3,
    maxEnergy: 3,
    strength: 0,
    vuln: 0,
    weak: 0,
    poison: { amount: 0, rounds: 0 },
    hand: [],
    handCount: 0,
    queued: [],
    queuedCount: 0,
    queuedAsides: [],
    asides: [],
    drawCount: 20,
    discardCount: 4,
    wards: [],
    ...partial,
  };
}

const inst = (uid: string, cardId: CardId) => ({ uid, cardId });

export function buildDemoSnapshot(): GameSnapshot {
  const now = Date.now();
  // Viewer is seat 0 (TRZYNU). Seat 1 (KAEL) is the opponent.
  // Foe side (top-left, asides affecting the viewer): viewer's venom +
  // doomstrike curse sitting beside the victim (KAEL's asides list).
  // Self side (bottom-right, asides affecting KAEL... no: beside viewer):
  // viewer's regrowth + thornbond + warbanner. Plus KAEL's regrowth beside
  // KAEL also lands on the foe side. Total 6 active asides (3 + 3).
  const self = view({
    name: 'TRZYNU',
    hp: 46,
    energy: 3,
    strength: 1,
    hand: [
      inst('d1', 'strike'),
      inst('d2', 'defend'),
      inst('d3', 'venomstrike'),
      inst('d4', 'sunder'),
      inst('d5', 'hearthfire'),
    ],
    handCount: 5,
    queued: [{ uid: 'd3', cardId: 'venomstrike' }],
    queuedCount: 1,
    asides: [
      { uid: 'a-reg', cardId: 'regrowth', owner: 0, kind: 'healSelf', amount: 2, roundsLeft: 2 },
      { uid: 'a-thorn', cardId: 'thornbond', owner: 0, kind: 'thornsSelf', amount: 1, roundsLeft: 3 },
      { uid: 'a-ban', cardId: 'warbanner', owner: 0, kind: 'strengthSelf', amount: 1, roundsLeft: 1 },
    ],
    wards: [{ uid: 'd2', cardId: 'defend', hp: 5, maxHp: 5 }],
    drawCount: 15,
    discardCount: 9,
  });
  const foe = view({
    name: 'KAEL',
    hp: 48,
    energy: 2,
    poison: { amount: 2, rounds: 2 },
    handCount: 5,
    queuedCount: 0,
    asides: [
      { uid: 'a-ven', cardId: 'venom', owner: 0, kind: 'poisonTarget', amount: 2, roundsLeft: 2 },
      { uid: 'a-doom', cardId: 'doomstrike', owner: 0, kind: 'curseTarget', amount: 3, roundsLeft: 2 },
      { uid: 'a-reg2', cardId: 'regrowth', owner: 1, kind: 'healSelf', amount: 2, roundsLeft: 3 },
    ],
    wards: [{ uid: 'f1', cardId: 'defend', hp: 3, maxHp: 5 }],
    drawCount: 20,
    discardCount: 10,
  });
  return {
    seq: 1,
    you: 0,
    turn: 4,
    active: 0,
    status: 'playing',
    winner: null,
    reason: null,
    players: [self, foe],
    deadline: now + 120_000,
    serverNow: now,
    turnTimeMs: 120_000,
    log: [],
  };
}

export function wantsDemo(): boolean {
  try {
    return new URLSearchParams(window.location.search).has('demo');
  } catch {
    return false;
  }
}
