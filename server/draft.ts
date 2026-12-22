import { CLASS_CARDS } from '../shared/classes';
import {
  DRAFT_CLASS_PICKS,
  DRAFT_CLASS_ROUND,
  DRAFT_DECK_SIZE,
  DRAFT_OFFER_SIZE,
  DRAFT_PICKS_PER_ROUND,
} from '../shared/modes';
import type { CardId, ClassId, PlayerIndex } from '../shared/types';

export interface RoomDraft {
  /** Seed used to deal each round's offer (re-dealt from the seed on demand). */
  seeds: number[];
  /** Current round for each seat; one past the last round once the seat is done. */
  rounds: [number, number];
  decks: [CardId[], CardId[]];
  /** True once a seat has picked every round. */
  finished: [boolean, boolean];
  botTimer: NodeJS.Timeout | null;
  /** Classes per seat; the class round offers their eight cards. */
  classes: [ClassId | null, ClassId | null];
  /** The whole pool shuffled once, dealt DRAFT_OFFER_SIZE per global round. */
  globalOrder: CardId[];
}

/** Round/offer/pick counts for a draft. */
export function draftConfig(): { rounds: number; offer: number; picks: number; deckSize: number } {
  return {
    rounds: DRAFT_CLASS_ROUND,
    offer: DRAFT_OFFER_SIZE,
    picks: DRAFT_PICKS_PER_ROUND,
    deckSize: DRAFT_DECK_SIZE,
  };
}

/**
 * Cards offered to a seat in `round`. Global rounds share one offer between the
 * seats; the class round offers that seat's eight class cards.
 */
export function draftOfferFor(draft: RoomDraft, seat: PlayerIndex, round: number): CardId[] {
  if (round < 1 || round > DRAFT_CLASS_ROUND) return [];
  if (round === DRAFT_CLASS_ROUND) {
    const classId = draft.classes[seat];
    return classId ? [...CLASS_CARDS[classId]] : [];
  }
  const start = (round - 1) * DRAFT_OFFER_SIZE;
  return draft.globalOrder.slice(start, start + DRAFT_OFFER_SIZE);
}

/** Picks required in a round: the class round picks four of eight. */
export function draftPicksFor(_draft: RoomDraft, round: number): number {
  return round === DRAFT_CLASS_ROUND ? DRAFT_CLASS_PICKS : DRAFT_PICKS_PER_ROUND;
}
