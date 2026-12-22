import { CARDS, CARD_IDS, CLASSIC_CARD_IDS } from './cards';
import { CLASS_CARDS, CLASS_CARDS_PER_DECK } from './classes';
import { quickTypeQuotas, QUICK_DECK_SIZE } from './modes';
import { shuffleWithRng } from './rng';
import type { CardId, CardType, ClassId } from './types';

/** Classic plays exactly the original 63-card pool. Frozen forever. */
export const CLASSIC_POOL: readonly CardId[] = CLASSIC_CARD_IDS;

const CLASS_CARD_SET: ReadonlySet<CardId> = new Set(Object.values(CLASS_CARDS).flat());

/**
 * Cards deliberately left out of the experimental pool: classic variants whose
 * identity is already covered by a better card in the same slot. They stay in
 * CARDS for the classic ruleset.
 */
export const EXPERIMENTAL_EXCLUDED: readonly CardId[] = [
  'juggernaut',   // strictly worse Sharpen
  'frenzy',       // same trade as Glass Cannon at a smaller magnitude
  'plaguedart',   // poison rider already covered by Venomstrike
  'hemorrhage',   // curse rider already covered by Doomstrike
  'tonic',        // defensive hybrid already covered by Hearthfire
  'barricade',    // top of the plain ward ladder
  'flurry',       // multi-hit already covered by Barrage
  'venomsnap',    // mini Venom
];

/** The 150-card global pool the experimental ruleset plays from. */
export const EXPERIMENTAL_POOL: readonly CardId[] = CARD_IDS.filter(
  id => !CLASS_CARD_SET.has(id) && !EXPERIMENTAL_EXCLUDED.includes(id),
);

/** Four of a class's eight signature cards, deterministic per seed. */
export function classCardsFor(classId: ClassId, seed: number): CardId[] {
  const pool = CLASS_CARDS[classId];
  return shuffleWithRng(pool, (seed ^ 0x51ed270b) >>> 0).items.slice(0, CLASS_CARDS_PER_DECK);
}

const TYPE_ORDER: readonly CardType[] = ['attack', 'skill', 'power', 'aside', 'instant'];

/**
 * Experimental Quick play: 4 class cards fixed, the remaining 28 drawn from the
 * global pool inside the mode's type quotas (quotas shrink by the class cards'
 * types). Deterministic per seed and class.
 */
export function buildExperimentalQuickDeck(seed: number, classId: ClassId | null): CardId[] {
  const classCards = classId ? classCardsFor(classId, seed) : [];
  const quotas = quickTypeQuotas();
  for (const id of classCards) quotas[CARDS[id].type] -= 1;

  const byType: Record<CardType, CardId[]> = { attack: [], skill: [], power: [], aside: [], instant: [] };
  for (const id of EXPERIMENTAL_POOL) byType[CARDS[id].type].push(id);

  let rngState = (seed ^ 0x9e3779b9) >>> 0;
  const deck: CardId[] = [...classCards];
  for (const type of TYPE_ORDER) {
    if (quotas[type] < 0) throw new Error(`Experimental Quick quota for ${type} went negative: ${quotas[type]}`);
    const shuffled = shuffleWithRng(byType[type], rngState);
    rngState = shuffled.rngState;
    deck.push(...shuffled.items.slice(0, quotas[type]));
  }
  if (deck.length !== QUICK_DECK_SIZE) {
    throw new Error(`Experimental Quick deck must have ${QUICK_DECK_SIZE} cards, got ${deck.length}`);
  }
  return shuffleWithRng(deck, rngState).items;
}

/**
 * Extra copies of cheap staples so a 150-card deck still draws a usable curve.
 * Tuned by the pacing simulation.
 */
function duelRepeats(): CardId[] {
  return EXPERIMENTAL_POOL.filter(id => CARDS[id].cost <= 1 && CARDS[id].type === 'attack');
}

/** Experimental Duels: every global card, 4 class cards, plus cheap-staple repeats. */
export function buildExperimentalDuelDeck(seed: number, classId: ClassId | null): CardId[] {
  const classCards = classId ? classCardsFor(classId, seed) : [];
  const deck = [...EXPERIMENTAL_POOL, ...classCards, ...duelRepeats()];
  return shuffleWithRng(deck, (seed ^ 0x2545f491) >>> 0).items;
}
