import type { CardId, CardType } from './types';

export const MAX_HP = 50;
export const MAX_ENERGY = 3;
export const HAND_SIZE = 5;
export const DECK_SIZE = 10;
export const TURN_TIME_MS = 120_000;
export const RECONNECT_GRACE_MS = 60_000;
export const MAX_NAME_LENGTH = 16;
export const ROOM_CODE_LENGTH = 5;

export interface DamageResult {
  /** Total damage after Strength and Vulnerable. */
  amount: number;
  absorbed: number;
  hpLoss: number;
  lethal: boolean;
}

/** What a card's effect function can do while it resolves. Implemented by the engine. */
export interface CardContext {
  readonly self: 0 | 1;
  readonly target: 0 | 1;
  dealDamage(amount: number): DamageResult;
  leaveWard(amount: number): void;
  applyVulnerable(amount: number): void;
  gainStrength(amount: number): void;
  /** Leave a venom aside card beside the target: `amount` damage (bypassing wards) at their turn start, `rounds` ticks. */
  poisonAside(amount: number, rounds: number): void;
  /** Leave a persistent aside card beside the caster, ticking each of their turns. */
  leaveAside(amount: number, rounds: number): void;
}

export interface CardDef {
  readonly id: CardId;
  readonly name: string;
  readonly cost: number;
  readonly type: CardType;
  /** Plain rules text (the client supplies its own decorated presentation). */
  readonly text: string;
  readonly play: (ctx: CardContext) => void;
}

/** Card data plus a small effect function. No effect DSL. */
export const CARDS: Record<CardId, CardDef> = {
  strike: {
    id: 'strike',
    name: 'Strike',
    cost: 1,
    type: 'attack',
    text: 'Deal 6 damage.',
    play: ctx => {
      ctx.dealDamage(6);
    },
  },
  sunder: {
    id: 'sunder',
    name: 'Sunder',
    cost: 2,
    type: 'attack',
    text: 'Deal 8 damage. Apply 2 Vulnerable.',
    play: ctx => {
      const res = ctx.dealDamage(8);
      if (!res.lethal) ctx.applyVulnerable(2);
    },
  },
  defend: {
    id: 'defend',
    name: 'Defend',
    cost: 1,
    type: 'skill',
    text: 'Leave a 5 Block ward on the table.',
    play: ctx => {
      ctx.leaveWard(5);
    },
  },
  sharpen: {
    id: 'sharpen',
    name: 'Sharpen',
    cost: 1,
    type: 'power',
    text: 'Gain 2 Strength for the rest of the duel.',
    play: ctx => {
      ctx.gainStrength(2);
    },
  },
  venom: {
    id: 'venom',
    name: 'Venom',
    cost: 1,
    type: 'aside',
    text: 'Poison the enemy for 2 rounds (2 damage at their turn start).',
    play: ctx => {
      ctx.poisonAside(2, 2);
    },
  },
  regrowth: {
    id: 'regrowth',
    name: 'Regrowth',
    cost: 1,
    type: 'aside',
    text: 'Heal 2 HP at the start of your turn for 3 rounds.',
    play: ctx => {
      ctx.leaveAside(2, 3);
    },
  },
};

export const CARD_IDS = Object.keys(CARDS) as CardId[];

export function isCardId(value: unknown): value is CardId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(CARDS, value);
}

/** Fixed 10-card starter deck for v1 (deckbuilding is v2). */
export const STARTER_DECK: readonly CardId[] = [
  'strike',
  'strike',
  'strike',
  'defend',
  'defend',
  'defend',
  'sunder',
  'sharpen',
  'venom',
  'regrowth',
];

export function wardTotal(wards: readonly { hp: number }[]): number {
  let total = 0;
  for (const w of wards) total += w.hp;
  return total;
}
