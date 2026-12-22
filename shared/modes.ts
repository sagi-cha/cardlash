import { TURN_TIME_MS, CARDS, MAX_HP, CLASSIC_STARTER_DECK } from './cards';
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

/** The experimental ruleset starts every mode 10 HP lower to keep matches near target. */
export const EXPERIMENTAL_HP_OFFSET = -10;

/** After this round the experimental arena collapses, damaging both seats more each round. */
export const ARENA_COLLAPSE_ROUND = 15;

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
    description: 'Pick 4 of 9 cards, 8 rounds, then duel.',
    turnTimeMs: TURN_TIME_MS,
    maxHp: 80,
  },
};

/* ================= QUICK PLAY ================= */

export const QUICK_DECK_SIZE = 32;

const TYPE_ORDER: readonly CardType[] = ['attack', 'skill', 'power', 'aside', 'instant'];

/**
 * Quick play gets a fixed attack-heavy mix: half the 32-card deck is attacks so
 * games are damage-focused, with the remaining cards spread across the other
 * types (at least one of each).
 */
const QUICK_TYPE_QUOTAS: Record<CardType, number> = {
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
  for (const id of CLASSIC_STARTER_DECK) byType[CARDS[id].type].push(id);
  let rngState = seed >>> 0;
  const deck: CardId[] = [];
  for (const type of TYPE_ORDER) {
    const shuffled = shuffleWithRng(byType[type].slice(), rngState);
    rngState = shuffled.rngState;
    deck.push(...shuffled.items.slice(0, quotas[type]));
  }
  const finalShuffle = shuffleWithRng(deck, rngState);
  if (finalShuffle.items.length !== QUICK_DECK_SIZE) {
    throw new Error(`Quick play deck must have ${QUICK_DECK_SIZE} cards, got ${finalShuffle.items.length}`);
  }
  return finalShuffle.items;
}

/* ================= DRAFTS ================= */

export const DRAFT_OFFER_SIZE = 9;
export const DRAFT_PICKS_PER_ROUND = 4;
export const DRAFT_ROUNDS = 8;
export const DRAFT_DECK_SIZE = DRAFT_PICKS_PER_ROUND * DRAFT_ROUNDS;

/* Experimental draft: 10 global rounds then an 11th class round. */
export const EXPERIMENTAL_DRAFT_ROUNDS = 10;
export const EXPERIMENTAL_DRAFT_OFFER_SIZE = 15;
export const EXPERIMENTAL_DRAFT_PICKS_PER_ROUND = 3;
export const EXPERIMENTAL_DRAFT_CLASS_PICKS = 4;
export const EXPERIMENTAL_DRAFT_CLASS_ROUND = EXPERIMENTAL_DRAFT_ROUNDS + 1;
export const EXPERIMENTAL_DRAFT_DECK_SIZE =
  EXPERIMENTAL_DRAFT_ROUNDS * EXPERIMENTAL_DRAFT_PICKS_PER_ROUND + EXPERIMENTAL_DRAFT_CLASS_PICKS;

/** Draft offers are dealt from the full starter deck, copies included. */
const DRAFT_POOL: readonly CardId[] = CLASSIC_STARTER_DECK;

/**
 * Deal the offers for a sequence of round seeds. Each round offers 9 distinct
 * cards and never offers a card more times across the draft than the full
 * starter deck contains it. Deterministic for a given seed sequence.
 */
/** True if the remaining copies can still fill `slotsLeft` cards in the
 * current offer and `futureRounds` complete 9-card offers after it. */
function canFinishDraft(remaining: Map<CardId, number>, slotsLeft: number, futureRounds: number): boolean {
  const counts = [...remaining.values()].filter(count => count > 0);
  if (counts.length < slotsLeft) return false;
  if (futureRounds === 0) return true;
  for (let rounds = 1; rounds <= futureRounds; rounds++) {
    const capacity = counts.reduce((sum, count) => sum + Math.min(count, rounds), 0);
    if (capacity < DRAFT_OFFER_SIZE * rounds) return false;
  }
  // After filling the current offer, keep at least 9 distinct cards alive and
  // enough copies for every later round.
  const spare = counts.filter(count => count > futureRounds).length;
  const nonSingle = counts.filter(count => count >= 2).length;
  const remainingCapacity = (rounds: number) =>
    counts.reduce((sum, count) => sum + Math.min(count, rounds), 0);
  const killsDistinct = Math.max(0, slotsLeft - Math.min(slotsLeft, nonSingle));
  const costsCapacity = Math.max(0, slotsLeft - Math.min(slotsLeft, spare));
  if (counts.length - killsDistinct < DRAFT_OFFER_SIZE) return false;
  return remainingCapacity(futureRounds) - costsCapacity >= DRAFT_OFFER_SIZE * futureRounds;
}

function dealDraftOffers(seeds: readonly number[]): CardId[][] {
  const remaining = new Map<CardId, number>();
  for (const id of DRAFT_POOL) remaining.set(id, (remaining.get(id) ?? 0) + 1);
  const offers: CardId[][] = [];
  for (let roundIndex = 0; roundIndex < seeds.length; roundIndex++) {
    const seed = seeds[roundIndex]!;
    const futureRounds = seeds.length - roundIndex - 1;
    const available = [...remaining.keys()].filter(id => (remaining.get(id) ?? 0) > 0);
    const shuffled = shuffleWithRng(available, seed >>> 0);
    const offer: CardId[] = [];
    for (const id of shuffled.items) {
      if (offer.length >= DRAFT_OFFER_SIZE) break;
      const left = (remaining.get(id) ?? 0) - 1;
      remaining.set(id, left);
      const slotsLeft = DRAFT_OFFER_SIZE - offer.length - 1;
      if (canFinishDraft(remaining, slotsLeft, futureRounds)) {
        offer.push(id);
      } else {
        remaining.set(id, left + 1);
      }
    }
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
