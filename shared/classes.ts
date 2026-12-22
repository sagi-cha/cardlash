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
  /** Card types this class naturally leans on (flavour and deck weighting). */
  readonly affinity: readonly CardType[];
}

export const CLASS_IDS: readonly ClassId[] = ['warden', 'assassin', 'berserker', 'arcanist', 'oracle', 'duelist'];

export const CLASSES: Record<ClassId, ClassDef> = {
  warden: {
    id: 'warden',
    name: 'Warden',
    title: 'The Unbroken',
    blurb: 'Stands behind the wall until the wall starts hitting back.',
    hpMod: 10,
    passive: 'Start with a 4 Block ward. Wards you create gain +1 Block.',
    affinity: ['skill'],
  },
  assassin: {
    id: 'assassin',
    name: 'Assassin',
    title: 'The Quiet Edge',
    blurb: 'Trades a margin of health for openings nobody else sees.',
    hpMod: -10,
    passive: 'Your attacks have a 20% chance to cause 1 Bleed.',
    affinity: ['attack', 'instant'],
  },
  berserker: {
    id: 'berserker',
    name: 'Berserker',
    title: 'The Red Line',
    blurb: 'Pays in blood when the energy runs dry.',
    hpMod: 5,
    passive: 'Once per turn you may overspend 1 Energy for 2 HP.',
    affinity: ['attack', 'power'],
  },
  arcanist: {
    id: 'arcanist',
    name: 'Arcanist',
    title: 'The Ninth Circle',
    blurb: 'Reads the shape of a power before it lands.',
    hpMod: 0,
    passive: 'Your first Power each turn costs 1 less.',
    affinity: ['power'],
  },
  oracle: {
    id: 'oracle',
    name: 'Oracle',
    title: 'The Long Look',
    blurb: 'Nothing she leaves behind expires on time.',
    hpMod: -5,
    passive: 'Asides you create last one extra round.',
    affinity: ['aside'],
  },
  duelist: {
    id: 'duelist',
    name: 'Duelist',
    title: 'The Even Hand',
    blurb: 'Always has one more answer than the opponent has questions.',
    hpMod: 0,
    passive: 'Your hand tops up to 7 cards.',
    affinity: ['instant'],
  },
};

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
