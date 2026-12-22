import type { CardId } from '../../shared/types';
import { CLASSIC_ATTACK_ART } from './attack';
import { CLASSIC_SKILL_ART } from './skill';
import { CLASSIC_POWER_ART } from './power';
import { CLASSIC_ASIDE_ART } from './aside';
import { CLASSIC_INSTANT_ART } from './instant';

/**
 * Hand-crafted replacement icons for the classic set. Entries here take
 * priority over the original art in cardArt.ts, which is removed once every
 * classic card has been redrawn.
 */
export const CLASSIC_ART: Partial<Record<CardId, string>> = {
  ...CLASSIC_ATTACK_ART,
  ...CLASSIC_SKILL_ART,
  ...CLASSIC_POWER_ART,
  ...CLASSIC_ASIDE_ART,
  ...CLASSIC_INSTANT_ART,
};
