import type { CardId } from '../shared/types';
import { CARDS } from '../shared/cards';

/**
 * The rules words a card face leans on, spelled out. A card's back lists the ones
 * its own text uses, so "Apply 1 Bleed" carries the definition of Bleed with it
 * instead of waiting for the player to meet a Bleed stack on the table.
 */

export interface EffectEntry {
  readonly key: string;
  readonly label: string;
  readonly text: string;
  /** Matched case-insensitively against a card's rules text. */
  readonly words: readonly string[];
}

export const EFFECT_GLOSSARY: readonly EffectEntry[] = [
  {
    key: 'bleed',
    label: 'Bleed',
    text: 'lose HP equal to stacks at turn end.',
    words: ['bleed', 'bleeding'],
  },
  {
    key: 'vulnerable',
    label: 'Vulnerable',
    text: 'takes 50% more damage.',
    words: ['vulnerable'],
  },
  {
    key: 'weak',
    label: 'Weak',
    text: 'deals 50% less damage.',
    words: ['weak'],
  },
  {
    key: 'strength',
    label: 'Strength',
    text: '+1 damage per hit, per stack.',
    words: ['strength'],
  },
  {
    key: 'poison',
    label: 'Poison',
    text: 'damage at turn start that ignores wards.',
    words: ['poison', 'poisoned'],
  },
  {
    key: 'ward',
    label: 'Ward',
    text: 'a Block card that soaks damage, oldest first.',
    words: ['ward', 'wards', 'block'],
  },
  {
    key: 'shatter',
    label: 'Shatter',
    text: 'destroys a ward, Block and all.',
    words: ['shatter', 'shatters', 'shattered'],
  },
  {
    key: 'reinforce',
    label: 'Reinforce',
    text: 'adds Block to an existing ward.',
    words: ['reinforce', 'reinforces', 'reinforced'],
  },
  {
    key: 'mark',
    label: 'Mark',
    text: 'a tag a matching card consumes to fire a combo.',
    words: ['mark', 'marked', 'marks'],
  },
];

const WORDS = new Map<string, EffectEntry>(
  EFFECT_GLOSSARY.flatMap(entry => entry.words.map(word => [word, entry] as const)),
);

/** Glossary entries whose words appear in a card's own rules text, in glossary order. */
export function effectsOnCard(cardId: CardId): EffectEntry[] {
  const def = CARDS[cardId];
  const haystack = `${def.text}\n${def.detail ?? ''}`.toLowerCase();
  const found = new Set<string>();
  for (const [word, entry] of WORDS) {
    if (new RegExp(`\\b${word}\\b`).test(haystack)) found.add(entry.key);
  }
  return EFFECT_GLOSSARY.filter(entry => found.has(entry.key));
}
