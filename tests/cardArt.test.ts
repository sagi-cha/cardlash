import { describe, expect, it } from 'vitest';
import { cardArtFor } from '../client/cardArt';
import { CARD_IDS } from '../shared/cards';

describe('card art', () => {
  it('gives every card its own icon', () => {
    const art = CARD_IDS.map(id => cardArtFor(id));
    expect(new Set(art).size).toBe(CARD_IDS.length);
    for (const svg of art) expect(svg.startsWith('<svg')).toBe(true);
  });
});
