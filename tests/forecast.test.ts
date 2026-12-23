import { describe, expect, it } from 'vitest';

import { CARDS, HAND_SIZE, MAX_HP } from '../shared/cards';
import { forecastQueue } from '../client/forecast';
import { applyAction, createMatch } from '../shared/engine';
import { toSnapshot } from '../shared/view';
import type { GameState, PlayerIndex } from '../shared/types';

/**
 * Property test requested for the damage preview: play a random legal hand
 * 50 times and verify the forecast (computed from the snapshot alone, as the
 * client does) matches the actual HP changes of BOTH players when the same
 * queue really resolves on the server state.
 *
 * Deterministic PRNG (mulberry32) so failures reproduce exactly.
 */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = a;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function must(result: ReturnType<typeof applyAction>): GameState {
  if (!result.ok) throw new Error(`expected ok, got ${result.code}: ${result.message}`);
  return result.state;
}

/** For a snapshot-unsafe state (full draw piles), snapshot is what the client forecasts from. */
function snapshotOf(state: GameState, viewer: PlayerIndex) {
  return toSnapshot(state, viewer, { seq: 1, deadline: null, serverNow: 0, turnTimeMs: 120000 });
}

describe('forecast vs actual resolution (50 random hands)', () => {
  it('predicts both players HP after resolution for 50 random queued hands', () => {
    const rng = mulberry32(0xc0ffee);
    let queueCount = 0;

    for (let trial = 0; trial < 50; trial++) {
      // Vary match seed, statuses and wards so buffs/debuffs/thorns all occur.
      const seed = 1000 + trial * 7919;
      let s = createMatch({ seed, names: ['ForecastA', 'ForecastB'] });
      const actor: PlayerIndex = trial % 2 === 0 ? 0 : 1;
      const foe: PlayerIndex = actor === 0 ? 1 : 0;
      s.active = actor;
      // lastAside is own-seat snapshot data needed by Echo; seed it sometimes.
      if (trial % 5 === 0) {
        s.players[actor].lastAside = { kind: 'poisonTarget', amount: 2, rounds: 2, onTarget: true };
      }
      if (trial % 3 === 0) {
        s.players[foe].asides.push({
          uid: `thorn-${trial}`, cardId: 'thornbond', owner: foe, kind: 'thornsSelf', amount: 1, roundsLeft: 3,
        });
      }
      // Random affordable queue: shuffle hand copy, place while energy allows.
      const hand = [...s.players[actor].hand];
      for (let i = hand.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [hand[i], hand[j]] = [hand[j]!, hand[i]!];
      }
      s.players[actor].energy = s.players[actor].maxEnergy;
      for (const card of hand) {
        if (rng() < 0.35) continue;
        const res = applyAction(s, { type: 'placeCard', side: actor, cardUid: card.uid });
        if (res.ok) s = res.state;
      }
      queueCount += s.players[actor].queued.length;

      const foeHpBefore = s.players[foe].hp;
      const selfHpBefore = s.players[actor].hp;
      const snap = snapshotOf(s, actor);

      // 1) Client forecast from snapshot alone.
      const fc = forecastQueue(snap);

      // 2) Authoritative End Turn on the real state: resolves the queue,
      // discards the hand, ticks own statuses and begins the foe's turn
      // (including the foe's turn-start aside ticks).
      const endRes = applyAction(s, { type: 'endTurn', side: actor });
      if (!endRes.ok) throw new Error(`endTurn rejected: ${endRes.code}`);
      const resolved = endRes.state;

      expect(fc.foeHpAfter, `trial ${trial} foe hp`).toBe(resolved.players[foe].hp);
      expect(fc.selfHpAfter, `trial ${trial} self hp`).toBe(resolved.players[actor].hp);
      expect(fc.hpLoss).toBe(Math.max(0, foeHpBefore - fc.foeHpAfter));
      expect(fc.selfLoss).toBeGreaterThanOrEqual(0);
      expect(fc.selfHpAfter).toBeLessThanOrEqual(resolved.players[actor].maxHp);
      expect(fc.foeHpAfter).toBeLessThanOrEqual(resolved.players[foe].maxHp);

      expect(fc.selfStatus).toEqual({
        strength: resolved.players[actor].strength,
        vuln: resolved.players[actor].vuln,
        weak: resolved.players[actor].weak,
      });
      expect(fc.foeStatus).toEqual({
        strength: resolved.players[foe].strength,
        vuln: resolved.players[foe].vuln,
        weak: resolved.players[foe].weak,
      });

      expect(fc.lethal).toBe(resolved.players[foe].hp <= 0);
      expect(fc.selfLethal).toBe(resolved.players[actor].hp <= 0);
      expect(fc.winner).toBe(resolved.winner);

      // Absorbed (ward hits) matches the authoritative events.
      const truthAbsorbed = endRes.events.reduce((n, e) => n + (e.type === 'wardHit' ? e.absorbed : 0), 0);
      expect(fc.absorbed).toBe(truthAbsorbed);
      void selfHpBefore;
      void HAND_SIZE;
      void CARDS;
    }
    // Sanity: the 50 trials actually queued cards (not all empty queues).
    expect(queueCount).toBeGreaterThan(50);
  });

  it('reflects instant self-damage and forecasts queued healing', () => {
    let s = createMatch({ seed: 42, names: ['A', 'B'] });
    s.firstSeat = 0;
    s.active = 0;
    s.players[0].hp = 40;
    s.players[0].hand = [{ uid: 'bl1', cardId: 'bloodletting' }, { uid: 's1', cardId: 'strike' }];
    s.players[0].draw = [];
    s = must(applyAction(s, { type: 'placeCard', side: 0, cardUid: 'bl1' }));
    expect(s.players[0].hp).toBe(37); // Bloodletting is instant
    s = must(applyAction(s, { type: 'placeCard', side: 0, cardUid: 's1' }));
    const fc = forecastQueue(snapshotOf(s, 0));
    expect(fc.selfLoss).toBe(0);
    expect(fc.selfHpAfter).toBe(37);
    expect(fc.hpLoss).toBe(6); // Strike
    expect(fc.foeHpAfter).toBe(MAX_HP - 6);

    let s2 = createMatch({ seed: 42, names: ['A', 'B'] });
    s2.players[0].hp = 40;
    s2.players[0].hand = [{ uid: 't1', cardId: 'tonic' }];
    s2 = must(applyAction(s2, { type: 'placeCard', side: 0, cardUid: 't1' }));
    const fc2 = forecastQueue(snapshotOf(s2, 0));
    expect(fc2.selfHpAfter).toBe(45);
    expect(fc2.selfLoss).toBe(0);
  });

  it('accounts for Focus, Glass Cannon strength, Riposte and self-status ticks', () => {
    let s = createMatch({ seed: 142, names: ['A', 'B'] });
    s.firstSeat = 0;
    s.active = 0;
    s.players[0].hand = [
      { uid: 'fc1', cardId: 'focus' },
      { uid: 'gc1', cardId: 'glasscannon' },
      { uid: 'st1', cardId: 'strike' },
      { uid: 'rp1', cardId: 'riposte' },
    ];
    s.players[0].draw = [];
    s.players[1].dealtDamageLastTurn = true;
    s.players[0].energy = 4;
    for (const uid of ['fc1', 'gc1', 'st1', 'rp1']) {
      s = must(applyAction(s, { type: 'placeCard', side: 0, cardUid: uid }));
    }
    const fc = forecastQueue(snapshotOf(s, 0));
    // Strike: 6 + 2 Strength + 2 Focus = 10. Riposte: 3 + 2 Strength + 2 reactive = 7.
    expect(fc.foeHpAfter).toBe(MAX_HP - 10 - 7);
    // Glass Cannon applied 2 Vulnerable in round 1; still full after my end turn.
    expect(fc.selfStatus).toEqual({ strength: 2, vuln: 2, weak: 0 });
    expect(fc.foeStatus).toEqual({ strength: 0, vuln: 0, weak: 0 });
    const resolved = must(applyAction(s, { type: 'endTurn', side: 0 }));
    expect(resolved.players[1].hp).toBe(fc.foeHpAfter);
    expect(resolved.players[0].strength).toBe(2);
    expect(resolved.players[0].vuln).toBe(2);
  });

  it('uses ward state for Shield Bash and Wrecking Ball in the preview', () => {
    let s = createMatch({ seed: 143, names: ['A', 'B'] });
    s.firstSeat = 0;
    s.active = 0;
    s.players[0].hand = [
      { uid: 'sb1', cardId: 'shieldbash' },
      { uid: 'wb1', cardId: 'wreckingball' },
    ];
    s.players[0].draw = [];
    s.players[0].energy = 4;
    s.players[0].wards = [{ uid: 'w0', cardId: 'defend', hp: 6, maxHp: 6 }];
    s.players[1].wards = [{ uid: 'w1', cardId: 'defend', hp: 10, maxHp: 10 }];
    s = must(applyAction(s, { type: 'placeCard', side: 0, cardUid: 'sb1' }));
    s = must(applyAction(s, { type: 'placeCard', side: 0, cardUid: 'wb1' }));
    const fc = forecastQueue(snapshotOf(s, 0));
    // Shield Bash: 6 absorbed by foe ward (10 -> 4). Wrecking Ball: 4 damage
    // strips the remaining 4 Block (2 damage) and leaves 2 for HP.
    expect(fc.foeHpAfter).toBe(MAX_HP - 2);
    expect(fc.absorbed).toBe(8);
    expect(fc.selfHpAfter).toBe(MAX_HP);
    const resolved = must(applyAction(s, { type: 'endTurn', side: 0 }));
    expect(resolved.players[1].hp).toBe(fc.foeHpAfter);
    expect(resolved.players[1].wards).toHaveLength(0);
  });

  it('includes Spiked Ward reflection and Siphon Ward healing in the preview', () => {
    let s = createMatch({ seed: 144, names: ['A', 'B'] });
    s.firstSeat = 0;
    s.active = 0;
    s.players[0].hand = [{ uid: 'st1', cardId: 'strike' }];
    s.players[0].draw = [];
    s.players[1].wards = [{ uid: 'sp1', cardId: 'spikedward', hp: 4, maxHp: 4, spike: 4 }];
    s = must(applyAction(s, { type: 'placeCard', side: 0, cardUid: 'st1' }));
    const fc = forecastQueue(snapshotOf(s, 0));
    // Strike 6: 4 absorbed, 2 to HP, spike 4 back to me.
    expect(fc.foeHpAfter).toBe(MAX_HP - 2);
    expect(fc.selfHpAfter).toBe(MAX_HP - 4);
    expect(fc.absorbed).toBe(4);
    const resolved = must(applyAction(s, { type: 'endTurn', side: 0 }));
    expect(resolved.players[1].hp).toBe(fc.foeHpAfter);
    expect(resolved.players[0].hp).toBe(fc.selfHpAfter);

    let s2 = createMatch({ seed: 145, names: ['A', 'B'] });
    s2.firstSeat = 0;
    s2.active = 0;
    s2.players[0].hp = 40;
    s2.players[0].hand = [{ uid: 'sw1', cardId: 'siphonward' }];
    s2.players[0].draw = [];
    s2.players[1].wards = [
      { uid: 'ew1', cardId: 'defend', hp: 5, maxHp: 5 },
      { uid: 'ew2', cardId: 'defend', hp: 8, maxHp: 8 },
    ];
    s2 = must(applyAction(s2, { type: 'placeCard', side: 0, cardUid: 'sw1' }));
    const fc2 = forecastQueue(snapshotOf(s2, 0));
    expect(fc2.selfHpAfter).toBe(43);
    expect(fc2.foeHpAfter).toBe(MAX_HP);
    const resolved2 = must(applyAction(s2, { type: 'endTurn', side: 0 }));
    expect(resolved2.players[0].hp).toBe(43);
    expect(resolved2.players[1].wards.map(w => w.hp)).toEqual([5]);
  });

  it('includes opponent turn-start Pyre, Time Bomb, Blood Pact and Lingering Fog', () => {
    let s = createMatch({ seed: 146, names: ['A', 'B'] });
    s.firstSeat = 0;
    s.active = 0;
    s.players[0].hp = 70;
    s.players[1].hp = 70;
    s.players[0].hand = [{ uid: 'lf1', cardId: 'lingeringfog' }];
    s.players[0].draw = [];
    s.players[1].bloodPact = 1;
    s.players[1].asides = [
      { uid: 'bomb1', cardId: 'timebomb', owner: 1, kind: 'bombTarget', amount: 15, roundsLeft: 1 },
      { uid: 'pyre1', cardId: 'sharedpyre', owner: 1, kind: 'pyreBoth', amount: 2, roundsLeft: 2 },
    ];
    s = must(applyAction(s, { type: 'placeCard', side: 0, cardUid: 'lf1' }));
    const fc = forecastQueue(snapshotOf(s, 0));
    // Foe turn start: bomb hits me for 15, pyre hits both for 2, blood pact
    // drains foe for 2, and Lingering Fog applies 1 Weak to the foe.
    expect(fc.selfHpAfter).toBe(70 - 15 - 2);
    expect(fc.foeHpAfter).toBe(70 - 2 - 2);
    expect(fc.foeStatus).toEqual({ strength: 1, vuln: 0, weak: 1 });
    expect(fc.selfStatus).toEqual({ strength: 0, vuln: 0, weak: 0 });
    const resolved = must(applyAction(s, { type: 'endTurn', side: 0 }));
    expect(resolved.players[0].hp).toBe(fc.selfHpAfter);
    expect(resolved.players[1].hp).toBe(fc.foeHpAfter);
    expect(resolved.players[1].weak).toBe(1);
  });

  it('includes Bulwark Doctrine wards and Cleanse in the preview', () => {
    let s = createMatch({ seed: 147, names: ['A', 'B'] });
    s.firstSeat = 0;
    s.active = 0;
    s.players[0].hand = [
      { uid: 'bd1', cardId: 'bulwarkdoctrine' },
      { uid: 'df1', cardId: 'defend' },
      { uid: 'st1', cardId: 'strike' },
    ];
    s.players[0].draw = [];
    s.players[0].energy = 4;
    for (const uid of ['bd1', 'df1', 'st1']) {
      s = must(applyAction(s, { type: 'placeCard', side: 0, cardUid: uid }));
    }
    const fc = forecastQueue(snapshotOf(s, 0));
    expect(fc.foeHpAfter).toBe(MAX_HP - 6);
    expect(fc.absorbed).toBe(0);
    const resolved = must(applyAction(s, { type: 'endTurn', side: 0 }));
    expect(resolved.players[0].wards[0]).toMatchObject({ hp: 6, maxHp: 6 });
    expect(resolved.players[1].hp).toBe(MAX_HP - 6);

    let s2 = createMatch({ seed: 148, names: ['A', 'B'] });
    s2.firstSeat = 0;
    s2.active = 0;
    s2.players[0].weak = 2;
    s2.players[0].vuln = 2;
    s2.players[0].energy = 4;
    s2.players[0].hand = [
      { uid: 'cl1', cardId: 'cleanse' },
      { uid: 'st1', cardId: 'strike' },
    ];
    s2.players[0].draw = [];
    s2 = must(applyAction(s2, { type: 'placeCard', side: 0, cardUid: 'cl1' }));
    s2 = must(applyAction(s2, { type: 'placeCard', side: 0, cardUid: 'st1' }));
    const fc2 = forecastQueue(snapshotOf(s2, 0));
    expect(fc2.selfStatus).toEqual({ strength: 0, vuln: 0, weak: 0 });
    expect(fc2.foeHpAfter).toBe(MAX_HP - 6);
    const resolved2 = must(applyAction(s2, { type: 'endTurn', side: 0 }));
    expect(resolved2.players[0].weak).toBe(0);
    expect(resolved2.players[0].vuln).toBe(0);
    expect(resolved2.players[0].wards[0]).toMatchObject({ hp: 3 });
    expect(resolved2.players[1].hp).toBe(MAX_HP - 6);
  });

  it('Echo repeats a new aside kind in the preview', () => {
    let s = createMatch({ seed: 149, names: ['A', 'B'] });
    s.firstSeat = 0;
    s.active = 0;
    s.players[0].energy = 4;
    s.players[0].hand = [
      { uid: 'lf1', cardId: 'lingeringfog' },
      { uid: 'ec1', cardId: 'echo' },
    ];
    s.players[0].draw = [];
    s = must(applyAction(s, { type: 'placeCard', side: 0, cardUid: 'lf1' }));
    s = must(applyAction(s, { type: 'placeCard', side: 0, cardUid: 'ec1' }));
    const fc = forecastQueue(snapshotOf(s, 0));
    // Both fog asides tick at the foe's turn start, applying 2 Weak.
    expect(fc.foeStatus).toEqual({ strength: 0, vuln: 0, weak: 2 });
    const resolved = must(applyAction(s, { type: 'endTurn', side: 0 }));
    expect(resolved.players[1].weak).toBe(2);
    expect(resolved.players[1].asides.filter(a => a.kind === 'weakHolder')).toHaveLength(2);
  });

  it('includes foe turn-start poison ticks and queued Weak/Strength/Vulnerable', () => {
    let s = createMatch({ seed: 99, names: ['A', 'B'] });
    s.firstSeat = 0;
    s.active = 0;
    s.players[0].energy = 4;
    s.players[0].weak = 1;
    s.players[1].vuln = 1;
    s.players[0].hand = [
      { uid: 'v1', cardId: 'venom' },
      { uid: 'sh1', cardId: 'sharpen' },
      { uid: 'st1', cardId: 'strike' },
    ];
    s.players[0].draw = [];
    for (const uid of ['v1', 'sh1', 'st1']) {
      s = must(applyAction(s, { type: 'placeCard', side: 0, cardUid: uid }));
    }
    const fc = forecastQueue(snapshotOf(s, 0));
    // Strike: (6 + 2 Strength) halved by Weak = 4, then 1.5x vs Vulnerable = 6.
    // Venom's poison ticks at the foe's turn start for 2 in the same End Turn.
    expect(fc.foeHpAfter).toBe(MAX_HP - 6 - 2);
    expect(fc.hpLoss).toBe(8);
    expect(fc.selfStatus).toEqual({ strength: 2, vuln: 0, weak: 1 });
    expect(fc.foeStatus).toEqual({ strength: 0, vuln: 1, weak: 0 });

    const resolved = must(applyAction(s, { type: 'endTurn', side: 0 }));
    expect(resolved.players[1].hp).toBe(fc.foeHpAfter);
    expect(resolved.players[0].strength).toBe(2);
    expect(resolved.players[0].weak).toBe(1);
    expect(resolved.players[1].vuln).toBe(1);
  });
});
