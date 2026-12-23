import type { GameSnapshot, PlayerView } from '../shared/types';
import type { CardId } from '../shared/types';

/**
 * Static demo snapshots for visual QA (`?demo=1`, `?demo=2`, ...).
 * Bypasses the socket entirely: renders the real Match screen in
 * scripted states so every visual edge can be inspected without playing
 * scripted matches. Not shipped gameplay — App only uses these when the
 * `demo` query param is present.
 *
 * Scenarios:
 *  1 (default) — my turn, 6 active asides, wards, forecast hatched bar,
 *                hand with unaffordable + affordable cards, queued venomstrike.
 *  2 — opponent's turn: opp hand backs, locked hand, queued backs on mat.
 *  3 — surrendered / defeat overlay state (status over).
 *  4 — victory overlay state + lethal HP (0 HP foe, big ward overflow).
 */
function view(partial: Partial<PlayerView>): PlayerView {
  return {
    name: '?',
    isBot: false,
    avatarUrl: null,
    wins: 0,
    winsRank: null,
    hp: 80,
    maxHp: 80,
    energy: 4,
    maxEnergy: 4,
    strength: 0,
    vuln: 0,
    weak: 0,
    strengthRound: 0,
    vulnRound: 0,
    weakRound: 0,
    nextAttackBonus: 0,
    nextAttackVuln: 0,
    bloodPact: 0,
    bulwark: 0,
    ironSkin: 0,
    dealtDamageLastTurn: false,
    turnPlays: [],
    poison: { amount: 0, rounds: 0 },
    hand: [],
    handCount: 0,
    queued: [],
    queuedCount: 0,
    queuedAsides: [],
    lastAside: null,
    asides: [],
    drawCount: 20,
    discardCount: 4,
    wards: [],
    mulligansLeft: 2,
    classId: 'warden',
    handSize: 6,
    overspendCardUid: null,
    discountCardUid: null,
    bleed: 0,
    listeners: [],
    powerCards: [],
    ...partial,
  };
}

const inst = (uid: string, cardId: CardId) => ({ uid, cardId });

function snap(partial: Partial<GameSnapshot>, players: [PlayerView, PlayerView]): GameSnapshot {
  const now = Date.now();
  return {
    seq: 1,
    you: 0,
    mode: 'duels',
    firstSeat: 0,
    turn: 4,
    active: 0,
    planning: false,
    ready: [false, false],
    status: 'playing',
    winner: null,
    reason: null,
    deadline: now + 120_000,
    paused: false,
    pausedRemainingMs: null,
    serverNow: now,
    turnTimeMs: 120_000,
    log: [],
    listenerTriggers: 0,
    listenerTriggerCap: 4,
    ...partial,
    players,
  };
}

function scenario1(): GameSnapshot {
  const self = view({
    name: 'TRZYNU',
    hp: 46,
    energy: 1,
    strength: 1,
    weak: 1,
    hand: [
      inst('d1', 'strike'),
      inst('d2', 'defend'),
      inst('d3', 'venomstrike'),
      inst('d4', 'sunder'),
      inst('d5', 'hearthfire'),
      inst('d6', 'cleave'),
    ],
    handCount: 6,
    queued: [{ uid: 'd3', cardId: 'venomstrike' }],
    queuedCount: 1,
    asides: [
      { uid: 'a-reg', cardId: 'regrowth', owner: 0, kind: 'healSelf', amount: 2, roundsLeft: 2 },
      { uid: 'a-thorn', cardId: 'thornbond', owner: 0, kind: 'thornsSelf', amount: 1, roundsLeft: 3 },
      { uid: 'a-ban', cardId: 'warbanner', owner: 0, kind: 'strengthSelf', amount: 1, roundsLeft: 1 },
    ],
    wards: [
      { uid: 'd2', cardId: 'defend', hp: 5, maxHp: 5 },
      { uid: 'w2', cardId: 'barricade', hp: 9, maxHp: 9 },
      { uid: 'w3', cardId: 'bulwark', hp: 3, maxHp: 3 },
    ],
    drawCount: 15,
    discardCount: 9,
  });
  const foe = view({
    name: 'KAEL',
    hp: 48,
    vuln: 2,
    energy: 2,
    poison: { amount: 2, rounds: 2 },
    handCount: 5,
    queuedCount: 0,
    asides: [
      { uid: 'a-ven', cardId: 'venom', owner: 0, kind: 'poisonTarget', amount: 2, roundsLeft: 2 },
      { uid: 'a-doom', cardId: 'doomstrike', owner: 0, kind: 'poisonTarget', amount: 3, roundsLeft: 2 },
      { uid: 'a-reg2', cardId: 'regrowth', owner: 1, kind: 'healSelf', amount: 2, roundsLeft: 3 },
    ],
    wards: [{ uid: 'f1', cardId: 'defend', hp: 3, maxHp: 5 }],
    drawCount: 20,
    discardCount: 10,
  });
  return snap({}, [self, foe]);
}

function scenario2(): GameSnapshot {
  // Opponent's turn: my hand locks, opp hand backs show, foe queue backs on mat,
  // empty draw pile (0) edge, max status chips, low-HP self.
  const self = view({
    name: 'TRZYNU',
    hp: 12,
    energy: 0,
    strength: 3,
    vuln: 2,
    weak: 2,
    hand: [inst('e1', 'strike'), inst('e2', 'defend'), inst('e3', 'sunder')],
    handCount: 3,
    asides: [{ uid: 'b-reg', cardId: 'regrowth', owner: 0, kind: 'healSelf', amount: 2, roundsLeft: 1 }],
    wards: [],
    drawCount: 0,
    discardCount: 30,
  });
  const foe = view({
    name: 'KAEL',
    hp: 31,
    energy: 3,
    handCount: 4,
    queuedCount: 3,
    asides: [{ uid: 'b-ven', cardId: 'venom', owner: 1, kind: 'poisonTarget', amount: 2, roundsLeft: 1 }],
    wards: [
      { uid: 'g1', cardId: 'barricade', hp: 9, maxHp: 9 },
      { uid: 'g2', cardId: 'defend', hp: 5, maxHp: 5 },
    ],
    drawCount: 8,
    discardCount: 12,
  });
  return snap({ active: 1, turn: 7 }, [self, foe]);
}

function scenario3(): GameSnapshot {
  // Defeat by surrender: overlay copy + terminal HUD (timer DUEL OVER).
  const self = view({
    name: 'TRZYNU',
    hp: 22,
    energy: 2,
    hand: [inst('h1', 'strike'), inst('h2', 'defend')],
    handCount: 2,
    drawCount: 10,
    discardCount: 14,
  });
  const foe = view({
    name: 'KAEL',
    hp: 40,
    energy: 3,
    handCount: 5,
    drawCount: 12,
    discardCount: 8,
  });
  return snap(
    { status: 'over', winner: 1, reason: 'surrender', active: 1, turn: 9, deadline: null },
    [self, foe],
  );
}

function scenario4(): GameSnapshot {
  // Victory by lethal: foe at 0 HP, shield overflow bar, long names.
  const self = view({
    name: 'TRZYNU',
    hp: 4,
    energy: 3,
    strength: 2,
    hand: [inst('i1', 'executioner')],
    handCount: 1,
    drawCount: 3,
    discardCount: 20,
    wards: [{ uid: 'i2', cardId: 'barricade', hp: 9, maxHp: 9 }],
  });
  const foe = view({
    name: 'KAELTHEGREAT',
    hp: 0,
    energy: 1,
    handCount: 0,
    drawCount: 0,
    discardCount: 25,
  });
  return snap(
    { status: 'over', winner: 0, reason: 'hp', active: 0, turn: 12, deadline: null },
    [self, foe],
  );
}

export function buildDemoSnapshot(): GameSnapshot {
  let n = 1;
  try {
    n = Number(new URLSearchParams(window.location.search).get('demo')) || 1;
  } catch {
    n = 1;
  }
  switch (n) {
    case 2:
      return scenario2();
    case 3:
      return scenario3();
    case 4:
      return scenario4();
    default:
      return scenario1();
  }
}

export function wantsDemo(): boolean {
  try {
    return new URLSearchParams(window.location.search).has('demo');
  } catch {
    return false;
  }
}
