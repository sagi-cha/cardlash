import { TURN_TIME_MS, CARDS, MAX_HP, STARTER_DECK } from './cards';
import { shuffleWithRng } from './rng';
import type { CardId, CardType, GameMode } from './types';

/** Game modes, each with its own matchmaking queue and wins-only leaderboard. */
export const GAME_MODES: readonly GameMode[] = ['quicks', 'duels', 'drafts'];

export interface ModeInfo {
  id: GameMode;
  /** Mode name shown on the lobby card. */
  name: string;
  /** 5-10 word description shown on the lobby card. */
  description: string;
  /** Per-turn timer for matches in this mode. */
  turnTimeMs: number;
  /** Starting/max HP for both seats in this mode. */
  maxHp: number;
}

export function isGameMode(value: unknown): value is GameMode {
  return typeof value === 'string' && (GAME_MODES as readonly string[]).includes(value);
}

export const MODE_INFO: Record<GameMode, ModeInfo> = {
  quicks: {
    id: 'quicks',
    name: 'Quick play',
    description: 'Damage-heavy random 32-card decks and a brisk 90-second turn timer.',
    turnTimeMs: 90_000,
    maxHp: 80,
  },
  duels: {
    id: 'duels',
    name: 'Duels',
    description: 'Full 83-card deck, 100 HP, classic 120-second turns, pure duel.',
    turnTimeMs: TURN_TIME_MS,
    maxHp: MAX_HP,
  },
  drafts: {
    id: 'drafts',
    name: 'Drafts',
    description: 'Pick 4 of 9 cards, 7 rounds, then duel.',
    turnTimeMs: TURN_TIME_MS,
    maxHp: 80,
  },
};

/* ================= QUICK PLAY ================= */

export const QUICK_DECK_SIZE = 32;

const TYPE_ORDER: readonly CardType[] = ['attack', 'skill', 'power', 'aside', 'instant'];

/** How many copies of each card type the full starter deck contains. */
export function starterDeckTypeCounts(): Record<CardType, number> {
  const counts: Record<CardType, number> = { attack: 0, skill: 0, power: 0, aside: 0, instant: 0 };
  for (const id of STARTER_DECK) counts[CARDS[id].type] += 1;
  return counts;
}

/**
 * Quick play gets a fixed attack-heavy mix: half the 32-card deck is attacks so
 * games are damage-focused, with the remaining cards spread across the other
 * types (at least one of each).
 */
export const QUICK_TYPE_QUOTAS: Record<CardType, number> = {
  attack: 16,
  skill: 6,
  power: 3,
  aside: 4,
  instant: 3,
};

export function quickTypeQuotas(): Record<CardType, number> {
  return { ...QUICK_TYPE_QUOTAS };
}

/**
 * Pick an attack-heavy random 32-card deck for Quick play. Type counts use the
 * fixed QUICK_TYPE_QUOTAS mix; within each type, cards are sampled from the
 * full starter deck's copies (so duplicate attacks/wards stay more common)
 * without exceeding their full-deck multiplicity. Deterministic for a given seed.
 */
export function buildQuickDeck(seed: number): CardId[] {
  const quotas = quickTypeQuotas();
  const byType: Record<CardType, CardId[]> = { attack: [], skill: [], power: [], aside: [], instant: [] };
  for (const id of STARTER_DECK) byType[CARDS[id].type].push(id);
  let rngState = seed >>> 0;
  const deck: CardId[] = [];
  for (const type of TYPE_ORDER) {
    const shuffled = shuffleWithRng(byType[type].slice(), rngState);
    rngState = shuffled.rngState;
    deck.push(...shuffled.items.slice(0, quotas[type]));
  }
  const finalShuffle = shuffleWithRng(deck, rngState);
  return finalShuffle.items;
}

/* ================= DRAFTS ================= */

export const DRAFT_OFFER_SIZE = 9;
export const DRAFT_PICKS_PER_ROUND = 4;
export const DRAFT_ROUNDS = 7;
export const DRAFT_DECK_SIZE = DRAFT_PICKS_PER_ROUND * DRAFT_ROUNDS;

/** Draft offers are dealt from the starter deck; extra defensive copies make those cards more likely in each offer. */
export const DRAFT_POOL: readonly CardId[] = STARTER_DECK;

/**
 * Deal the offers for a sequence of round seeds. Cards are weighted by how
 * many copies remain in the pool. Each round offers 9 distinct cards and
 * never offers a card more times across the draft than the full starter deck
 * contains it. Deterministic for a given seed sequence.
 */
function dealDraftOffers(seeds: readonly number[]): CardId[][] {
  const remaining = new Map<CardId, number>();
  for (const id of DRAFT_POOL) remaining.set(id, (remaining.get(id) ?? 0) + 1);
  const offers: CardId[][] = [];
  for (const seed of seeds) {
    // Weight cards by remaining copies so extra defensive copies in DRAFT_POOL
    // show up more often. Offer stays 9 distinct cards.
    const weighted: CardId[] = [];
    for (const [id, count] of remaining) {
      for (let i = 0; i < count; i++) weighted.push(id);
    }
    const shuffled = shuffleWithRng(weighted, seed >>> 0);
    const offer: CardId[] = [];
    for (const id of shuffled.items) {
      if (offer.length >= DRAFT_OFFER_SIZE) break;
      if (!offer.includes(id)) offer.push(id);
    }
    for (const id of offer) remaining.set(id, (remaining.get(id) ?? 0) - 1);
    offers.push(offer);
  }
  return offers;
}

/**
 * Deal the next draft offer after the recorded previous round seeds. `seed` is
 * the current round's seed; the same seeded history always produces the same
 * 9 cards, and no card is offered more often than it appears in the full deck.
 */
export function dealDraftOffer(usedSeeds: readonly number[], seed: number): CardId[] {
  const offers = dealDraftOffers([...usedSeeds, seed]);
  return offers[offers.length - 1] ?? [];
}
