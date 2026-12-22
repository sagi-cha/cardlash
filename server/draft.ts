import { CLASS_CARDS } from '../shared/classes';
import {
  DRAFT_DECK_SIZE,
  DRAFT_OFFER_SIZE,
  DRAFT_PICKS_PER_ROUND,
  DRAFT_ROUNDS,
  EXPERIMENTAL_DRAFT_CLASS_PICKS,
  EXPERIMENTAL_DRAFT_CLASS_ROUND,
  EXPERIMENTAL_DRAFT_DECK_SIZE,
  EXPERIMENTAL_DRAFT_OFFER_SIZE,
  EXPERIMENTAL_DRAFT_PICKS_PER_ROUND,
  dealDraftOffer,
} from '../shared/modes';
import type { CardId, ClassId, PlayerIndex, RulesetId } from '../shared/types';

export interface RoomDraft {
  /** Seed used to deal each round's offer (re-dealt from the seed on demand). */
  seeds: number[];
  /** Current round for each seat; one past the last round once the seat is done. */
  rounds: [number, number];
  decks: [CardId[], CardId[]];
  /** True once a seat has picked every round. */
  finished: [boolean, boolean];
  botTimer: NodeJS.Timeout | null;
  /** Ruleset pinned when the draft started. */
  ruleset: RulesetId;
  /** Classes per seat (experimental only); the class round offers their eight cards. */
  classes: [ClassId | null, ClassId | null];
  /** Experimental only: the whole pool shuffled once, dealt 15 per global round. */
  globalOrder: CardId[];
}

/** Round/offer/pick counts for a draft under its ruleset. */
export function draftConfig(draft: RoomDraft): { rounds: number; offer: number; picks: number; deckSize: number } {
  return draft.ruleset === 'experimental'
    ? {
        rounds: EXPERIMENTAL_DRAFT_CLASS_ROUND,
        offer: EXPERIMENTAL_DRAFT_OFFER_SIZE,
        picks: EXPERIMENTAL_DRAFT_PICKS_PER_ROUND,
        deckSize: EXPERIMENTAL_DRAFT_DECK_SIZE,
      }
    : { rounds: DRAFT_ROUNDS, offer: DRAFT_OFFER_SIZE, picks: DRAFT_PICKS_PER_ROUND, deckSize: DRAFT_DECK_SIZE };
}

/**
 * Cards offered to a seat in `round`. Global rounds share one offer between the
 * seats; the experimental class round offers that seat's eight class cards.
 */
export function draftOfferFor(draft: RoomDraft, seat: PlayerIndex, round: number): CardId[] {
  const cfg = draftConfig(draft);
  if (round < 1 || round > cfg.rounds) return [];
  if (draft.ruleset === 'experimental') {
    if (round === EXPERIMENTAL_DRAFT_CLASS_ROUND) {
      const classId = draft.classes[seat];
      return classId ? [...CLASS_CARDS[classId]] : [];
    }
    const start = (round - 1) * cfg.offer;
    return draft.globalOrder.slice(start, start + cfg.offer);
  }
  return dealDraftOffer(draft.seeds.slice(0, round - 1), draft.seeds[round - 1] ?? 0);
}

/** Picks required in a round: the class round picks four of eight. */
export function draftPicksFor(draft: RoomDraft, round: number): number {
  return draft.ruleset === 'experimental' && round === EXPERIMENTAL_DRAFT_CLASS_ROUND
    ? EXPERIMENTAL_DRAFT_CLASS_PICKS
    : draftConfig(draft).picks;
}
