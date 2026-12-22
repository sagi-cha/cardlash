import type { CardId } from '../../shared/types';
import { CLASSIC_ATTACK_ART } from './attack';
import { CLASSIC_SKILL_ART } from './skill';
import { CLASSIC_POWER_ART } from './power';
import { CLASSIC_ASIDE_ART } from './aside';
import { CLASSIC_INSTANT_ART } from './instant';

/** Hand-crafted icons for the classic set, one entry per classic card. */
export const CLASSIC_ART: Partial<Record<CardId, string>> = {
  ...CLASSIC_ATTACK_ART,
  ...CLASSIC_SKILL_ART,
  ...CLASSIC_POWER_ART,
  ...CLASSIC_ASIDE_ART,
  ...CLASSIC_INSTANT_ART,
};
