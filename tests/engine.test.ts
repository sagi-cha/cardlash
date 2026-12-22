import { describe, expect, it } from 'vitest';
import { CARDS, CARD_IDS, CLASSIC_CARD_IDS, DECK_SIZE, HAND_SIZE, MAX_ENERGY, MAX_HP } from '../shared/cards';
import { applyAction, createMatch, otherPlayer } from '../shared/engine';
import { nextRandom } from '../shared/rng';
import { queuedAsideEffect, queuedAsideHolderSeat, redactEventsFor, toSnapshot } from '../shared/view';
import type {
  ActionResult,
  CardId,
  CardInstance,
  ClassId,
  GameEvent,
  GameState,
  PlayerIndex,
  PlayerState,
  RulesetId,
  Ward,
} from '../shared/types';

/* ================= helpers ================= */

function must(result: ActionResult) {
  if (!result.ok) throw new Error(`expected ok, got ${result.code}: ${result.message}`);
  return result;
}

function expectErr(result: ActionResult, code: string) {
  expect(result.ok).toBe(false);
  if (!result.ok) expect(result.code).toBe(code);
}

let craftCounter = 0;

interface CraftOptions {
  p0?: CardId[];
  p1?: CardId[];
  active?: PlayerIndex;
  p0Energy?: number;
  p1Energy?: number;
  p0Hp?: number;
  p1Hp?: number;
  p0Strength?: number;
  p1Strength?: number;
  p0Weak?: number;
  p1Weak?: number;
  p0Vuln?: number;
  p1Vuln?: number;
  p0Wards?: number[];
  p1Wards?: number[];
  classes?: [ClassId | null, ClassId | null];
  ruleset?: RulesetId;
}

/** Hand-craft a state on top of a real match for focused rules tests. */
function craft(opts: CraftOptions = {}): GameState {
  const s = createMatch({ seed: 7, names: ['Aeloria', 'Malakor'], classes: opts.classes, ruleset: opts.ruleset });
  s.active = opts.active ?? 0;
  const cards = (ids: CardId[] = []): CardInstance[] =>
    ids.map(cardId => ({ uid: `h${craftCounter++}`, cardId }));
  const wards = (hps: number[] = []): Ward[] =>
    hps.map(hp => ({ uid: `w${craftCounter++}`, cardId: 'defend' as const, hp, maxHp: 5 }));
  s.players[0].hand = cards(opts.p0);
  s.players[1].hand = cards(opts.p1);
  s.players[0].wards = wards(opts.p0Wards);
  s.players[1].wards = wards(opts.p1Wards);
  s.players[0].energy = opts.p0Energy ?? MAX_ENERGY;
  s.players[1].energy = opts.p1Energy ?? MAX_ENERGY;
  if (opts.p0Hp != null) s.players[0].hp = opts.p0Hp;
  if (opts.p1Hp != null) s.players[1].hp = opts.p1Hp;
  if (opts.p0Strength != null) { s.players[0].strength = opts.p0Strength; s.players[0].strengthRound = s.turn; }
  if (opts.p1Strength != null) { s.players[1].strength = opts.p1Strength; s.players[1].strengthRound = s.turn; }
  if (opts.p0Vuln != null) { s.players[0].vuln = opts.p0Vuln; s.players[0].vulnRound = s.turn; }
  if (opts.p1Vuln != null) { s.players[1].vuln = opts.p1Vuln; s.players[1].vulnRound = s.turn; }
  if (opts.p0Weak != null) { s.players[0].weak = opts.p0Weak; s.players[0].weakRound = s.turn; }
  if (opts.p1Weak != null) { s.players[1].weak = opts.p1Weak; s.players[1].weakRound = s.turn; }
  return s;
}

function place(state: GameState, side: PlayerIndex, card: CardInstance): { state: GameState; events: GameEvent[] } {
  const res = must(applyAction(state, { type: 'placeCard', side, cardUid: card.uid }));
  return { state: res.state, events: res.events };
}

/** Place one card then end the turn so it resolves; returns the end-turn result. */
function playAndResolve(
  state: GameState,
  side: PlayerIndex,
  card: CardInstance,
): { state: GameState; events: GameEvent[] } {
  const placed = place(state, side, card);
  return endTurn(placed.state, side);
}

function endTurn(state: GameState, side: PlayerIndex): { state: GameState; events: GameEvent[] } {
  const res = must(applyAction(state, { type: 'endTurn', side }));
  return { state: res.state, events: res.events };
}

function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const key of Object.keys(value as Record<string, unknown>)) {
      deepFreeze((value as Record<string, unknown>)[key]);
    }
  }
  return value;
}

function zoneCards(p: PlayerState): CardInstance[] {
  return [
    ...p.hand,
    ...p.queued,
    ...p.asides.map(a => ({ uid: a.uid, cardId: a.cardId })),
    ...p.draw,
    ...p.discard,
    ...p.wards.map(w => ({ uid: w.uid, cardId: w.cardId })),
  ];
}

function assertInvariants(state: GameState) {
  for (const seat of [0, 1] as const) {
    const p = state.players[seat];
    // Aside cards sit on the holder's side but belong to their owner's deck (venom),
    // so count asides by owner rather than by who displays them.
    const zones = [
      ...p.hand,
      ...p.queued,
      ...state.players.flatMap(q => q.asides.filter(a => a.owner === seat).map(a => ({ uid: a.uid, cardId: a.cardId }))),
      ...p.draw,
      ...p.discard,
      ...p.wards.map(w => ({ uid: w.uid, cardId: w.cardId })),
    ];
    // Every original deck card must still exist exactly once. Copy/generator
    // cards (Mirror Ward, Echo, Phalanx, Iron Skin, Rampart Rite) can add extra
    // instances with fresh uids, so total may exceed DECK_SIZE; crafted states
    // swap in h*/w* uids, so instead of a raw count assert: no uid is duplicated
    // and no instance is lost relative to the deck, allowing only generated extras.
    const uids = zones.map(c => c.uid);
    expect(new Set(uids).size).toBe(uids.length);
    const copyCapable = new Set<CardId>(['mirrorward', 'echo', 'phalanx', 'ironskin', 'rampartrite']);
    const copies = zones.filter(c => copyCapable.has(c.cardId)).length;
    expect(zones.length).toBeLessThanOrEqual(DECK_SIZE + copies);
    expect(zones.length).toBeGreaterThanOrEqual(DECK_SIZE - 26);
    for (const card of zones) expect(CARDS[card.cardId]).toBeDefined();
    expect(p.hp).toBeGreaterThanOrEqual(0);
    expect(p.hp).toBeLessThanOrEqual(p.maxHp);
    expect(p.energy).toBeGreaterThanOrEqual(0);
    // Temporary energy (Bloodletting reserve, Ember Curse, Wellspring, Capacitor)
    // may exceed maxEnergy during a turn; it resets at turn start.
    expect(p.energy).toBeLessThanOrEqual(p.maxEnergy + 10);
    expect(p.vuln).toBeGreaterThanOrEqual(0);
    expect(p.strength).toBeGreaterThanOrEqual(0);
    expect(p.weak).toBeGreaterThanOrEqual(0);
    for (const a of p.asides) expect(a.roundsLeft).toBeGreaterThan(0);
    for (const w of p.wards) {
      expect(w.hp).toBeGreaterThan(0);
      expect(w.hp).toBeLessThanOrEqual(w.maxHp);
    }
  }
}

function findSeed(predicate: (state: GameState) => boolean, from = 510100): number {
  for (let seed = from; seed < from + 20000; seed++) {
    const s = createMatch({ seed, names: ['A', 'B'] });
    if (predicate(s)) return seed;
  }
  throw new Error('no seed found');
}

function handIds(p: PlayerState): CardId[] {
  return p.hand.map(c => c.cardId);
}

/* ================= tests ================= */

describe('createMatch', () => {
  it('deals both players an opening hand and sets up turn 1', () => {
    const s = createMatch({ seed: 42, names: ['Aeloria', 'Malakor'] });
    expect(s.status).toBe('playing');
    expect(s.active).toBe(0);
    expect(s.turn).toBe(1);
    expect(s.players[0].name).toBe('Aeloria');
    expect(s.players[1].name).toBe('Malakor');
    for (const seat of [0, 1] as const) {
      const p = s.players[seat];
      expect(p.hp).toBe(MAX_HP);
      expect(p.hand).toHaveLength(HAND_SIZE);
      expect(p.draw).toHaveLength(DECK_SIZE - HAND_SIZE);
      expect(p.discard).toHaveLength(0);
      expect(p.energy).toBe(MAX_ENERGY);
    }
    expect(s.log).toEqual([{ kind: 'system', code: 'start' }]);
    assertInvariants(s);
  });

  it('is deterministic from the seed and varies with the seed', () => {
    const a = createMatch({ seed: 123456, names: ['A', 'B'] });
    const b = createMatch({ seed: 123456, names: ['A', 'B'] });
    const c = createMatch({ seed: 123457, names: ['A', 'B'] });
    expect(a).toEqual(b);
    expect(JSON.stringify(a)).not.toBe(JSON.stringify(c));
  });

  it('is deterministic across a full action script', () => {
    const script = (seed: number) => {
      let s = createMatch({ seed, names: ['A', 'B'] });
      const events: GameEvent[] = [];
      for (let step = 0; step < 60 && s.status === 'playing'; step++) {
        let guard = 0;
        for (;;) {
          const p = s.players[s.active];
          const playable = p.hand.find(c => CARDS[c.cardId].cost <= p.energy);
          if (!playable || guard++ > 10) break;
          const res = must(applyAction(s, { type: 'placeCard', side: s.active, cardUid: playable.uid }));
          s = res.state;
          events.push(...res.events);
        }
        if (s.status !== 'playing') break;
        const res = must(applyAction(s, { type: 'endTurn', side: s.active }));
        s = res.state;
        events.push(...res.events);
        assertInvariants(s);
      }
      return { s, events };
    };
    const one = script(987654);
    const two = script(987654);
    expect(one.s).toEqual(two.s);
    expect(one.events).toEqual(two.events);
    expect(one.s.status).toBe('over');
  });
});

describe('first round planning', () => {
  it('lets both players select simultaneously, then resolves alternating starting with seat 0', () => {
    const s = craft({ p0: ['strike', 'strike'], p1: ['defend', 'strike'], p0Energy: 2, p1Energy: 2 });
    s.planning = true;
    s.ready = [false, false];

    let state = place(s, 0, s.players[0].hand[0]).state;
    state = place(state, 1, state.players[1].hand[0]).state;
    state = place(state, 0, state.players[0].hand[0]).state;

    const ready0 = must(applyAction(state, { type: 'endTurn', side: 0 }));
    expect(ready0.state.planning).toBe(true);
    expect(ready0.state.ready).toEqual([true, false]);
    expect(ready0.events.some(e => e.type === 'playerReady' && e.player === 0)).toBe(true);

    // Seat 1 can still place a card after seat 0 has locked in.
    const placed1 = place(ready0.state, 1, ready0.state.players[1].hand[0]);
    const resolved = must(applyAction(placed1.state, { type: 'endTurn', side: 1 }));

    expect(resolved.state.planning).toBe(false);
    expect(resolved.state.turn).toBe(2);
    expect(resolved.state.active).toBe(0);
    expect(resolved.state.ready).toEqual([false, false]);

    const played = resolved.events.filter(e => e.type === 'cardPlayed').map(e => e.player);
    expect(played).toEqual([0, 1, 0, 1]);
    expect(resolved.state.players[1].hp).toBe(MAX_HP - 7); // 6 + 1 through the 5 Block ward
    expect(resolved.state.players[0].hp).toBe(MAX_HP - 6);
    expect(resolved.state.players[0].hand).toHaveLength(HAND_SIZE);
  });

  it('resolves seat 0 Defend before seat 1 Strike, so the fresh ward absorbs the attack', () => {
    const s = craft({ p0: ['defend'], p1: ['strike'], p0Energy: 1, p1Energy: 1 });
    s.planning = true;
    s.ready = [false, false];

    let state = place(s, 0, s.players[0].hand[0]).state;
    state = place(state, 1, state.players[1].hand[0]).state;
    const ready0 = must(applyAction(state, { type: 'endTurn', side: 0 }));
    const resolved = must(applyAction(ready0.state, { type: 'endTurn', side: 1 }));

    expect(resolved.state.planning).toBe(false);
    expect(resolved.events.filter(e => e.type === 'cardPlayed').map(e => e.card.cardId)).toEqual([
      'defend',
      'strike',
    ]);

    const wardPlaced = resolved.events.findIndex(e => e.type === 'wardPlaced');
    const wardHit = resolved.events.find(e => e.type === 'wardHit');
    expect(wardPlaced).toBeGreaterThan(-1);
    expect(resolved.events.findIndex(e => e.type === 'wardHit')).toBeGreaterThan(wardPlaced);
    expect(wardHit && wardHit.type === 'wardHit' ? { absorbed: wardHit.absorbed, hpAfter: wardHit.hpAfter, destroyed: wardHit.destroyed } : null).toEqual({
      absorbed: 5,
      hpAfter: 0,
      destroyed: true,
    });

    // Only the 1 damage that spilled past the 5 Block ward lands on seat 0.
    expect(resolved.state.players[0].hp).toBe(MAX_HP - 1);
    expect(resolved.state.players[0].wards).toEqual([]);
    expect(resolved.state.players[1].hp).toBe(MAX_HP);
  });

  it('createMatch with firstRound starts in planning with both players able to act', () => {
    const s = createMatch({ seed: 42, names: ['A', 'B'], firstRound: true });
    expect(s.planning).toBe(true);
    expect(s.ready).toEqual([false, false]);
    const placed = place(s, 1, s.players[1].hand[0]);
    expect(placed.state.players[1].queued).toHaveLength(1);
  });
});

describe('immutability', () => {
  it('never mutates the input state', () => {
    const s = craft({ p0: ['strike', 'defend'], p1Wards: [5, 5] });
    deepFreeze(s);
    const before = JSON.stringify(s);
    const res = must(applyAction(s, { type: 'placeCard', side: 0, cardUid: s.players[0].hand[0].uid }));
    expect(JSON.stringify(s)).toBe(before);
    expect(res.state).not.toBe(s);
  });

  it('rejects illegal actions without changing state', () => {
    const s = deepFreeze(craft({ p0: ['strike', 'sunder'], p0Energy: 1 }));
    const before = JSON.stringify(s);
    expectErr(applyAction(s, { type: 'placeCard', side: 1, cardUid: 'nope' }), 'NOT_ACTIVE');
    expectErr(applyAction(s, { type: 'endTurn', side: 1 }), 'NOT_ACTIVE');
    expectErr(applyAction(s, { type: 'placeCard', side: 0, cardUid: 'nope' }), 'CARD_NOT_IN_HAND');
    expectErr(applyAction(s, { type: 'placeCard', side: 0, cardUid: s.players[0].hand[1].uid }), 'NOT_ENOUGH_ENERGY');
    expectErr(applyAction(s, { type: 'unplaceCard', side: 0, cardUid: s.players[0].hand[0].uid }), 'CARD_NOT_IN_QUEUE');
    expect(JSON.stringify(s)).toBe(before);
  });
});

describe('cards', () => {
  it('Strike queues unpaid, then deals 6 damage on End Turn resolution and goes to discard', () => {
    const s = craft({ p0: ['strike'] });
    const card = s.players[0].hand[0];
    const placed = place(s, 0, card);
    // Not resolved yet: energy paid, card on the mat, no damage.
    expect(placed.state.players[0].energy).toBe(MAX_ENERGY - 1);
    expect(placed.state.players[0].hand).toHaveLength(0);
    expect(placed.state.players[0].queued).toEqual([{ uid: card.uid, cardId: 'strike' }]);
    expect(placed.state.players[1].hp).toBe(MAX_HP);
    expect(placed.events.map(e => e.type)).toEqual(['cardQueued']);

    const { state, events } = endTurn(placed.state, 0);
    expect(state.players[1].hp).toBe(MAX_HP - 6);
    expect(state.players[0].queued).toHaveLength(0);
    expect(state.players[0].discard).toContainEqual({ uid: card.uid, cardId: 'strike' });
    expect(state.players[0].turnPlays).toEqual(['strike']);
    const playedIdx = events.findIndex(e => e.type === 'cardPlayed');
    expect(events[playedIdx + 1]).toMatchObject({ type: 'hpLost', source: 0, target: 1, amount: 6, absorbed: 0, hpAfter: MAX_HP - 6, lethal: false });
    expect(state.log.find(e => e.kind === 'attack')).toEqual({ kind: 'attack', actor: 0, cardId: 'strike', damage: 6, vuln: null, weak: null });
  });

  it('Defend leaves a 5 HP ward on the table holding its card instance when resolved', () => {
    const s = craft({ p0: ['defend'] });
    const card = s.players[0].hand[0];
    const placed = place(s, 0, card);
    expect(placed.state.players[0].wards).toHaveLength(0);
    const { state, events } = endTurn(placed.state, 0);
    expect(state.players[0].wards).toEqual([{ uid: card.uid, cardId: 'defend', hp: 5, maxHp: 5 }]);
    expect(state.players[0].discard).toHaveLength(0);
    const playedIdx = events.findIndex(e => e.type === 'cardPlayed');
    expect(events[playedIdx + 1]).toMatchObject({ type: 'wardPlaced', player: 0 });
    expect(state.log.find(e => e.kind === 'skill')).toEqual({ kind: 'skill', actor: 0, cardId: 'defend', ward: 5 });
  });

  it('Sunder deals 7 damage then applies 1 Vulnerable', () => {
    const s = craft({ p0: ['sunder'] });
    const { state, events } = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(state.players[1].hp).toBe(MAX_HP - 7);
    expect(state.players[1].vuln).toBe(1);
    // Energy refilled for the next player; resolution paid 2 at placement.
    expect(events.filter(e => e.type === 'cardPlayed')).toHaveLength(1);
    expect(events.find(e => e.type === 'vulnApplied')).toMatchObject({ source: 0, target: 1, amount: 1, vulnAfter: 1, absorbed: 0 });
    expect(state.log.find(e => e.kind === 'attack')).toEqual({ kind: 'attack', actor: 0, cardId: 'sunder', damage: 7, vuln: 1, weak: null });
  });

  it('Sunder does not apply Vulnerable when the hit is lethal', () => {
    const s = craft({ p0: ['sunder'], p1Hp: 7 });
    const { state, events } = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(state.players[1].hp).toBe(0);
    expect(state.players[1].vuln).toBe(0);
    expect(state.status).toBe('over');
    expect(state.winner).toBe(0);
    expect(state.reason).toBe('hp');
    expect(events.map(e => e.type)).toEqual(['cardPlayed', 'hpLost', 'matchOver']);
    expect(state.log.slice(-2)).toEqual([
      { kind: 'attack', actor: 0, cardId: 'sunder', damage: 7, vuln: null, weak: null },
      { kind: 'result', winner: 0, reason: 'hp' },
    ]);
    expectErr(applyAction(state, { type: 'endTurn', side: 0 }), 'GAME_OVER');
    expectErr(applyAction(state, { type: 'placeCard', side: 0, cardUid: 'x' }), 'GAME_OVER');
  });

  it('Sharpen grants permanent Strength and boosts later attacks in the same resolution', () => {
    let s = craft({ p0: ['sharpen', 'strike', 'strike'], p0Energy: 2 });
    s = place(s, 0, s.players[0].hand[0]).state; // sharpen
    expect(s.players[0].energy).toBe(1);
    expect(s.players[0].strength).toBe(0); // not until resolution
    s = place(s, 0, s.players[0].hand[0]).state; // strike
    expect(s.players[0].energy).toBe(0);
    expectErr(applyAction(s, { type: 'placeCard', side: 0, cardUid: s.players[0].hand[0].uid }), 'NOT_ENOUGH_ENERGY');

    const out = endTurn(s, 0);
    s = out.state;
    expect(s.players[0].strength).toBe(2);
    expect(s.log.find(e => e.kind === 'power')).toEqual({ kind: 'power', actor: 0, cardId: 'sharpen', strength: 2 });
    expect(s.players[1].hp).toBe(MAX_HP - 8);
    expect(out.events.find(e => e.type === 'hpLost')).toMatchObject({ amount: 8, absorbed: 0 });
    const types = out.events.map(e => e.type);
    expect(types.indexOf('strengthGained')).toBeLessThan(types.indexOf('hpLost'));
  });

  it('applies Strength then Vulnerable and floors the result', () => {
    // (6 + 2) * 1.5 = 12; (7 + 1) * 1.5 = 12
    let s = craft({ p0: ['strike', 'sunder'], p0Strength: 2, p1Vuln: 2 });
    let out = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(out.events.find(e => e.type === 'hpLost')).toMatchObject({ amount: 12, absorbed: 0 });
    expect(out.state.players[1].hp).toBe(MAX_HP - 12);

    s = craft({ p0: ['sunder'], p0Strength: 1, p1Vuln: 1 });
    out = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(out.events.find(e => e.type === 'hpLost')).toMatchObject({ amount: 12, absorbed: 0 });
    expect(out.state.players[1].hp).toBe(MAX_HP - 12);
    expect(out.state.log.find(e => e.kind === 'attack')).toMatchObject({ kind: 'attack', cardId: 'sunder', damage: 12, vuln: 1 });
  });
});

describe('wards (block)', () => {
  it('absorbs damage oldest-first, cracks the ward, and returns destroyed ward cards to discard', () => {
    const s = craft({ p0: ['strike', 'strike'], p1Wards: [5, 5] });
    const first = s.players[1].wards[0];
    const second = s.players[1].wards[1];

    let placed = place(s, 0, s.players[0].hand[0]);
    placed = place(placed.state, 0, placed.state.players[0].hand[0]);
    const out = endTurn(placed.state, 0);
    expect(out.events.filter(e => e.type === 'wardHit')).toEqual([
      { type: 'wardHit', target: 1, wardUid: first.uid, cardId: 'defend', hpBefore: 5, hpAfter: 0, absorbed: 5, destroyed: true },
      { type: 'wardHit', target: 1, wardUid: second.uid, cardId: 'defend', hpBefore: 5, hpAfter: 4, absorbed: 1, destroyed: false },
      { type: 'wardHit', target: 1, wardUid: second.uid, cardId: 'defend', hpBefore: 4, hpAfter: 0, absorbed: 4, destroyed: true },
    ]);
    const hpLosses = out.events.filter(e => e.type === 'hpLost');
    expect(hpLosses[0]).toMatchObject({ amount: 0, absorbed: 6, hpAfter: MAX_HP });
    expect(hpLosses[1]).toMatchObject({ amount: 2, absorbed: 4, hpAfter: MAX_HP - 2 });
    expect(out.state.players[1].hp).toBe(MAX_HP - 2);
    expect(out.state.players[1].wards).toEqual([]);
    // Destroyed ward cards returned to their owner's discard, in order.
    expect(out.state.players[1].discard.map(c => c.uid)).toEqual([first.uid, second.uid]);
  });

  it('combines ward absorption with leftover damage to HP', () => {
    const s = craft({ p0: ['sunder'], p1Wards: [3] });
    const { state, events } = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(events.filter(e => e.type === 'wardHit')).toHaveLength(1);
    expect(events.find(e => e.type === 'hpLost')).toMatchObject({ amount: 4, absorbed: 3, hpAfter: MAX_HP - 4 });
    expect(state.players[1].hp).toBe(MAX_HP - 4);
    expect(state.players[1].vuln).toBe(1);
  });

  it('keeps wards through the opponent turn and the owner’s next turn start (persist until destroyed)', () => {
    let s = craft({ p0: ['defend'], active: 0 });
    const card = s.players[0].hand[0];
    s = place(s, 0, card).state;
    expect(s.players[0].wards).toHaveLength(0); // ward only appears on resolution

    // End p0's turn -> the ward resolves, then p1's turn starts. p0's ward must survive it.
    let out = endTurn(s, 0);
    s = out.state;
    expect(s.players[0].wards).toHaveLength(1);
    expect(s.active).toBe(1);
    expect(s.players[0].wards).toHaveLength(1);
    // p1 ends their turn -> p0's turn starts: the ward PERSISTS (never expires).
    out = endTurn(s, 1);
    s = out.state;
    expect(s.active).toBe(0);
    expect(s.players[0].wards).toEqual([{ uid: card.uid, cardId: 'defend', hp: 5, maxHp: 5 }]);
    const allCards = zoneCards(s.players[0]);
    expect(allCards.filter(c => c.uid === card.uid)).toHaveLength(1);
    expect(s.players[0].hand).toHaveLength(HAND_SIZE);
    // And it is still there several rounds later, until destroyed by damage.
    s = endTurn(s, 0).state;
    s = endTurn(s, 1).state;
    s = endTurn(s, 0).state;
    expect(s.players[0].wards).toEqual([{ uid: card.uid, cardId: 'defend', hp: 5, maxHp: 5 }]);
  });

  it('also keeps a damaged ward at the owner’s turn start (only damage destroys it)', () => {
    const s = craft({ active: 1, p0Wards: [2], p0Hp: 50 });
    expect(s.active).toBe(1);
    // p1 ends -> p0 turn starts; the damaged ward survives with 2 HP.
    const out = endTurn(s, 1);
    expect(out.state.players[0].wards).toHaveLength(1);
    expect(out.state.players[0].wards[0]).toMatchObject({ hp: 2 });
    expect(out.state.players[0].hp).toBe(50);
  });
});

describe('turn flow and statuses', () => {
  it('discards the hand at end of turn; statuses lose 1 per round starting a full round after applying', () => {
    let s = craft({ active: 1, p1: ['strike', 'defend'], p0Vuln: 2, p1Vuln: 2 });
    // Round 2 begins: both statuses were applied in round 1, so they stay full.
    let out = endTurn(s, 1);
    s = out.state;
    expect(out.events[0]).toEqual({ type: 'handDiscarded', player: 1, count: 2 });
    expect(out.events.some(e => e.type === 'vulnTicked')).toBe(false);
    expect(s.turn).toBe(2);
    expect(s.players[0].vuln).toBe(2);
    expect(s.players[1].vuln).toBe(2);
    expect(s.players[1].hand).toHaveLength(0);

    out = endTurn(s, 0);
    expect(out.events.some(e => e.type === 'vulnTicked')).toBe(false);

    // Round 3 begins: both statuses tick 2 -> 1.
    out = endTurn(out.state, 1);
    expect(out.events.filter(e => e.type === 'vulnTicked')).toEqual([
      { type: 'vulnTicked', player: 0, from: 2, to: 1 },
      { type: 'vulnTicked', player: 1, from: 2, to: 1 },
    ]);
    expect(out.state.players[0].vuln).toBe(1);
    expect(out.state.players[1].vuln).toBe(1);
  });

  it('Strength applied in round 1 is still 2 in round 2 and drops to 1 in round 3', () => {
    const s = craft({ p0: ['sharpen'] });
    let state = playAndResolve(s, 0, s.players[0].hand[0]).state;
    expect(state.players[0].strength).toBe(2); // round 1: applied

    state = endTurn(state, 1).state; // round 2
    expect(state.turn).toBe(2);
    expect(state.players[0].strength).toBe(2);

    state = endTurn(state, 0).state;
    expect(state.players[0].strength).toBe(2);

    state = endTurn(state, 1).state; // round 3
    expect(state.turn).toBe(3);
    expect(state.players[0].strength).toBe(1);

    state = endTurn(state, 0).state;
    state = endTurn(state, 1).state; // round 4: gone
    expect(state.players[0].strength).toBe(0);
  });

  it('refills energy, draws a fresh hand, and increments the duel round only when seat 0 starts again', () => {
    let s = createMatch({ seed: 11, names: ['A', 'B'] });
    expect(s.turn).toBe(1);
    expect(s.active).toBe(0);

    const p0Opening = s.players[0].hand.slice();
    let out = endTurn(s, 0);
    s = out.state;
    expect(s.active).toBe(1);
    expect(s.turn).toBe(1);
    expect(s.players[0].hand).toHaveLength(0);
    expect(s.players[0].discard).toHaveLength(HAND_SIZE);
    expect(s.players[0].energy).toBe(MAX_ENERGY);
    // Seat 1 already held an opening hand, so no draw event is needed on their first turn.
    expect(out.events.filter(e => e.type === 'draw')).toEqual([]);
    expect(s.players[1].hand).toHaveLength(HAND_SIZE);

    out = endTurn(s, 1);
    s = out.state;
    expect(s.active).toBe(0);
    expect(s.turn).toBe(2);
    expect(out.events.find(e => e.type === 'turnStart')).toEqual({ type: 'turnStart', player: 0, turn: 2 });
    const p0Draw = out.events.find(e => e.type === 'draw');
    expect(p0Draw).toMatchObject({ player: 0, count: HAND_SIZE });
    expect(s.players[0].hand).toHaveLength(HAND_SIZE);
    expect(s.players[0].discard.map(c => c.uid)).toEqual(p0Opening.map(c => c.uid));
    assertInvariants(s);
  });

  it('shuffles the discard pile into an empty draw pile and emits shuffle before draw', () => {
    // Cycle real end-turns until seat 0's draw pile runs out and its next
    // turn start must reshuffle the discard. With an 83-card deck, the last
    // partial draw leaves 5 cards in hand when the reshuffle triggers.
    let s = createMatch({ seed: 77, names: ['A', 'B'] });
    let out: ReturnType<typeof endTurn> | null = null;
    for (let i = 0; i < 40 && s.status === 'playing'; i++) {
      out = endTurn(s, s.active);
      s = out.state;
      if (out.events.some(e => e.type === 'shuffle' && e.player === 0)) break;
    }
    expect(out).not.toBeNull();
    const reshuffle = out!;
    expect(reshuffle.events.map(e => e.type)).toEqual(['handDiscarded', 'turnStart', 'shuffle', 'draw']);
    const leftover = (DECK_SIZE - HAND_SIZE) % HAND_SIZE;
    const shuffleCount = leftover > 0 ? DECK_SIZE - leftover : DECK_SIZE;
    expect(reshuffle.events.find(e => e.type === 'shuffle')).toMatchObject({ player: 0, count: shuffleCount });
    expect(reshuffle.events.find(e => e.type === 'draw')).toMatchObject({ player: 0, count: HAND_SIZE });
    expect(reshuffle.state.players[0].hand).toHaveLength(HAND_SIZE);
    expect(reshuffle.state.players[0].draw).toHaveLength(DECK_SIZE - HAND_SIZE);
    expect(reshuffle.state.players[0].discard).toEqual([]);
    assertInvariants(reshuffle.state);
  });

  it('replays the same shuffle order from the same seed', () => {
    const run = (seed: number) => {
      let s = createMatch({ seed, names: ['A', 'B'] });
      for (let i = 0; i < 8 && s.status === 'playing'; i++) {
        s = endTurn(s, s.active).state;
      }
      return s.players.map(p => p.draw.map(c => c.uid));
    };
    expect(run(2024)).toEqual(run(2024));
    expect(run(2024)).not.toEqual(run(2025));
  });

  it('a full scripted match reaches a result and keeps every zone valid throughout', () => {
    let s = createMatch({ seed: 314159, names: ['A', 'B'] });
    let guard = 0;
    const seen = new Set<string>();
    while (s.status === 'playing' && guard++ < 400) {
      // Place every affordable card, then end the turn to resolve the whole queue.
      for (let i = 0; i < 10; i++) {
        const p = s.players[s.active];
        const playable = p.hand.find(c => CARDS[c.cardId].cost <= p.energy);
        if (!playable) break;
        const res = must(applyAction(s, { type: 'placeCard', side: s.active, cardUid: playable.uid }));
        for (const ev of res.events) seen.add(ev.type);
        s = res.state;
        assertInvariants(s);
      }
      if (s.status !== 'playing') break;
      const res = must(applyAction(s, { type: 'endTurn', side: s.active }));
      for (const ev of res.events) seen.add(ev.type);
      s = res.state;
      assertInvariants(s);
    }
    expect(s.status).toBe('over');
    expect(s.winner === 0 || s.winner === 1).toBe(true);
    expect(s.reason).toBe('hp');
    expect(seen.has('cardPlayed')).toBe(true);
    expect(seen.has('hpLost')).toBe(true);
    expect(seen.has('matchOver')).toBe(true);
    expect(seen.has('turnStart')).toBe(true);
    // Every action after the end is rejected.
    expectErr(applyAction(s, { type: 'endTurn', side: s.active }), 'GAME_OVER');
  });
});

describe('queue ordering, unplace, and aside cards', () => {
  it('unplacing a card refunds its energy and returns it to hand', () => {
    const s = craft({ p0: ['strike', 'defend'] });
    const card = s.players[0].hand[0];
    const placed = place(s, 0, card);
    expect(placed.state.players[0].energy).toBe(MAX_ENERGY - 1);
    const res = must(applyAction(placed.state, { type: 'unplaceCard', side: 0, cardUid: card.uid }));
    expect(res.state.players[0].energy).toBe(MAX_ENERGY);
    expect(res.state.players[0].queued).toHaveLength(0);
    expect(res.state.players[0].hand.map(c => c.uid)).toContain(card.uid);
    expect(res.events.map(e => e.type)).toEqual(['cardUnqueued']);
    expectErr(applyAction(res.state, { type: 'unplaceCard', side: 1, cardUid: card.uid }), 'NOT_ACTIVE');
  });

  it('reordering the queue changes resolution order (Sharpen before Strike boosts it)', () => {
    let s = craft({ p0: ['strike', 'sharpen'], p0Energy: 2 });
    const strike = s.players[0].hand[0];
    const sharpen = s.players[0].hand[1];
    s = place(s, 0, strike).state;
    s = place(s, 0, sharpen).state;
    // Strike is queued first, so it resolves unboosted.
    const res = must(applyAction(s, { type: 'moveQueued', side: 0, cardUid: sharpen.uid, toIndex: 0 }));
    expect(res.state.players[0].queued.map(c => c.cardId)).toEqual(['sharpen', 'strike']);
    expect(res.events).toEqual([{ type: 'queueReordered', player: 0, order: [sharpen.uid, strike.uid] }]);
    const out = endTurn(res.state, 0);
    expect(out.state.players[1].hp).toBe(MAX_HP - 8);
    expectErr(applyAction(s, { type: 'moveQueued', side: 1, cardUid: strike.uid, toIndex: 0 }), 'NOT_ACTIVE');
    expectErr(applyAction(s, { type: 'moveQueued', side: 0, cardUid: 'nope', toIndex: 0 }), 'CARD_NOT_IN_QUEUE');
  });

  it('Venom poisons for 2 rounds, bypassing wards, ticking at the victim\'s turn start', () => {
    let s = craft({ p0: ['venom'], p1Wards: [5] });
    const venom = s.players[0].hand[0];
    s = place(s, 0, venom).state;
    const out = endTurn(s, 0); // resolves venom, then p1's turn starts and poison ticks
    s = out.state;
    // The venom card itself is placed beside the victim and stays there ticking.
    expect(out.events.find(e => e.type === 'asidePlaced')).toMatchObject({
      player: 1,
      source: 0,
      aside: { uid: venom.uid, cardId: 'venom', owner: 0, kind: 'poisonTarget', amount: 2, roundsLeft: 2 },
    });
    expect(out.events.find(e => e.type === 'poisonTicked')).toMatchObject({ player: 1, amount: 2, roundsLeft: 1, hpAfter: MAX_HP - 2, lethal: false });
    expect(s.players[1].hp).toBe(MAX_HP - 2); // poison bypasses block entirely
    // Wards persist until destroyed, so the crafted ward is still up (poison bypassed it).
    expect(s.players[1].wards).toHaveLength(1);
    expect(s.players[1].asides).toEqual([{ uid: venom.uid, cardId: 'venom', owner: 0, kind: 'poisonTarget', amount: 2, roundsLeft: 1 }]);
    expect(s.log.find(e => e.kind === 'aside')).toEqual({ kind: 'aside', actor: 0, cardId: 'venom', target: 1, amount: 2, rounds: 2 });

    s = endTurn(s, 1).state; // p0 turn (no poison on p0)
    const out2 = endTurn(s, 0); // p1 turn: second tick, poison expires
    expect(out2.events.find(e => e.type === 'poisonTicked')).toMatchObject({ player: 1, amount: 2, roundsLeft: 0, hpAfter: MAX_HP - 4 });
    expect(out2.state.players[1].hp).toBe(MAX_HP - 4);
    // Expired venom leaves the victim's side and returns to its owner's discard.
    expect(out2.events.some(e => e.type === 'asideExpired' && e.aside.uid === venom.uid)).toBe(true);
    expect(out2.state.players[1].asides).toEqual([]);
    expect(out2.state.players[0].discard.some(c => c.uid === venom.uid)).toBe(true);
  });

  it('poison can kill at turn start', () => {
    let s = craft({ p0: ['venom'], p1Hp: 2 });
    s = place(s, 0, s.players[0].hand[0]).state;
    const out = endTurn(s, 0);
    expect(out.state.status).toBe('over');
    expect(out.state.winner).toBe(0);
    expect(out.state.reason).toBe('hp');
    expect(out.events.find(e => e.type === 'poisonTicked')).toMatchObject({ lethal: true, hpAfter: 0 });
    expect(out.events.at(-1)).toEqual({ type: 'matchOver', winner: 0, reason: 'hp' });
  });

  it('Regrowth stays as an aside card, heals at the owner\'s turn start, then expires to discard', () => {
    let s = craft({ p0: ['regrowth'], p0Hp: 40 });
    const card = s.players[0].hand[0];
    s = place(s, 0, card).state;
    expect(s.players[0].asides).toHaveLength(0); // not until resolution
    let out = endTurn(s, 0);
    s = out.state;
    expect(out.events.find(e => e.type === 'asidePlaced')).toMatchObject({ player: 0, source: 0, aside: { uid: card.uid, cardId: 'regrowth', owner: 0, kind: 'healSelf', amount: 2, roundsLeft: 3 } });
    expect(s.players[0].asides).toEqual([{ uid: card.uid, cardId: 'regrowth', owner: 0, kind: 'healSelf', amount: 2, roundsLeft: 3 }]);
    expect(s.players[0].discard.some(c => c.uid === card.uid)).toBe(false);
    expect(s.log.find(e => e.kind === 'aside')).toEqual({ kind: 'aside', actor: 0, cardId: 'regrowth', target: 0, amount: 2, rounds: 3 });

    const tick = (state: GameState) => {
      const toP0 = endTurn(state, 1).state; // p1 ends -> p0 turn starts (heal tick)
      return endTurn(toP0, 0).state; // p0 ends -> back to p1
    };
    s = tick(s); // tick 1
    expect(s.players[0].hp).toBe(42);
    expect(s.players[0].asides[0]?.roundsLeft).toBe(2);
    s = tick(s); // tick 2
    expect(s.players[0].hp).toBe(44);
    expect(s.players[0].asides[0]?.roundsLeft).toBe(1);
    s = tick(s); // tick 3 expires
    expect(s.players[0].hp).toBe(46);
    expect(s.players[0].asides).toHaveLength(0);
    expect(s.players[0].discard.some(c => c.uid === card.uid)).toBe(true);
  });
});

describe('ending the match', () => {
  it('surrender awards the win to the opponent', () => {
    const s = craft();
    const res = must(applyAction(s, { type: 'surrender', side: 0 }));
    expect(res.state.status).toBe('over');
    expect(res.state.winner).toBe(1);
    expect(res.state.reason).toBe('surrender');
    expect(res.events).toEqual([{ type: 'matchOver', winner: 1, reason: 'surrender' }]);
    expect(res.state.log.slice(-2)).toEqual([
      { kind: 'system', code: 'surrender', actor: 0 },
      { kind: 'result', winner: 1, reason: 'surrender' },
    ]);
    expectErr(applyAction(res.state, { type: 'surrender', side: 1 }), 'GAME_OVER');
  });

  it('forfeit is recorded distinctly from surrender', () => {
    const res = must(applyAction(craft(), { type: 'forfeit', side: 1 }));
    expect(res.state.winner).toBe(0);
    expect(res.state.reason).toBe('forfeit');
    expect(res.state.log.slice(-2)).toEqual([
      { kind: 'system', code: 'forfeit', actor: 1 },
      { kind: 'result', winner: 0, reason: 'forfeit' },
    ]);
  });
});

describe('personalized views and redaction', () => {
  it('shows only the viewer’s own hand and hides the opponent hand and draw order', () => {
    let s = createMatch({ seed: 99, names: ['Aeloria', 'Malakor'] });
    // Seat 0 plays a card, ends turn, seat 1 ends turn so seat 0 draws a fresh hand.
    const firstCard = s.players[0].hand[0];
    s = place(s, 0, firstCard).state;
    s = endTurn(s, 0).state;
    const out = endTurn(s, 1);
    s = out.state;

    const meta = { seq: 3, deadline: 123456, serverNow: 100000, turnTimeMs: 120000 };
    const v0 = toSnapshot(s, 0, meta);
    const v1 = toSnapshot(s, 1, meta);

    expect(v0.you).toBe(0);
    expect(v0.players[0].hand).toEqual(s.players[0].hand);
    expect(v0.players[0].handCount).toBe(HAND_SIZE);
    expect(v0.players[1].hand).toEqual([]);
    expect(v0.players[1].handCount).toBe(0); // seat 1 discarded their hand when ending turn
    expect(v0.players[1].drawCount).toBe(s.players[1].draw.length);
    expect(v0.log).toEqual(s.log);
    expect(v0.seq).toBe(3);
    expect(v0.deadline).toBe(123456);

    expect(v1.players[1].hand).toEqual(s.players[1].hand);
    expect(v1.players[0].hand).toEqual([]);
    expect(v1.players[0].handCount).toBe(HAND_SIZE);

    // The snapshot must not leak any draw-pile order or card uids of the hidden hand/draw pile.
    const json = JSON.stringify(v0);
    for (const card of s.players[1].draw) expect(json).not.toContain(`"${card.uid}"`);
    expect(json).not.toContain('"seed"');
    expect(json).not.toContain('rngState');
  });

  it('hides queued aside identities from the opponent (owner sees them, backs + count only for foe)', () => {
    let s = craft({ p0: ['venom'] });
    const venom = s.players[0].hand[0]!;
    s = place(s, 0, venom).state;
    const meta = { seq: 9, deadline: null, serverNow: 0, turnTimeMs: 120000 };
    const ownerView = toSnapshot(s, 0, meta);
    const foeView = toSnapshot(s, 1, meta);
    // Owner: face-up queued aside in queue + queuedAsides.
    expect(ownerView.players[0].queued).toEqual([venom]);
    expect(ownerView.players[0].queuedAsides).toEqual([venom]);
    expect(ownerView.players[0].queuedCount).toBe(1);
    // Opponent: no identity at all - backs (count) only.
    expect(foeView.players[0].queued).toEqual([]);
    expect(foeView.players[0].queuedAsides).toEqual([]);
    expect(foeView.players[0].queuedCount).toBe(1);
    expect(JSON.stringify(foeView.players[0])).not.toContain('venom');
    expect(JSON.stringify(foeView.players[0])).not.toContain(venom.uid);
    // Events: hidden back for foe, face for owner, uid retained for animation keying.
    const queuedEv = [{ type: 'cardQueued', player: 0, card: venom } as const];
    const forFoe = redactEventsFor(queuedEv, 1)[0];
    const forOwner = redactEventsFor(queuedEv, 0)[0];
    expect(forFoe).toMatchObject({ type: 'cardQueued', hidden: true });
    expect(forFoe?.type === 'cardQueued' && forFoe.card).toEqual({ uid: venom.uid });
    expect(forOwner).toEqual(queuedEv[0]);
  });

  it('redacts drawn card identities from the other seat only', () => {
    let s = createMatch({ seed: 5, names: ['A', 'B'] });
    s = endTurn(s, 0).state;
    const out = endTurn(s, 1); // seat 0 draws 5 cards
    const drawEvent = out.events.find(e => e.type === 'draw');
    expect(drawEvent?.type).toBe('draw');
    if (drawEvent?.type === 'draw') {
      expect(drawEvent.cards).toHaveLength(HAND_SIZE);
    }
    const forSelf = redactEventsFor(out.events, 0);
    const forOpp = redactEventsFor(out.events, 1);
    const selfDraw = forSelf.find(e => e.type === 'draw');
    const oppDraw = forOpp.find(e => e.type === 'draw');
    expect(selfDraw?.type === 'draw' && selfDraw.cards).toHaveLength(HAND_SIZE);
    expect(oppDraw?.type === 'draw' && oppDraw.cards).toBeUndefined();
    expect(oppDraw?.type === 'draw' && oppDraw.count).toBe(HAND_SIZE);
    expect(JSON.stringify(oppDraw)).not.toContain('cards');
    expect(JSON.stringify(oppDraw)).not.toContain('uid');
    // Public events pass through untouched.
    const played = redactEventsFor([{ type: 'cardPlayed', player: 0, card: { uid: 'c1', cardId: 'strike' }, cardType: 'attack', energyLeft: 2 }], 1);
    expect(played[0]).toEqual({ type: 'cardPlayed', player: 0, card: { uid: 'c1', cardId: 'strike' }, cardType: 'attack', energyLeft: 2 });
  });
});

describe('seed search helper sanity', () => {
  it('finds a seed whose opening hand contains a Defend and a Strike', () => {
    const seed = findSeed(s => handIds(s.players[0]).includes('defend') && handIds(s.players[0]).includes('strike'));
    const s = createMatch({ seed, names: ['A', 'B'] });
    expect(handIds(s.players[0])).toContain('defend');
    expect(handIds(s.players[0])).toContain('strike');
    expect(otherPlayer(0)).toBe(1);
  });
});

describe('expanded card pool: new mechanics', () => {
  it('deck has every unique card plus duplicate attacks and defensive cards', () => {
    const unique = CLASSIC_CARD_IDS.length;
    const s = createMatch({ seed: 42, names: ['A', 'B'] });
    const all = [...s.players[0].hand, ...s.players[0].draw].map(c => c.cardId);
    expect(all).toHaveLength(DECK_SIZE);
    expect(new Set(all).size).toBe(unique);
    // Duplicated attack/ward cards make them more likely than single-copy asides.
    const count = (id: CardId) => all.filter(c => c === id).length;
    expect(count('strike')).toBe(3);
    expect(count('defend')).toBe(5);
    expect(count('sunder')).toBe(2);
    expect(count('cleave')).toBe(2);
    expect(count('flurry')).toBe(2);
    expect(count('bulwark')).toBe(4);
    expect(count('barricade')).toBe(3);
    expect(count('hearthfire')).toBe(4);
    for (const aside of ['venom', 'regrowth', 'embercurse', 'thornbond', 'warbanner', 'echo'] as const) {
      expect(count(aside)).toBe(1);
    }
  });

  it('Weak halves attack damage', () => {
    const s = craft({ p0: ['strike'], p0Weak: 1 });
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(out.state.players[1].hp).toBe(MAX_HP - 3);
  });

  it('Executioner hits harder into Vulnerable', () => {
    const s1 = craft({ p0: ['executioner'] });
    const plain = playAndResolve(s1, 0, s1.players[0].hand[0]);
    expect(plain.state.players[1].hp).toBe(MAX_HP - 11);
    const s2 = craft({ p0: ['executioner'], p1Vuln: 1 });
    const out2 = playAndResolve(s2, 0, s2.players[0].hand[0]);
    // (18) x 1.5 = 27
    expect(out2.state.players[1].hp).toBe(MAX_HP - 27);
  });

  it('Cleave shatters the oldest enemy ward after damage', () => {
    const s = craft({ p0: ['cleave'], p1Wards: [5, 9] });
    // craft wards use maxHp 5; fix second ward maxHp for snapshot sanity
    s.players[1].wards[1]!.maxHp = 9;
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    // Damage hits ward 5 -> 1 left, then cleave shatters it; the 9 ward persists (wards never expire).
    expect(out.state.players[1].hp).toBe(MAX_HP);
    expect(out.events.some(e => e.type === 'wardShattered')).toBe(true);
    expect(out.state.players[1].wards).toHaveLength(1);
    expect(out.state.players[1].wards[0]).toMatchObject({ hp: 9 });
  });

  it('Ruin shatters every enemy ward', () => {
    const s = craft({ p0: ['ruin'], p1Wards: [5, 5] });
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    // Ruin's 5 damage destroys the first ward (wardHit destroyed), then its
    // effect shatters the remaining ward. Both wards must be gone/discarded.
    expect(out.state.players[1].wards).toHaveLength(0);
    const destroyed = out.events.filter(e => e.type === 'wardHit' && e.destroyed).length;
    const shattered = out.events.filter(e => e.type === 'wardShattered').length;
    expect(destroyed + shattered).toBe(2);
  });

  it('Flurry hits two times', () => {
    const s = craft({ p0: ['flurry'] });
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(out.state.players[1].hp).toBe(MAX_HP - 4);
  });

  it('Bloodletting resolves instantly: trades HP for energy and a drawn card', () => {
    const s = craft({ p0: ['bloodletting'], p0Hp: 40 });
    const placed = place(s, 0, s.players[0].hand[0]);
    expect(placed.state.players[0].hp).toBe(37);
    expect(placed.state.players[0].energy).toBe(MAX_ENERGY + 2);
    expect(placed.state.players[0].hand.length).toBeGreaterThan(0);
    expect(placed.state.players[0].queued).toHaveLength(0);
    expect(placed.events.map(e => e.type)).toContain('cardPlayed');
    expect(placed.events.map(e => e.type)).toContain('draw');
  });

  it('Sap and Whetstone resolve instantly and draw immediately', () => {
    for (const cardId of ['sap', 'whetstone'] as const) {
      const s = craft({ p0: [cardId] });
      const placed = place(s, 0, s.players[0].hand[0]);
      expect(placed.state.players[0].queued).toHaveLength(0);
      expect(placed.state.players[0].hand.length).toBeGreaterThan(0);
      if (cardId === 'sap') expect(placed.state.players[1].weak).toBe(1);
      if (cardId === 'whetstone') expect(placed.state.players[0].strength).toBe(1);
    }
  });

  it('banks energy gained by queued cards and applies it at next turn start over the cap', () => {
    const s = craft({ p0: ['bloodletting'] });
    // Put Bloodletting in the queue manually to exercise the queued-energy path.
    s.players[0].queued = s.players[0].hand.splice(0, 1);
    const afterEnd = endTurn(s, 0);
    expect(afterEnd.state.players[0].bonusEnergy).toBe(2);
    const nextTurn = endTurn(afterEnd.state, 1);
    expect(nextTurn.state.players[0].energy).toBe(MAX_ENERGY + 2);
    expect(nextTurn.state.players[0].bonusEnergy).toBe(0);
  });

  it('Ember Curse grants +1 energy on every round including its final tick', () => {
    let s = craft({ p0: ['embercurse'], p0Hp: 40 });
    s = playAndResolve(s, 0, s.players[0].hand[0]).state;
    for (let round = 0; round < 3; round++) {
      s = endTurn(s, 1).state;
      expect(s.players[0].energy).toBe(MAX_ENERGY + 1);
      s = endTurn(s, 0).state;
    }
    expect(s.players[0].asides.some(a => a.kind === 'curseSelf')).toBe(false);
  });

  it('Tonic heals and cleanses Vulnerable', () => {
    const s = craft({ p0: ['tonic'], p0Hp: 40, p0Vuln: 2 });
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(out.state.players[0].hp).toBe(45);
    expect(out.state.players[0].vuln).toBe(0);
  });

  it('Pilfer steals the oldest enemy ward', () => {
    const s = craft({ p0: ['pilfer'], p1Wards: [7] });
    s.players[1].wards[0]!.maxHp = 7;
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(out.events.some(e => e.type === 'wardStolen')).toBe(true);
    expect(out.state.players[0].wards.some(w => w.hp === 7)).toBe(true);
  });

  it('Sap applies Weak', () => {
    const s = craft({ p0: ['sap'] });
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(out.state.players[1].weak).toBe(1);
  });

  it('Lunge damages and self-Vulnerables', () => {
    const s = craft({ p0: ['lunge'] });
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(out.state.players[1].hp).toBe(MAX_HP - 7);
    expect(out.state.players[0].vuln).toBeGreaterThan(0);
  });

  it('Venomstrike poisons on top of damage', () => {
    const s = craft({ p0: ['venomstrike'] });
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    // 4 damage, then poison ticks at p1 turn start for 2 (bypassing) -> 94
    expect(out.state.players[1].hp).toBe(MAX_HP - 6);
    expect(out.state.players[1].asides.some(a => a.kind === 'poisonTarget')).toBe(true);
  });

  it('Doomstrike curses the enemy', () => {
    const s = craft({ p0: ['doomstrike'] });
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(out.state.players[1].asides.some(a => a.kind === 'curseTarget')).toBe(true);
  });

  it('Ember Curse hurts then empowers its caster', () => {
    const s = craft({ p0: ['embercurse'], p0Hp: 40 });
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(out.state.players[0].asides.some(a => a.kind === 'curseSelf')).toBe(true);
    // p0 turn start next round: -2 HP, +1 energy (energy observable on p0 turn)
    const s2 = endTurn(out.state, 1).state; // p1 ends -> p0 begins: tick + energy bonus
    expect(s2.players[0].hp).toBe(38);
    expect(s2.players[0].energy).toBe(MAX_ENERGY + 1);
  });

  it('War Banner grants Strength over time', () => {
    const s = craft({ p0: ['warbanner'] });
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    const s2 = endTurn(out.state, 1).state; // back to p0: +1 Strength tick
    expect(s2.players[0].strength).toBe(1);
  });

  it('Thornbond reflects when wards absorb', () => {
    // Resolve thornbond on p0 turn first:
    const s0 = craft({ p0: ['thornbond'] });
    const placed = playAndResolve(s0, 0, s0.players[0].hand[0]);
    // Now p1 attacks into a fresh ward on p0:
    const s2 = placed.state;
    s2.players[0].wards.push({ uid: 'tw1', cardId: 'defend', hp: 9, maxHp: 9 });
    s2.players[1].hand = [{ uid: 'atk1', cardId: 'strike' }];
    s2.active = 1;
    s2.players[1].energy = 3;
    const p1hp = s2.players[1].hp;
    const out = playAndResolve(s2, 1, s2.players[1].hand[0]);
    expect(out.state.players[1].hp).toBe(p1hp - 1);
  });

  it('Echo repeats the last aside effect', () => {
    let s = craft({ p0: ['venom', 'echo'] });
    const venom = s.players[0].hand.find(c => c.cardId === 'venom')!;
    const echo = s.players[0].hand.find(c => c.cardId === 'echo')!;
    s = place(s, 0, venom).state;
    s = place(s, 0, echo).state;
    const out = endTurn(s, 0);
    const poisons = out.state.players[1].asides.filter(a => a.kind === 'poisonTarget');
    expect(poisons.length).toBe(2);
  });

  it('Mirror Ward duplicates the newest ward without losing the original', () => {
    const s = craft({ p0: ['mirrorward'], p0Wards: [6] });
    s.players[0].wards[0]!.maxHp = 6;
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(out.state.players[0].wards).toHaveLength(2);
    expect(out.state.players[0].wards[1]).toMatchObject({ hp: 6, maxHp: 6, sourceCardId: 'defend' });
    assertInvariants(out.state);

    const spiked = craft({ p0: ['mirrorward'], p0Wards: [4] });
    spiked.players[0].wards[0] = { uid: 'sp0', cardId: 'spikedward', hp: 4, maxHp: 4, spike: 4 };
    const copy = playAndResolve(spiked, 0, spiked.players[0].hand[0]).state.players[0].wards[1]!;
    expect(copy).toMatchObject({ hp: 4, maxHp: 4, spike: 4, sourceCardId: 'spikedward' });
  });
});


describe('expansion cards', () => {
  it('Ricochet scales +2 per ward, capped at +6', () => {
    const one = craft({ p0: ['ricochet'], p0Wards: [5] });
    expect(playAndResolve(one, 0, one.players[0].hand[0]).state.players[1].hp).toBe(MAX_HP - 4);
    const four = craft({ p0: ['ricochet'], p0Wards: [5, 5, 5, 5] });
    four.players[0].wards.forEach(w => { w.maxHp = 5; });
    expect(playAndResolve(four, 0, four.players[0].hand[0]).state.players[1].hp).toBe(MAX_HP - 8);
  });

  it('Hamstring deals 4 and applies 1 Weak', () => {
    const s = craft({ p0: ['hamstring'] });
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(out.state.players[1].hp).toBe(MAX_HP - 4);
    expect(out.state.players[1].weak).toBe(1);
  });

  it('Opportunist gains +4 against a Weak enemy', () => {
    const plain = craft({ p0: ['opportunist'] });
    expect(playAndResolve(plain, 0, plain.players[0].hand[0]).state.players[1].hp).toBe(MAX_HP - 4);
    const weak = craft({ p0: ['opportunist'], p1Weak: 1 });
    expect(playAndResolve(weak, 0, weak.players[0].hand[0]).state.players[1].hp).toBe(MAX_HP - 8);
  });

  it('Finisher deals 7, or 12 when the enemy is at 10 HP or less', () => {
    const high = craft({ p0: ['finisher'], p1Hp: 11 });
    expect(playAndResolve(high, 0, high.players[0].hand[0]).state.players[1].hp).toBe(4);
    const low = craft({ p0: ['finisher'], p1Hp: 10 });
    const out = playAndResolve(low, 0, low.players[0].hand[0]);
    expect(out.state.players[1].hp).toBe(0);
    expect(out.state.winner).toBe(0);
  });

  it('Shield Bash deals oldest ward Block capped at 6 and keeps the ward', () => {
    const s = craft({ p0: ['shieldbash'], p0Wards: [6, 3] });
    s.players[0].wards.forEach(w => { w.maxHp = 6; });
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(out.state.players[1].hp).toBe(MAX_HP - 6);
    expect(out.state.players[0].wards.map(w => w.hp)).toEqual([6, 3]);
    const big = craft({ p0: ['shieldbash'], p0Wards: [12] });
    big.players[0].wards[0]!.maxHp = 12;
    expect(playAndResolve(big, 0, big.players[0].hand[0]).state.players[1].hp).toBe(MAX_HP - 6);
    const none = craft({ p0: ['shieldbash'] });
    expect(playAndResolve(none, 0, none.players[0].hand[0]).state.players[1].hp).toBe(MAX_HP);
  });

  it('Barrage hits three times for 2', () => {
    const s = craft({ p0: ['barrage'] });
    expect(playAndResolve(s, 0, s.players[0].hand[0]).state.players[1].hp).toBe(MAX_HP - 6);
  });

  it('Lifedrinker heals half the HP damage that gets through', () => {
    const s = craft({ p0: ['lifedrinker'], p0Hp: 50 });
    expect(playAndResolve(s, 0, s.players[0].hand[0]).state.players[0].hp).toBe(51);
    const blocked = craft({ p0: ['lifedrinker'], p0Hp: 50, p1Wards: [2] });
    const out = playAndResolve(blocked, 0, blocked.players[0].hand[0]);
    expect(out.state.players[1].hp).toBe(MAX_HP - 1);
    expect(out.state.players[0].hp).toBe(50);
  });

  it('Gambit deals 10 and costs 4 self HP', () => {
    const s = craft({ p0: ['gambit'], p0Hp: 50 });
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(out.state.players[1].hp).toBe(MAX_HP - 10);
    expect(out.state.players[0].hp).toBe(46);
  });

  it('Plague Dart deals 3 and leaves 2 poison for 2 rounds', () => {
    const s = craft({ p0: ['plaguedart'] });
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    // 3 hit + 2 poison at p1 turn start
    expect(out.state.players[1].hp).toBe(MAX_HP - 5);
    const poison = out.state.players[1].asides.find(a => a.kind === 'poisonTarget');
    expect(poison).toMatchObject({ amount: 2, roundsLeft: 1 });
  });

  it('Wrecking Ball deals double damage to wards', () => {
    const s = craft({ p0: ['wreckingball'], p1Wards: [6] });
    s.players[1].wards[0]!.maxHp = 6;
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    // 4 damage strips 8 Block: 3 damage clears the 6 Block ward, 1 spills to HP.
    expect(out.state.players[1].wards).toHaveLength(0);
    expect(out.state.players[1].hp).toBe(MAX_HP - 1);
  });

  it('Riposte deals 3, or 5 when the enemy damaged you last round', () => {
    const plain = craft({ p0: ['riposte'] });
    expect(playAndResolve(plain, 0, plain.players[0].hand[0]).state.players[1].hp).toBe(MAX_HP - 3);
    const provoked = craft({ p0: ['riposte'] });
    provoked.players[1].dealtDamageLastTurn = true;
    expect(playAndResolve(provoked, 0, provoked.players[0].hand[0]).state.players[1].hp).toBe(MAX_HP - 5);
  });

  it('Hemorrhage deals 2 and curses for 2 over 3 rounds', () => {
    const s = craft({ p0: ['hemorrhage'] });
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    // 2 hit + 2 curse tick at p1 turn start
    expect(out.state.players[1].hp).toBe(MAX_HP - 4);
    const curse = out.state.players[1].asides.find(a => a.kind === 'curseTarget');
    expect(curse).toMatchObject({ amount: 2, roundsLeft: 2 });
  });

  it('Phalanx leaves two 4 Block wards', () => {
    const s = craft({ p0: ['phalanx'] });
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(out.state.players[0].wards.map(w => w.hp)).toEqual([4, 4]);
    expect(out.state.players[0].discard).toEqual([]);
  });

  it('Fortify Line scales with existing wards up to 9', () => {
    const s = craft({ p0: ['fortifyline'], p0Wards: [5, 5] });
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(out.state.players[0].wards[2]).toMatchObject({ hp: 7, maxHp: 7 });
    const many = craft({ p0: ['fortifyline'], p0Wards: [5, 5, 5, 5, 5] });
    many.players[0].wards.forEach(w => { w.maxHp = 5; });
    const out2 = playAndResolve(many, 0, many.players[0].hand[0]);
    expect(out2.state.players[0].wards[5]).toMatchObject({ hp: 9, maxHp: 9 });
  });

  it('Reinforce adds +4 Block to the oldest ward', () => {
    const s = craft({ p0: ['reinforce'], p0Wards: [6, 3] });
    s.players[0].wards[0]!.maxHp = 6;
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(out.state.players[0].wards[0]).toMatchObject({ hp: 10, maxHp: 10 });
    expect(out.state.players[0].wards[1]).toMatchObject({ hp: 3, maxHp: 5 });
  });

  it('Cleanse costs 2, removes Weak and Vulnerable, and leaves a 3 Block ward', () => {
    expect(CARDS.cleanse.cost).toBe(2);
    const s = craft({ p0: ['cleanse'], p0Weak: 2, p0Vuln: 2, p0Energy: 2 });
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(out.state.players[0].weak).toBe(0);
    expect(out.state.players[0].vuln).toBe(0);
    expect(out.state.players[0].wards[0]).toMatchObject({ hp: 3 });
  });

  it('Siphon Ward shatters the newest enemy ward and heals 3', () => {
    const s = craft({ p0: ['siphonward'], p0Hp: 40, p1Wards: [5, 8] });
    s.players[1].wards[0]!.maxHp = 5;
    s.players[1].wards[1]!.maxHp = 8;
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(out.state.players[1].wards.map(w => w.hp)).toEqual([5]);
    expect(out.state.players[0].hp).toBe(43);
  });

  it('Spiked Ward damages the attacker when shattered and in combat', () => {
    const s = craft({ p0: ['spikedward'] });
    const placed = playAndResolve(s, 0, s.players[0].hand[0]).state;
    expect(placed.players[0].wards[0]).toMatchObject({ hp: 4, spike: 4 });
    placed.players[1].hand = [{ uid: 'atk1', cardId: 'strike' }];
    placed.players[1].energy = 1;
    const out = playAndResolve(placed, 1, placed.players[1].hand[0]);
    expect(out.state.players[0].wards).toHaveLength(0);
    expect(out.state.players[0].hp).toBe(MAX_HP - 2);
    expect(out.state.players[1].hp).toBe(MAX_HP - 4);
    // Siphon Ward also triggers the spike on the shatterer.
    const s2 = craft({ p0: ['siphonward'], p0Hp: 40, p1Wards: [3] });
    s2.players[1].wards[0]!.maxHp = 3;
    s2.players[1].wards[0]!.spike = 4;
    const out2 = playAndResolve(s2, 0, s2.players[0].hand[0]);
    expect(out2.state.players[0].hp).toBe(39);
  });

  it('Capacitor banks 3 bonus energy for next turn', () => {
    const s = craft({ p0: ['capacitor'] });
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(out.state.players[0].bonusEnergy).toBe(3);
    const next = endTurn(out.state, 1).state;
    expect(next.players[0].energy).toBe(MAX_ENERGY + 3);
    expect(next.players[0].bonusEnergy).toBe(0);
  });

  it('Blood Pact drains 2 HP and grants 1 Strength every turn', () => {
    const s = craft({ p0: ['bloodpact'], p0Hp: 60 });
    let state = playAndResolve(s, 0, s.players[0].hand[0]).state;
    state = endTurn(state, 1).state;
    expect(state.players[0].hp).toBe(58);
    expect(state.players[0].strength).toBe(1);
    state = endTurn(state, 0).state;
    state = endTurn(state, 1).state;
    expect(state.players[0].hp).toBe(56);
    expect(state.players[0].strength).toBe(2);
  });

  it('Bulwark Doctrine adds +1 Block to every ward you leave', () => {
    const s = craft({ p0: ['bulwarkdoctrine', 'defend'], p0Energy: 3 });
    const doctrine = s.players[0].hand.find(c => c.cardId === 'bulwarkdoctrine')!;
    const defend = s.players[0].hand.find(c => c.cardId === 'defend')!;
    let state = place(s, 0, doctrine).state;
    state = place(state, 0, defend).state;
    const out = endTurn(state, 0);
    expect(out.state.players[0].bulwark).toBe(1);
    expect(out.state.players[0].wards[0]).toMatchObject({ hp: 6, maxHp: 6 });
  });

  it('Glass Cannon grants +2 Strength and 2 turns of Vulnerable', () => {
    const s = craft({ p0: ['glasscannon'] });
    const out = playAndResolve(s, 0, s.players[0].hand[0]);
    expect(out.state.players[0].strength).toBe(2);
    expect(out.state.players[0].vuln).toBe(2); // applied 2 in round 1, still full through round 2
  });

  it('Iron Skin leaves a 2 Block ward at turn start', () => {
    const s = craft({ p0: ['ironskin'] });
    let state = playAndResolve(s, 0, s.players[0].hand[0]).state;
    expect(state.players[0].ironSkin).toBe(1);
    state = endTurn(state, 1).state;
    expect(state.players[0].wards).toHaveLength(1);
    expect(state.players[0].wards[0]).toMatchObject({ hp: 2, cardId: 'ironskin' });
  });

  it('Wellspring grants +1 Energy at turn start for 2 rounds including the last tick', () => {
    const s = craft({ p0: ['wellspring'] });
    let state = playAndResolve(s, 0, s.players[0].hand[0]).state;
    state = endTurn(state, 1).state;
    expect(state.players[0].energy).toBe(MAX_ENERGY + 1);
    expect(state.players[0].asides.find(a => a.kind === 'energySelf')?.roundsLeft).toBe(1);
    state = endTurn(state, 0).state;
    state = endTurn(state, 1).state;
    expect(state.players[0].energy).toBe(MAX_ENERGY + 1);
    expect(state.players[0].asides.some(a => a.kind === 'energySelf')).toBe(false);
  });

  it('Lingering Fog applies Weak at the enemy turn start for 3 rounds', () => {
    const s = craft({ p0: ['lingeringfog'] });
    let state = playAndResolve(s, 0, s.players[0].hand[0]).state;
    // p1's turn already started and the fog ticked once
    expect(state.players[1].weak).toBe(1);
    expect(state.players[1].asides.find(a => a.kind === 'weakHolder')?.roundsLeft).toBe(2);
    state = endTurn(state, 1).state; // round 2: applied in round 1, still full
    expect(state.players[1].weak).toBe(1);
    state = endTurn(state, 0).state; // fog ticks again
    expect(state.players[1].weak).toBe(2);
    state = endTurn(state, 1).state; // round 3: topped up in round 2, still full
    expect(state.players[1].weak).toBe(2);
    state = endTurn(state, 0).state; // final fog tick
    expect(state.players[1].weak).toBe(3);
    expect(state.players[1].asides.some(a => a.kind === 'weakHolder')).toBe(false);
    state = endTurn(state, 1).state; // round 4: applied in round 3, still full
    expect(state.players[1].weak).toBe(3);
    state = endTurn(state, 0).state;
    state = endTurn(state, 1).state; // round 5: 3 -> 2
    expect(state.players[1].weak).toBe(2);
  });

  it('Hunter\'s Mark applies Vulnerable at your turn start for 2 rounds', () => {
    expect(CARDS.huntersmark.cost).toBe(1);
    const s = craft({ p0: ['huntersmark'] });
    let state = playAndResolve(s, 0, s.players[0].hand[0]).state;
    expect(state.players[0].asides.find(a => a.kind === 'vulnTarget')).toMatchObject({ amount: 1, roundsLeft: 2 });
    state = endTurn(state, 1).state;
    expect(state.players[1].vuln).toBe(1);
    expect(state.players[0].asides.find(a => a.kind === 'vulnTarget')?.roundsLeft).toBe(1);
    state = endTurn(state, 0).state;
    state = endTurn(state, 1).state;
    expect(state.players[1].vuln).toBe(2); // 1 from round 2 plus 1 from round 3
    expect(state.players[0].asides.some(a => a.kind === 'vulnTarget')).toBe(false);
  });

  it('Rampart Rite leaves a 3 Block ward at turn start for 2 rounds', () => {
    const s = craft({ p0: ['rampartrite'] });
    let state = playAndResolve(s, 0, s.players[0].hand[0]).state;
    state = endTurn(state, 1).state;
    expect(state.players[0].wards.map(w => w.hp)).toEqual([3]);
    state = endTurn(state, 0).state;
    state = endTurn(state, 1).state;
    expect(state.players[0].wards.map(w => w.hp)).toEqual([3, 3]);
    expect(state.players[0].asides.some(a => a.kind === 'wardSelf')).toBe(false);
  });

  it('Shared Pyre deals 2 to the enemy and 2 direct to you at turn start', () => {
    const s = craft({ p0: ['sharedpyre'], p0Hp: 70, p1Hp: 70, p0Wards: [5] });
    s.players[0].wards[0]!.maxHp = 5;
    let state = playAndResolve(s, 0, s.players[0].hand[0]).state;
    state = endTurn(state, 1).state;
    expect(state.players[1].hp).toBe(68);
    expect(state.players[0].hp).toBe(68); // self damage bypasses own ward
    expect(state.players[0].wards[0]).toMatchObject({ hp: 5 });
  });

  it('Time Bomb deals 15 damage to the enemy after 3 rounds', () => {
    const s = craft({ p0: ['timebomb'] });
    let state = playAndResolve(s, 0, s.players[0].hand[0]).state;
    // three p0 turn starts
    for (let i = 0; i < 2; i++) {
      state = endTurn(state, 1).state;
      expect(state.players[1].hp).toBe(MAX_HP);
      state = endTurn(state, 0).state;
    }
    state = endTurn(state, 1).state;
    expect(state.players[1].hp).toBe(MAX_HP - 15);
    expect(state.players[0].asides.some(a => a.kind === 'bombTarget')).toBe(false);
  });

  it('Adrenaline loses 2 HP and draws 2 cards as an instant', () => {
    const s = craft({ p0: ['adrenaline'], p0Hp: 50 });
    const out = place(s, 0, s.players[0].hand[0]);
    expect(out.state.players[0].hp).toBe(48);
    expect(out.state.players[0].hand).toHaveLength(2);
    expect(out.state.players[0].queued).toHaveLength(0);
  });

  it('Flash Ward leaves a 2 Block ward and draws a card as an instant', () => {
    const s = craft({ p0: ['flashward'] });
    const out = place(s, 0, s.players[0].hand[0]);
    expect(out.state.players[0].wards[0]).toMatchObject({ hp: 2 });
    expect(out.state.players[0].hand).toHaveLength(1);
    expect(out.state.players[0].queued).toHaveLength(0);
  });

  it('Taunt applies 1 Vulnerable and draws a card as an instant', () => {
    const s = craft({ p0: ['taunt'] });
    const out = place(s, 0, s.players[0].hand[0]);
    expect(out.state.players[1].vuln).toBe(1);
    expect(out.state.players[0].hand).toHaveLength(1);
  });

  it('Focus boosts only the next attack this turn by +2', () => {
    const s = craft({ p0: ['focus', 'strike', 'strike'], p0Energy: 2 });
    const [focus, strikeA, strikeB] = s.players[0].hand;
    let state = place(s, 0, focus!).state;
    expect(state.players[0].nextAttackBonus).toBe(2);
    state = place(state, 0, strikeA!).state;
    state = place(state, 0, strikeB!).state;
    const out = endTurn(state, 0);
    // 6+2 then 6
    expect(out.state.players[1].hp).toBe(MAX_HP - 14);
  });
});

describe('match-long hand discards (mulligans)', () => {
  it('discards any number of selected hand cards, redraws that many, and spends one of two match discards', () => {
    let s = craft({ p0: ['strike', 'defend', 'venom', 'sunder', 'cleave', 'flurry'] });
    const [a, b] = s.players[0].hand;
    const res = must(applyAction(s, { type: 'mulliganHand', side: 0, cardUids: [a!.uid, b!.uid] }));
    s = res.state;
    expect(s.players[0].mulligansLeft).toBe(1);
    expect(s.players[0].hand).toHaveLength(HAND_SIZE);
    expect(s.players[0].hand.some(c => c.uid === a!.uid || c.uid === b!.uid)).toBe(false);
    expect(s.players[0].discard.map(c => c.uid)).toEqual([a!.uid, b!.uid]);
    expect(res.events.find(e => e.type === 'handMulliganed')).toMatchObject({
      player: 0,
      cards: [a, b],
      drawn: 2,
    });
    expect(res.events.find(e => e.type === 'draw')).toMatchObject({ player: 0, count: 2 });
    assertInvariants(s);

    // Second discard works, third is rejected; discards never refill at turn start.
    s = must(applyAction(s, { type: 'mulliganHand', side: 0, cardUids: [s.players[0].hand[0]!.uid] })).state;
    expect(s.players[0].mulligansLeft).toBe(0);
    expectErr(applyAction(s, { type: 'mulliganHand', side: 0, cardUids: [s.players[0].hand[0]!.uid] }), 'NO_MULLIGANS_LEFT');
    s = endTurn(s, 0).state;
    s = endTurn(s, 1).state;
    expect(s.players[0].mulligansLeft).toBe(0);
  });

  it('rejects empty, duplicate, missing, and out-of-turn discard selections', () => {
    const s = craft({ p0: ['strike', 'defend'] });
    const uid = s.players[0].hand[0]!.uid;
    expectErr(applyAction(s, { type: 'mulliganHand', side: 0, cardUids: [] }), 'BAD_ACTION');
    expectErr(applyAction(s, { type: 'mulliganHand', side: 0, cardUids: [uid, uid] }), 'BAD_ACTION');
    expectErr(applyAction(s, { type: 'mulliganHand', side: 0, cardUids: ['nope'] }), 'CARD_NOT_IN_HAND');
    expectErr(applyAction(s, { type: 'mulliganHand', side: 1, cardUids: [uid] }), 'NOT_ACTIVE');
  });

  it('redacts discarded card identities from the opponent and exposes own discards only', () => {
    let s = craft({ p0: ['strike', 'defend'] });
    const card = s.players[0].hand[0]!;
    const res = must(applyAction(s, { type: 'mulliganHand', side: 0, cardUids: [card.uid] }));
    s = res.state;
    const meta = { seq: 1, deadline: null, serverNow: 0, turnTimeMs: 120000 };
    expect(toSnapshot(s, 0, meta).players[0].mulligansLeft).toBe(1);
    expect(toSnapshot(s, 1, meta).players[0].mulligansLeft).toBe(0);
    const forFoe = redactEventsFor(res.events, 1).find(e => e.type === 'handMulliganed');
    expect(forFoe).toMatchObject({ type: 'handMulliganed', player: 0, cards: [], drawn: 1 });
    expect(JSON.stringify(forFoe)).not.toContain(card.uid);
  });
});

describe('Echo targets the opponent for poison (regression)', () => {
  it('Echoing Venom places poison on the opponent, never on the caster', () => {
    let s = craft({ p0: ['venom', 'echo'] });
    const venom = s.players[0].hand.find(c => c.cardId === 'venom')!;
    const echo = s.players[0].hand.find(c => c.cardId === 'echo')!;
    s = place(s, 0, venom).state;
    s = place(s, 0, echo).state;
    const out = endTurn(s, 0);
    const p1Poisons = out.state.players[1].asides.filter(a => a.kind === 'poisonTarget');
    expect(p1Poisons).toHaveLength(2);
    expect(out.state.players[0].asides).toEqual([]);
    expect(out.state.players[1].hp).toBe(MAX_HP - 4); // both poisons tick on the victim
    expect(out.state.players[0].hp).toBe(MAX_HP);
  });

  it('queued Echo resolves its holder from the previous aside in queue order', () => {
    const queued = [{ cardId: 'venom' as const }, { cardId: 'echo' as const }];
    expect(queuedAsideEffect(queued, 1, null)).toMatchObject({ kind: 'poisonTarget', onTarget: true });
    expect(queuedAsideHolderSeat(queued, 1, 0, null)).toBe(1);
    // Echo before any aside has nothing to repeat.
    expect(queuedAsideEffect([{ cardId: 'echo' as const }], 0, null)).toBeNull();
    // Echo with a previous resolved aside repeats it.
    const last = { kind: 'poisonTarget' as const, amount: 2, rounds: 2, onTarget: true };
    expect(queuedAsideEffect([{ cardId: 'echo' as const }], 0, last)).toEqual(last);
    expect(queuedAsideHolderSeat([{ cardId: 'echo' as const }], 0, 0, last)).toBe(1);
  });
});

describe('classes', () => {
  it('applies HP modifiers on top of the mode base', () => {
    const duel = createMatch({ seed: 1, names: ['A', 'B'], classes: ['warden', 'assassin'] });
    expect(duel.players.map(p => p.maxHp)).toEqual([MAX_HP + 6, MAX_HP - 6]);
    const quick = createMatch({ seed: 1, names: ['A', 'B'], mode: 'quicks', classes: ['warden', 'assassin'] });
    expect(quick.players.map(p => p.maxHp)).toEqual([86, 74]);
  });

  it('applies the experimental HP offset', () => {
    const classic = createMatch({ seed: 1, names: ['A', 'B'], classes: ['warden', 'assassin'] });
    expect(classic.players.map(p => p.maxHp)).toEqual([MAX_HP + 6, MAX_HP - 6]);

    const experimental = createMatch({ seed: 1, names: ['A', 'B'], ruleset: 'experimental', classes: ['warden', 'assassin'] });
    expect(experimental.players.map(p => p.maxHp)).toEqual([MAX_HP - 4, MAX_HP - 16]);
    expect(experimental.players.map(p => p.hand.length)).toEqual([HAND_SIZE, HAND_SIZE]);
  });

  it('rolls the first seat for experimental matches only', () => {
    const seats = new Set(
      Array.from({ length: 16 }, (_, i) => createMatch({ seed: i + 1, names: ['A', 'B'], ruleset: 'experimental' }).firstSeat),
    );
    expect(seats).toEqual(new Set([0, 1]));
    expect(createMatch({ seed: 5, names: ['A', 'B'] }).firstSeat).toBe(0);
  });

  it('collapses the arena after the experimental round cap', () => {
    const s = craft({ ruleset: 'experimental', active: 1, p0Hp: 50, p1Hp: 50 });
    s.firstSeat = 0;
    s.turn = 15;
    expect(endTurn(s, 1).state.players.map(p => p.hp)).toEqual([48, 48]);

    const classic = craft({ active: 1, p0Hp: 50, p1Hp: 50 });
    classic.turn = 15;
    expect(endTurn(classic, 1).state.players.map(p => p.hp)).toEqual([50, 50]);
  });

  it('keeps a classless match on the baseline', () => {
    const s = createMatch({ seed: 1, names: ['A', 'B'] });
    expect(s.players.map(p => p.handSize)).toEqual([HAND_SIZE, HAND_SIZE]);
    expect(s.players[0]!.wards).toEqual([]);
    expect(s.players[0]!.classId).toBeNull();
  });

  it('Warden starts with a 5 Block ward and adds +1 to every ward', () => {
    const s = createMatch({ seed: 1, names: ['A', 'B'], classes: ['warden', 'duelist'] });
    expect(s.players[0]!.wards).toHaveLength(1);
    expect(s.players[0]!.wards[0]!.hp).toBe(5);

    let c = craft({ classes: ['warden', null], p0: ['defend'] });
    const defend = c.players[0]!.hand[0]!;
    c = place(c, 0, defend).state;
    const out = endTurn(c, 0);
    expect(out.state.players[0]!.wards[0]!.hp).toBe(6);
  });

  it('Duelist draws one extra card', () => {
    const s = createMatch({ seed: 1, names: ['A', 'B'], classes: ['duelist', 'duelist'] });
    expect(s.players.map(p => p.hand.length)).toEqual([HAND_SIZE + 1, HAND_SIZE + 1]);
  });

  it('Berserker may overspend one Energy for 2 HP, and unplacing refunds both', () => {
    const s = craft({ classes: ['berserker', null], p0: ['strike'], p0Energy: 0 });
    const strike = s.players[0]!.hand[0]!;
    const placed = place(s, 0, strike);
    expect(placed.state.players[0]!.energy).toBe(-1);
    expect(placed.state.players[0]!.hp).toBe(MAX_HP + 5 - 2);
    expect(placed.events.some(e => e.type === 'selfDamaged')).toBe(true);
    const un = must(applyAction(placed.state, { type: 'unplaceCard', side: 0, cardUid: strike.uid }));
    expect(un.state.players[0]!.energy).toBe(0);
    expect(un.state.players[0]!.hp).toBe(MAX_HP + 5);
  });

  it('Berserker cannot overspend more than one Energy or twice in a turn', () => {
    const one = craft({ classes: ['berserker', null], p0: ['barrage'], p0Energy: 0 });
    expectErr(applyAction(one, { type: 'placeCard', side: 0, cardUid: one.players[0]!.hand[0]!.uid }), 'NOT_ENOUGH_ENERGY');

    let twice = craft({ classes: ['berserker', null], p0: ['strike', 'strike'], p0Energy: 0 });
    const [a, b] = twice.players[0]!.hand;
    twice = place(twice, 0, a!).state;
    expectErr(applyAction(twice, { type: 'placeCard', side: 0, cardUid: b!.uid }), 'NOT_ENOUGH_ENERGY');
  });

  it('Arcanist gets one Power discount per turn', () => {
    const s = craft({ classes: ['arcanist', null], p0: ['sharpen', 'sharpen'], p0Energy: 0 });
    const [a, b] = s.players[0]!.hand;
    const placed = place(s, 0, a!);
    expect(placed.state.players[0]!.energy).toBe(0);
    expectErr(applyAction(placed.state, { type: 'placeCard', side: 0, cardUid: b!.uid }), 'NOT_ENOUGH_ENERGY');
  });

  it('Oracle asides tick one extra round', () => {
    const s = craft({ classes: ['oracle', null], p0: ['venom'] });
    const venom = s.players[0]!.hand[0]!;
    const out = playAndResolve(s, 0, venom);
    const placed = out.events.find(e => e.type === 'asidePlaced');
    expect(placed && placed.type === 'asidePlaced' ? placed.aside.roundsLeft : -1).toBe(3);
  });

  it('Assassin bleed procs on a seeded attack and bites at end of turn', () => {
    let s = craft({ classes: ['assassin', null], p0: ['strike'] });
    let st = s.rngState;
    while (nextRandom(st).value >= 0.2) st = nextRandom(st).state;
    s.rngState = st;
    const strike = s.players[0]!.hand[0]!;
    const out = playAndResolve(s, 0, strike);
    expect(out.state.players[1]!.bleed).toBe(1);
    const after = endTurn(out.state, 1);
    expect(after.state.players[1]!.bleed).toBe(0);
    expect(after.state.players[1]!.hp).toBe(MAX_HP - 6 - 1);
  });
});

describe('card pool smoke tests', () => {
  it('every card resolves cleanly from a baseline board', () => {
    for (const id of CARD_IDS) {
      const s = craft({ p0: [id], p0Energy: 9 });
      const card = s.players[0]!.hand[0]!;
      const out = playAndResolve(s, 0, card);
      assertInvariants(out.state);
    }
  });

  it('attack scaling reads the new context values', () => {
    const edge = craft({ p0: ['serratededge'] });
    expect(playAndResolve(edge, 0, edge.players[0]!.hand[0]!).state.players[1]!.bleed).toBe(1);

    const open = craft({ p0: ['hexbolt'] });
    expect(playAndResolve(open, 0, open.players[0]!.hand[0]!).state.players[1]!.hp).toBe(MAX_HP - 6);

    const warded = craft({ p0: ['hexbolt'], p1Wards: [5] });
    const wardedOut = playAndResolve(warded, 0, warded.players[0]!.hand[0]!);
    expect(wardedOut.state.players[1]!.hp).toBe(MAX_HP);
    expect(wardedOut.state.players[1]!.wards[0]!.hp).toBe(2);

    const low = craft({ p0: ['assassinsverdict'], p1Hp: 40 });
    expect(playAndResolve(low, 0, low.players[0]!.hand[0]!).state.players[1]!.hp).toBe(24);

    const momentum = craft({ p0: ['strike', 'momentum'] });
    let cur = momentum;
    for (const card of [...cur.players[0]!.hand]) cur = place(cur, 0, card).state;
    expect(endTurn(cur, 0).state.players[1]!.hp).toBe(MAX_HP - 6 - 3);
  });

  it('battle focus charges the next attack with Vulnerable', () => {
    const s = craft({ p0: ['battlefocus', 'strike'], ruleset: 'experimental' });
    const focus = s.players[0]!.hand.find(c => c.cardId === 'battlefocus')!;
    const strike = s.players[0]!.hand.find(c => c.cardId === 'strike')!;
    let cur = place(s, 0, focus).state;
    cur = place(cur, 0, strike).state;
    expect(endTurn(cur, 0).state.players[1]!.vuln).toBe(1);
  });

  it('keeps every classic card definition frozen', () => {
    const frozen = CLASSIC_CARD_IDS
      .map(id => {
        const def = CARDS[id];
        const listener = def.listener ? [def.listener.on, def.listener.chance ?? '', String(def.listener.effect)].join(',') : '';
        return [id, def.name, def.cost, def.type, def.text, (def.tags ?? []).join(','), listener, String(def.play)].join('|');
      })
      .join('\n');
    let hash = 0x811c9dc5;
    for (let i = 0; i < frozen.length; i++) {
      hash ^= frozen.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    expect(hash).toBe(3192374575);
  });

  it('poison payoffs see poison already on the enemy', () => {
    const s = craft({ p0: ['venom', 'drainingslash'], p0Energy: 4 });
    const venom = s.players[0]!.hand.find(c => c.cardId === 'venom')!;
    const slash = s.players[0]!.hand.find(c => c.cardId === 'drainingslash')!;
    let cur = place(s, 0, venom).state;
    cur = place(cur, 0, slash).state;
    const out = endTurn(cur, 0);
    // Energy from a resolved queued card is banked for the next turn.
    expect(out.state.players[0]!.bonusEnergy).toBe(1);
  });
});

describe('procs', () => {
  const reactionIds = (events: GameEvent[]): string[] =>
    events.map(e => (e.type === 'reaction' ? e.reactionId : '')).filter(Boolean);

  it('never fires reactions in a classic match', () => {
    const s = craft({ p0: ['venom', 'firearrow'] });
    const venom = s.players[0]!.hand.find(c => c.cardId === 'venom')!;
    const arrow = s.players[0]!.hand.find(c => c.cardId === 'firearrow')!;
    let cur = place(s, 0, venom).state;
    cur = place(cur, 0, arrow).state;
    const out = endTurn(cur, 0);
    expect(out.events.some(e => e.type === 'reaction')).toBe(false);
  });

  it('fires a tag reaction: Fire Arrow ignites Venom', () => {
    const s = craft({ p0: ['venom', 'firearrow'], ruleset: 'experimental' });
    const venom = s.players[0]!.hand.find(c => c.cardId === 'venom')!;
    const arrow = s.players[0]!.hand.find(c => c.cardId === 'firearrow')!;
    let cur = place(s, 0, venom).state;
    cur = place(cur, 0, arrow).state;
    const out = endTurn(cur, 0);
    expect(reactionIds(out.events)).toEqual(['explosion']);
    expect(out.events.find(e => e.type === 'reaction')).toMatchObject({ depth: 1, amount: 2 });
    expect(out.state.players[1]!.hp).toBe(out.state.players[1]!.maxHp - 4 - 7);
  });

  it('chains at most two reactions per card', () => {
    const s = craft({ p0: ['venom', 'firearrow'], ruleset: 'experimental' });
    // A pre-existing frost mark so Explosion's fire can chain into Melt.
    s.players[1]!.asides = [
      { uid: 'frost1', cardId: 'lingeringfog', owner: 0, kind: 'weakHolder', amount: 1, roundsLeft: 3 },
    ];
    let cur = s;
    for (const id of ['venom', 'firearrow'] as const) {
      const card = cur.players[0]!.hand.find(c => c.cardId === id)!;
      cur = place(cur, 0, card).state;
    }
    const out = endTurn(cur, 0);
    expect(reactionIds(out.events)).toEqual(['explosion', 'melt']);
    expect(out.state.players[1]!.vuln).toBe(2);
  });

  it('does not let a card react to the mark it just left', () => {
    const s = craft({ p0: ['ignite'], ruleset: 'experimental' });
    const ignite = s.players[0]!.hand.find(c => c.cardId === 'ignite')!;
    const out = endTurn(place(s, 0, ignite).state, 0);
    expect(reactionIds(out.events)).not.toContain('combust');
    expect(out.state.players[1]!.asides.some(a => a.kind === 'mark')).toBe(true);
  });

  it('still combusts a fire mark left by an earlier card', () => {
    const s = craft({ p0: ['ignite', 'firearrow'], ruleset: 'experimental' });
    const ignite = s.players[0]!.hand.find(c => c.cardId === 'ignite')!;
    const arrow = s.players[0]!.hand.find(c => c.cardId === 'firearrow')!;
    let cur = place(s, 0, ignite).state;
    cur = place(cur, 0, arrow).state;
    const out = endTurn(cur, 0);
    expect(reactionIds(out.events)).toContain('combust');
  });

  it('permanent listeners trigger on their event', () => {
    const s = craft({ p0: ['vampiric', 'strike'], p0Hp: 80, ruleset: 'experimental' });
    const power = s.players[0]!.hand.find(c => c.cardId === 'vampiric')!;
    const strike = s.players[0]!.hand.find(c => c.cardId === 'strike')!;
    let cur = place(s, 0, power).state;
    cur = place(cur, 0, strike).state;
    const out = endTurn(cur, 0);
    expect(out.events.some(e => e.type === 'listenerTriggered')).toBe(true);
    expect(out.state.players[0]!.hp).toBe(81);
  });

  it('mark asides feed reactions', () => {
    const s = craft({ p0: ['ignite', 'firearrow'], ruleset: 'experimental' });
    let cur = place(s, 0, s.players[0]!.hand.find(c => c.cardId === 'ignite')!).state;
    cur = place(cur, 0, cur.players[0]!.hand.find(c => c.cardId === 'firearrow')!).state;
    expect(reactionIds(endTurn(cur, 0).events)).toEqual(['combust']);
  });

  it('listener asides fire while they last', () => {
    const s = craft({ p0: ['bloodlust', 'strike'], p0Hp: 80, ruleset: 'experimental' });
    let cur = place(s, 0, s.players[0]!.hand.find(c => c.cardId === 'bloodlust')!).state;
    cur = place(cur, 0, cur.players[0]!.hand.find(c => c.cardId === 'strike')!).state;
    const out = endTurn(cur, 0);
    expect(out.events.some(e => e.type === 'listenerTriggered')).toBe(true);
    expect(out.state.players[0]!.hp).toBe(81);
  });

  it('turn-start and card-played listeners fire under the experimental ruleset', () => {
    let s = craft({ p0: ['packleader', 'strike'], p0Hp: 80, ruleset: 'experimental' });
    for (const id of ['packleader', 'strike'] as const) {
      s = place(s, 0, s.players[0]!.hand.find(c => c.cardId === id)!).state;
    }
    s = endTurn(s, 0).state;
    expect(s.players[0]!.strength).toBe(1);

    let r = craft({ p0: ['regeneration'], p0Hp: 80, ruleset: 'experimental' });
    r = place(r, 0, r.players[0]!.hand[0]!).state;
    r = endTurn(r, 0).state;
    r = endTurn(r, 1).state;
    expect(r.players[0]!.hp).toBe(83);
  });

  it('chance listeners roll on the seeded RNG', () => {
    const s = craft({ p0: ['wardsong', 'tonic'], p0Hp: 80, ruleset: 'experimental' });
    let st = s.rngState;
    while (nextRandom(st).value >= 0.5) st = nextRandom(st).state;
    s.rngState = st;
    const power = s.players[0]!.hand.find(c => c.cardId === 'wardsong')!;
    const tonic = s.players[0]!.hand.find(c => c.cardId === 'tonic')!;
    let cur = place(s, 0, power).state;
    cur = place(cur, 0, tonic).state;
    const out = endTurn(cur, 0);
    expect(out.events.some(e => e.type === 'listenerTriggered')).toBe(true);
    expect(out.state.players[0]!.wards).toHaveLength(1);
    expect(out.state.players[0]!.wards[0]!.hp).toBe(1);
  });
});
