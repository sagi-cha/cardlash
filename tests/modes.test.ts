import { describe, expect, it } from 'vitest';

import { CARDS, DECK_SIZE, CLASSIC_STARTER_DECK } from '../shared/cards';
import { CLASS_CARDS } from '../shared/classes';
import { applyAction, createDraftMatch, createMatch } from '../shared/engine';
import {
  EXPERIMENTAL_EXCLUDED,
  EXPERIMENTAL_POOL,
  buildExperimentalDuelDeck,
  buildExperimentalQuickDeck,
  classCardsFor,
} from '../shared/pools';
import {
  DRAFT_DECK_SIZE,
  DRAFT_OFFER_SIZE,
  DRAFT_PICKS_PER_ROUND,
  DRAFT_ROUNDS,
  GAME_MODES,
  MODE_INFO,
  QUICK_DECK_SIZE,
  buildQuickDeck,
  dealDraftOffer,
  quickTypeQuotas,
} from '../shared/modes';
import { toSnapshot } from '../shared/view';
import type { CardType, GameMode } from '../shared/types';

function typeCounts(deck: readonly string[]): Record<CardType, number> {
  const counts: Record<CardType, number> = { attack: 0, skill: 0, power: 0, aside: 0, instant: 0 };
  for (const id of deck) counts[CARDS[id as keyof typeof CARDS].type] += 1;
  return counts;
}

describe('game modes', () => {
  it('defines three modes with names, short descriptions and timers', () => {
    expect(GAME_MODES).toEqual(['quicks', 'duels', 'drafts']);
    expect(MODE_INFO.quicks.name).toBe('Quick play');
    expect(MODE_INFO.duels.name).toBe('Duels');
    expect(MODE_INFO.drafts.name).toBe('Drafts');
    for (const mode of GAME_MODES) {
      const words = MODE_INFO[mode].description.trim().split(/\s+/);
      expect(words.length).toBeGreaterThanOrEqual(5);
      expect(words.length).toBeLessThanOrEqual(10);
    }
    expect(MODE_INFO.quicks.turnTimeMs).toBe(90_000);
    expect(MODE_INFO.duels.turnTimeMs).toBe(120_000);
  });

  it('gives quick-play an attack-heavy 32-card mix', () => {
    const quotas = quickTypeQuotas();
    const total = Object.values(quotas).reduce((a, b) => a + b, 0);
    expect(total).toBe(QUICK_DECK_SIZE);
    for (const type of Object.keys(quotas) as CardType[]) {
      expect(quotas[type]).toBeGreaterThanOrEqual(1);
    }
    expect(quotas.attack).toBeGreaterThanOrEqual(QUICK_DECK_SIZE / 2);
    for (const type of Object.keys(quotas) as CardType[]) {
      if (type !== 'attack') expect(quotas.attack).toBeGreaterThan(quotas[type]);
    }
  });

  it('builds an attack-heavy random 32-card quick deck from the full deck copies', () => {
    const quotas = quickTypeQuotas();
    const seen = new Set<string>();
    for (const seed of [1, 2, 3, 42, 999, 123456]) {
      const deck = buildQuickDeck(seed);
      seen.add(deck.join(','));
      expect(deck).toHaveLength(QUICK_DECK_SIZE);
      expect(typeCounts(deck)).toEqual(quotas);
      // No card may appear more often than it does in the full deck.
      for (const id of new Set(deck)) {
        const inQuick = deck.filter(c => c === id).length;
        const inFull = CLASSIC_STARTER_DECK.filter(c => c === id).length;
        expect(inQuick).toBeLessThanOrEqual(inFull);
      }
    }
    expect(seen.size).toBeGreaterThan(1);
    // Deterministic for the same seed.
    expect(buildQuickDeck(42)).toEqual(buildQuickDeck(42));
  });

  it('deals draft offers of 9 unique cards and avoids repeating a previous offer', () => {
    const offer = dealDraftOffer([], 7);
    expect(offer).toHaveLength(DRAFT_OFFER_SIZE);
    expect(new Set(offer).size).toBe(DRAFT_OFFER_SIZE);
    const previous = 7;
    const next = dealDraftOffer([previous], 8);
    expect(next).toHaveLength(DRAFT_OFFER_SIZE);
    expect([...next].sort()).not.toEqual([...dealDraftOffer([], previous)].sort());
    expect([...dealDraftOffer([previous], 8)].sort()).toEqual([...next].sort());
  });

  it('never offers a card more often than it appears in the full deck', () => {
    const seeds = Array.from({ length: DRAFT_ROUNDS }, (_, i) => 1000 + i);
    const offered = new Map<string, number>();
    for (let round = 0; round < DRAFT_ROUNDS; round++) {
      const offer = dealDraftOffer(seeds.slice(0, round), seeds[round]!);
      expect(offer).toHaveLength(DRAFT_OFFER_SIZE);
      expect(new Set(offer).size).toBe(DRAFT_OFFER_SIZE);
      for (const id of offer) offered.set(id, (offered.get(id) ?? 0) + 1);
    }
    const deckCounts = new Map<string, number>();
    for (const id of CLASSIC_STARTER_DECK) deckCounts.set(id, (deckCounts.get(id) ?? 0) + 1);
    for (const [id, count] of offered) {
      expect(count).toBeLessThanOrEqual(deckCounts.get(id) ?? 0);
    }
  });

  it('creates a 32-card draft match from the drafted decks', () => {
    const deck: string[] = [];
    for (let round = 0; round < DRAFT_ROUNDS; round++) {
      deck.push(...dealDraftOffer([], 100 + round).slice(0, DRAFT_PICKS_PER_ROUND));
    }
    expect(deck).toHaveLength(DRAFT_DECK_SIZE);
    expect(DRAFT_DECK_SIZE).toBe(32);
    expect(DRAFT_PICKS_PER_ROUND).toBe(4);
    expect(DRAFT_ROUNDS).toBe(8);
    const state = createDraftMatch({
      seed: 5,
      names: ['A', 'B'],
      decks: [deck as never, [...deck].reverse() as never],
      firstRound: true,
    });
    expect(state.mode).toBe('drafts');
    expect(state.planning).toBe(true);
    const totalPerSeat = state.players.map(p => p.hand.length + p.draw.length + p.discard.length);
    expect(totalPerSeat).toEqual([32, 32]);
  });

  it('defaults createMatch to Duels with the 83-card starter deck and labels mode in snapshots', () => {
    const duel = createMatch({ seed: 11, names: ['A', 'B'] });
    expect(duel.mode).toBe('duels');
    expect(duel.players[0].hand.length + duel.players[0].draw.length).toBe(DECK_SIZE);
    expect(toSnapshot(duel, 0, { seq: 1, deadline: null, serverNow: 0, turnTimeMs: 120_000 }).mode).toBe('duels');

    const quick = createMatch({ seed: 11, names: ['A', 'B'], mode: 'quicks' });
    expect(quick.mode).toBe('quicks');
    expect(quick.players[1].hand.length + quick.players[1].draw.length).toBe(QUICK_DECK_SIZE);
    expect(toSnapshot(quick, 1, { seq: 1, deadline: null, serverNow: 0, turnTimeMs: 90_000 })).toMatchObject({
      mode: 'quicks',
      turnTimeMs: 90_000,
    });
  });

  it('gives Duels 100 HP and Quick play / Drafts 80 HP', () => {
    expect(createMatch({ seed: 1, names: ['A', 'B'] }).players.map(p => p.maxHp)).toEqual([100, 100]);
    expect(createMatch({ seed: 1, names: ['A', 'B'], mode: 'quicks' }).players.map(p => p.maxHp)).toEqual([80, 80]);
    expect(createDraftMatch({ seed: 1, names: ['A', 'B'], decks: [[], []] }).players.map(p => p.maxHp)).toEqual([80, 80]);
  });

  it('quick decks still allow a full turn of play', () => {
    const state = createMatch({ seed: 77, names: ['A', 'B'], mode: 'quicks', firstRound: false });
    const card = state.players[0].hand.find(c => CARDS[c.cardId].cost <= 4);
    expect(card).toBeDefined();
    const result = applyAction(state, { type: 'placeCard', side: 0, cardUid: card!.uid });
    expect(result.ok).toBe(true);
  });
});

describe('experimental pool', () => {
  it('is exactly 150 unique global cards, without class cards or excluded variants', () => {
    expect(EXPERIMENTAL_POOL).toHaveLength(150);
    expect(new Set(EXPERIMENTAL_POOL).size).toBe(150);
    const classCards = new Set(Object.values(CLASS_CARDS).flat());
    for (const id of EXPERIMENTAL_POOL) {
      expect(CARDS[id]).toBeDefined();
      expect(classCards.has(id)).toBe(false);
      expect(EXPERIMENTAL_EXCLUDED).not.toContain(id);
    }
  });

  it('deals 4 of a class card, deterministically and per class', () => {
    const warden = classCardsFor('warden', 42);
    expect(warden).toHaveLength(4);
    expect(new Set(warden).size).toBe(4);
    expect(warden).toEqual(classCardsFor('warden', 42));
    for (const id of warden) expect(CLASS_CARDS.warden).toContain(id);
    expect(classCardsFor('assassin', 42)).not.toEqual(warden);
  });

  it('builds a 32-card experimental quick deck with the class cards and the mode quotas', () => {
    const quotas = quickTypeQuotas();
    for (const seed of [1, 42, 999]) {
      const deck = buildExperimentalQuickDeck(seed, 'warden');
      expect(deck).toHaveLength(QUICK_DECK_SIZE);
      expect(typeCounts(deck)).toEqual(quotas);
      for (const id of classCardsFor('warden', seed)) expect(deck).toContain(id);
    }
    expect(buildExperimentalQuickDeck(42, 'warden')).toEqual(buildExperimentalQuickDeck(42, 'warden'));
  });

  it('builds a Duels deck from the whole pool plus the class cards', () => {
    const deck = buildExperimentalDuelDeck(42, 'assassin');
    for (const id of EXPERIMENTAL_POOL) expect(deck).toContain(id);
    for (const id of classCardsFor('assassin', 42)) expect(deck).toContain(id);
    expect(buildExperimentalDuelDeck(42, 'assassin')).toEqual(buildExperimentalDuelDeck(42, 'assassin'));
  });

  it('wires the experimental ruleset into createMatch while classic stays frozen', () => {
    const experimental = createMatch({
      seed: 9,
      names: ['A', 'B'],
      ruleset: 'experimental',
      classes: ['warden', 'assassin'],
    });
    expect(experimental.ruleset).toBe('experimental');
    const all = [...experimental.players[0].hand, ...experimental.players[0].draw].map(c => c.cardId);
    for (const id of classCardsFor('warden', 9)) expect(all).toContain(id);

    const classic = createMatch({ seed: 9, names: ['A', 'B'] });
    expect(classic.ruleset).toBe('classic');
    expect(classic.players[0].hand.length + classic.players[0].draw.length).toBe(DECK_SIZE);
    const classicAll = [...classic.players[0].hand, ...classic.players[0].draw].map(c => c.cardId);
    for (const id of classicAll) expect(CLASSIC_STARTER_DECK).toContain(id);
  });
});

describe('modes are distinct per match', () => {
  const modes: GameMode[] = ['quicks', 'duels', 'drafts'];
  it('each mode produces its own snapshot mode', () => {
    for (const mode of modes) {
      const state =
        mode === 'drafts'
          ? createDraftMatch({ seed: 3, names: ['A', 'B'], decks: [['strike', 'strike', 'strike', 'strike'], ['defend', 'defend', 'defend', 'defend']] })
          : createMatch({ seed: 3, names: ['A', 'B'], mode });
      expect(toSnapshot(state, 0, { seq: 0, deadline: null, serverNow: 0, turnTimeMs: mode === 'quicks' ? 90_000 : 120_000 }).mode).toBe(mode);
    }
  });
});
