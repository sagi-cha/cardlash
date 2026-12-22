import type { CardId } from '../../shared/types';
import { ATTACK_ICON_ART } from './attack';
import { SKILL_ICON_ART } from './skill';
import { POWER_ICON_ART } from './power';
import { ASIDE_ICON_ART } from './aside';
import { INSTANT_ICON_ART } from './instant';

/**
 * Hand-crafted card icons, one entry per card, drawn from scratch for that
 * card's mechanics. Every entry must be visually distinct from every other
 * card icon (classic art in cardArt.ts included). Cards not listed here use
 * the generated fallback in cardIcons.ts.
 */
export const CARD_ICON_ART: Partial<Record<CardId, string>> = {
  ...ATTACK_ICON_ART,
  ...SKILL_ICON_ART,
  ...POWER_ICON_ART,
  ...ASIDE_ICON_ART,
  ...INSTANT_ICON_ART,
};
