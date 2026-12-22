import { TURN_TIME_MS, MAX_HP } from './cards';
import type { CardType, GameMode } from './types';

/**
 * Game modes exposed by the lobby, each with its own matchmaking queue and
 * wins-only leaderboard. TODO(rooms-runtime, Phase 1 S2): add 'timed' and
 * 'ranked' once their queues, clocks and custom decks are playable.
 */
export const GAME_MODES: readonly GameMode[] = ['quicks', 'duels', 'drafts'];

export interface ModeInfo {
  id: GameMode;
  /** Mode name shown on the lobby card. */
  name: string;
  /** 5-10 word description shown on the lobby card. */
  description: string;
  /** Per-turn timer for matches in this mode (the match clock replaces it in clocked modes). */
  turnTimeMs: number;
  /** Starting/max HP for both seats in this mode. */
  maxHp: number;
}

export function isGameMode(value: unknown): value is GameMode {
  return typeof value === 'string' && (GAME_MODES as readonly string[]).includes(value);
}

/** After this round the arena collapses, damaging both seats more each round. */
export const ARENA_COLLAPSE_ROUND = 15;

export const MODE_INFO: Record<GameMode, ModeInfo> = {
  quicks: {
    id: 'quicks',
    name: 'Quick play',
    description: 'Damage-heavy random decks and a brisk turn timer.',
    turnTimeMs: 90_000,
    maxHp: 80,
  },
  duels: {
    id: 'duels',
    name: 'Duels',
    description: 'The full card pool with more HP and longer turns.',
    turnTimeMs: TURN_TIME_MS,
    maxHp: MAX_HP,
  },
  drafts: {
    id: 'drafts',
    name: 'Drafts',
    description: 'Draft your deck over several rounds, then duel.',
    turnTimeMs: TURN_TIME_MS,
    maxHp: 80,
  },
  timed: {
    id: 'timed',
    name: 'Timed',
    description: 'Custom decks on a chess clock you choose.',
    turnTimeMs: TURN_TIME_MS,
    maxHp: MAX_HP,
  },
  ranked: {
    id: 'ranked',
    name: 'Ranked',
    description: 'Competitive ladder play with ratings and seasons.',
    turnTimeMs: TURN_TIME_MS,
    maxHp: MAX_HP,
  },
};

/* ================= QUICK PLAY ================= */

export const QUICK_DECK_SIZE = 32;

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

/* ================= DRAFTS ================= */

/** 10 global rounds of 15 offers with 3 picks, then the class round (8 offered, pick 4). */
export const DRAFT_ROUNDS = 10;
export const DRAFT_OFFER_SIZE = 15;
export const DRAFT_PICKS_PER_ROUND = 3;
export const DRAFT_CLASS_PICKS = 4;
export const DRAFT_CLASS_ROUND = DRAFT_ROUNDS + 1;
export const DRAFT_DECK_SIZE = DRAFT_ROUNDS * DRAFT_PICKS_PER_ROUND + DRAFT_CLASS_PICKS;
