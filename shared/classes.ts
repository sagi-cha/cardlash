import type { CardId, CardType, ClassId } from './types';

/** Static identity and rules of one arena class. Numbers are tuned by simulation. */
export interface ClassDef {
  readonly id: ClassId;
  readonly name: string;
  readonly title: string;
  readonly blurb: string;
  /** Added to the mode's base HP. */
  readonly hpMod: number;
  /** One-line passive shown on the class picker and in the match HUD. */
  readonly passive: string;
  /** Block on the ward this class starts every match with (0 = none). */
  readonly openingWard?: number;
  /** Extra Block on every ward this class creates. */
  readonly wardBonus?: number;
  /** Extra cards in the turn-start hand top-up. */
  readonly handBonus?: number;
  /** Energy off the first Power played each turn. */
  readonly firstPowerDiscount?: number;
  /** May pay 1 Energy with HP once per turn. */
  readonly canOverspend?: boolean;
  /** Extra rounds on asides this class leaves. */
  readonly asideRoundBonus?: number;
  /** Percent chance for a connecting attack to apply 1 Bleed. */
  readonly attackBleedChance?: number;
}

export const CLASSES: Record<ClassId, ClassDef> = {
  warden: {
    id: 'warden',
    name: 'Warden',
    title: 'The Unbroken',
    blurb: 'Stands behind the wall until the wall starts hitting back.',
    hpMod: 6,
    passive: 'Start with a 5 Block ward. Wards you create gain +1 Block.',
    openingWard: 4,
    wardBonus: 1,
  },
  assassin: {
    id: 'assassin',
    name: 'Assassin',
    title: 'The Quiet Edge',
    blurb: 'Trades a margin of health for openings nobody else sees.',
    hpMod: -6,
    passive: 'Your attacks have a 30% chance to cause 1 Bleed.',
    attackBleedChance: 30,
  },
  berserker: {
    id: 'berserker',
    name: 'Berserker',
    title: 'The Red Line',
    blurb: 'Pays in blood when the energy runs dry.',
    hpMod: 5,
    passive: 'Once per turn you may overspend 1 Energy for 2 HP.',
    canOverspend: true,
  },
  arcanist: {
    id: 'arcanist',
    name: 'Arcanist',
    title: 'The Ninth Circle',
    blurb: 'Reads the shape of a power before it lands.',
    hpMod: 0,
    passive: 'Your first Power each turn costs 1 less.',
    firstPowerDiscount: 1,
  },
  oracle: {
    id: 'oracle',
    name: 'Oracle',
    title: 'The Long Look',
    blurb: 'Nothing she leaves behind expires on time.',
    hpMod: -2,
    passive: 'Asides you create last one extra round.',
    asideRoundBonus: 1,
  },
  duelist: {
    id: 'duelist',
    name: 'Duelist',
    title: 'The Even Hand',
    blurb: 'Always has one more answer than the opponent has questions.',
    hpMod: -5,
    passive: 'Your hand tops up to 7 cards.',
    handBonus: 1,
  },
};

export const CLASS_IDS = Object.keys(CLASSES) as readonly ClassId[];

/** Energy off a card from the class's first-Power discount (0 when it does not apply). */
export function classDiscount(type: CardType, classId: ClassId | null, discountUsed: boolean): number {
  if (discountUsed || type !== 'power') return 0;
  return classId ? CLASSES[classId].firstPowerDiscount ?? 0 : 0;
}

/** Whether a seat can pay for a card by overspending its last Energy for HP. */
export function canAffordByOverspend(
  classId: ClassId | null,
  cost: number,
  energy: number,
  overspendUsed: boolean,
): boolean {
  const allowed = classId ? CLASSES[classId].canOverspend ?? false : false;
  return allowed && !overspendUsed && cost > 0 && energy === cost - 1;
}

export function isClassId(value: unknown): value is ClassId {
  return typeof value === 'string' && (CLASS_IDS as readonly string[]).includes(value);
}

/** The four of eight class cards shuffled into a non-draft deck, deterministic per seed. */
export const CLASS_CARDS_PER_DECK = 4;

/** The eight signature cards of each class, outside the 150-card global pool. */
export const CLASS_CARDS: Record<ClassId, readonly CardId[]> = {
  warden: ['shieldline', 'ironretort', 'stoneborn', 'wardensresolve', 'wardensoath', 'crushingwall', 'reprieve', 'unyielding'],
  assassin: ['cutthroat', 'exsanguinate', 'thousandcuts', 'shadowstep', 'markedfordeath', 'assassinspoise', 'deathmark', 'lethaltempo'],
  berserker: ['bloodoffering', 'recklesscharge', 'lastgasp', 'bloodfrenzy', 'painengine', 'ragebound', 'crimsonsurge', 'undying'],
  arcanist: ['sigilofpower', 'arcanemissile', 'runicbarrier', 'manaburn', 'spellweave', 'insight', 'arcanemark', 'counterspell'],
  oracle: ['foresight', 'hexweaver', 'eternalflame', 'omen', 'temporalecho', 'cursedveil', 'doomsight', 'fatesealer'],
  duelist: ['perfecttiming', 'bladedance', 'quickwits', 'perfectform', 'fencerspoise', 'counterplay', 'ripostecut', 'finalflourish'],
};
