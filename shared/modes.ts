import { TURN_TIME_MS, CARDS, STARTER_DECK } from './cards';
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
}

export function isGameMode(value: unknown): value is GameMode {
  return typeof value === 'string' && (GAME_MODES as readonly string[]).includes(value);
}

export const MODE_INFO: Record<GameMode, ModeInfo> = {
  quicks: {
    id: 'quicks',
    name: 'Quick play',
    description: 'Random 32-card decks and a brisk 90-second turn timer.',
    turnTimeMs: 90_000,
  },
  duels: {
    id: 'duels',
    name: 'Duels',
    description: 'Full 73-card deck, classic 120-second turns, pure duel.',
    turnTimeMs: TURN_TIME_MS,
  },
  drafts: {
    id: 'drafts',
    name: 'Drafts',
    description: 'Pick 4 of 9 cards, 7 rounds, then duel.',
    turnTimeMs: TURN_TIME_MS,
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
 * Split `total` cards across the card types so each type stays as close as
 * possible to the full deck's proportions, with at least one card of every
 * type. Uses largest-remainder rounding (deterministic).
 */
export function quickTypeQuotas(total: number = QUICK_DECK_SIZE): Record<CardType, number> {
  const full = starterDeckTypeCounts();
  const fullTotal = STARTER_DECK.length;
  const quotas: Record<CardType, number> = { attack: 1, skill: 1, power: 1, aside: 1, instant: 1 };
  const remaining = total - TYPE_ORDER.length;
  if (remaining <= 0) return quotas;
  const exact: Record<CardType, number> = { attack: 0, skill: 0, power: 0, aside: 0, instant: 0 };
  for (const type of TYPE_ORDER) exact[type] = (full[type] / fullTotal) * remaining;
  let left = remaining;
  for (const type of TYPE_ORDER) {
    const whole = Math.floor(exact[type]);
    quotas[type] += whole;
    left -= whole;
  }
  const byRemainder = [...TYPE_ORDER].sort((a, b) => {
    const diff = exact[b] - Math.floor(exact[b]) - (exact[a] - Math.floor(exact[a]));
    return diff !== 0 ? diff : TYPE_ORDER.indexOf(a) - TYPE_ORDER.indexOf(b);
  });
  for (let i = 0; i < left; i++) quotas[byRemainder[i % byRemainder.length]] += 1;
  return quotas;
}

/**
 * Pick a balanced random 32-card deck for Quick play. Type counts follow the
 * full deck's proportions (largest-remainder quotas, ≥1 of each type); within
 * each type, cards are sampled from the full starter deck's copies (so
 * duplicate attacks/wards stay more common) without exceeding their full-deck
 * multiplicity. Deterministic for a given seed.
 */
export function buildQuickDeck(seed: number): CardId[] {
  const quotas = quickTypeQuotas(QUICK_DECK_SIZE);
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
export const DRAFT_TOTAL_MS = 5 * 60_000;

/** Draft offers are dealt from the full starter deck, copies included. */
export const DRAFT_POOL: readonly CardId[] = STARTER_DECK;

/**
 * Deal the offers for a sequence of round seeds. Each round offers 9 distinct
 * cards and never offers a card more times across the draft than the full
 * starter deck contains it. Deterministic for a given seed sequence.
 */
function dealDraftOffers(seeds: readonly number[]): CardId[][] {
  const remaining = new Map<CardId, number>();
  for (const id of STARTER_DECK) remaining.set(id, (remaining.get(id) ?? 0) + 1);
  const offers: CardId[][] = [];
  for (const seed of seeds) {
    const available = [...remaining.keys()].filter(id => (remaining.get(id) ?? 0) > 0);
    const shuffled = shuffleWithRng(available, seed >>> 0);
    const offer = shuffled.items.slice(0, DRAFT_OFFER_SIZE);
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
