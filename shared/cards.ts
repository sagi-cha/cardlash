import type { AsideKind, CardId, CardType } from './types';

export const MAX_HP = 80;
export const MAX_ENERGY = 4;
export const HAND_SIZE = 6;
export const MAX_MULLIGANS_PER_MATCH = 2;
/** 30 unique cards plus duplicates of key attacks and ward cards (see STARTER_DECK). */
export const DECK_SIZE = 40;
export const TURN_TIME_MS = 120_000;
export const RECONNECT_GRACE_MS = 60_000;
export const MAX_NAME_LENGTH = 16;
export const ROOM_CODE_LENGTH = 5;

export interface DamageResult {
  amount: number;
  absorbed: number;
  hpLoss: number;
  lethal: boolean;
}

/** What a card's effect function can do while it resolves. Implemented by the engine. */
export interface CardContext {
  readonly self: 0 | 1;
  readonly target: 0 | 1;
  readonly selfHp: number;
  readonly targetHp: number;
  readonly targetVuln: number;
  readonly targetWardCount: number;
  readonly selfWardCount: number;
  readonly cardsPlayedThisTurn: number;
  dealDamage(amount: number): DamageResult;
  leaveWard(amount: number): void;
  applyVulnerable(amount: number): void;
  applyWeak(amount: number): void;
  applyVulnerableToSelf(amount: number): void;
  removeVulnerable(): void;
  gainStrength(amount: number): void;
  healSelf(amount: number): number;
  healTarget(amount: number): number;
  loseHpSelf(amount: number): DamageResult;
  drawCards(amount: number): number;
  gainEnergy(amount: number): void;
  /** Shatter the target's oldest ward (it goes to the target's discard). Returns its Block HP, 0 if none. */
  shatterOldestWard(): number;
  /** Steal the target's oldest ward as your own ward. Returns its Block HP, 0 if none. */
  stealOldestWard(): number;
  /** Duplicate your newest ward (same Block HP, new instance). Returns its Block HP, 0 if none. */
  duplicateNewestWard(): number;
  /** Leave a poison aside beside the target: amount damage (bypassing wards) at their turn start, rounds ticks. */
  poisonAside(amount: number, rounds: number, kind?: AsideKind): void;
  /** Leave a persistent aside beside the caster, ticking each of their turns. */
  leaveAside(amount: number, rounds: number, kind?: AsideKind): void;
  /** Leave an aside beside the target (curses placed on the enemy). */
  leaveAsideOnTarget(amount: number, rounds: number, kind: AsideKind): void;
  /** Re-leave the caster's most recent aside effect as a fresh aside. Returns true if one existed. */
  echoLastAside(): boolean;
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

/** Card data plus a small effect function. No effect DSL. 30 unique cards; the deck duplicates key attacks/wards. */
export const CARDS: Record<CardId, CardDef> = {
  // ---- Starter six (kept, stats unchanged) ----
  strike: { id: 'strike', name: 'Strike', cost: 1, type: 'attack', text: 'Deal 6 damage.', play: ctx => { ctx.dealDamage(6); } },
  sunder: { id: 'sunder', name: 'Sunder', cost: 2, type: 'attack', text: 'Deal 8 damage. Apply 2 Vulnerable.', play: ctx => { const r = ctx.dealDamage(8); if (!r.lethal) ctx.applyVulnerable(2); } },
  defend: { id: 'defend', name: 'Defend', cost: 1, type: 'skill', text: 'Leave a 5 Block ward on the table.', play: ctx => { ctx.leaveWard(5); } },
  sharpen: { id: 'sharpen', name: 'Sharpen', cost: 1, type: 'power', text: 'Gain 2 Strength for the rest of the duel.', play: ctx => { ctx.gainStrength(2); } },
  venom: { id: 'venom', name: 'Venom', cost: 1, type: 'aside', text: 'Poison the enemy for 2 rounds (2 damage at their turn start).', play: ctx => { ctx.poisonAside(2, 2); } },
  regrowth: { id: 'regrowth', name: 'Regrowth', cost: 1, type: 'aside', text: 'Heal 2 HP at the start of your turn for 3 rounds.', play: ctx => { ctx.leaveAside(2, 3); } },

  // ---- New attacks ----
  cleave: { id: 'cleave', name: 'Cleave', cost: 1, type: 'attack', text: 'Deal 4 damage. Shatter the enemy\u2019s oldest ward.', play: ctx => { ctx.dealDamage(4); ctx.shatterOldestWard(); } },
  executioner: { id: 'executioner', name: 'Executioner', cost: 3, type: 'attack', text: 'Deal 14 damage. If the enemy is Vulnerable, deal 10 more.', play: ctx => { const wasVuln = ctx.targetVuln > 0; ctx.dealDamage(wasVuln ? 24 : 14); } },
  flurry: { id: 'flurry', name: 'Flurry', cost: 1, type: 'attack', text: 'Deal 2 damage three times.', play: ctx => { for (let i = 0; i < 3; i++) { if (ctx.dealDamage(2).lethal) break; } } },
  lunge: { id: 'lunge', name: 'Lunge', cost: 0, type: 'attack', text: 'Deal 9 damage. You become Vulnerable for 2 turns.', play: ctx => { const r = ctx.dealDamage(9); if (!r.lethal) ctx.applyVulnerableToSelf(2); } },
  bloodletting: { id: 'bloodletting', name: 'Bloodletting', cost: 0, type: 'instant', text: 'Lose 3 HP. Gain 2 Energy. Draw a card.', play: ctx => { ctx.loseHpSelf(3); ctx.gainEnergy(2); ctx.drawCards(1); } },
  venomstrike: { id: 'venomstrike', name: 'Venomstrike', cost: 2, type: 'attack', text: 'Deal 5 damage and poison for 2 rounds (3 per tick).', play: ctx => { const r = ctx.dealDamage(5); if (!r.lethal) ctx.poisonAside(3, 2); } },
  doomstrike: { id: 'doomstrike', name: 'Doomstrike', cost: 2, type: 'attack', text: 'Deal 4 damage. Curse them: 3 damage at their turn start for 2 rounds.', play: ctx => { const r = ctx.dealDamage(4); if (!r.lethal) ctx.leaveAsideOnTarget(3, 2, 'curseTarget'); } },
  sabotage: { id: 'sabotage', name: 'Sabotage', cost: 1, type: 'attack', text: 'Deal 3 damage. Apply 1 Weak and 1 Vulnerable.', play: ctx => { const r = ctx.dealDamage(3); if (!r.lethal) { ctx.applyWeak(1); ctx.applyVulnerable(1); } } },
  ruin: { id: 'ruin', name: 'Ruin', cost: 1, type: 'attack', text: 'Deal 5 damage. Shatter ALL enemy wards.', play: ctx => { const r = ctx.dealDamage(5); if (!r.lethal) { while (ctx.shatterOldestWard() > 0) { /* shatter rest */ } } } },

  // ---- New skills ----
  bulwark: { id: 'bulwark', name: 'Bulwark', cost: 0, type: 'skill', text: 'Leave a 3 Block ward.', play: ctx => { ctx.leaveWard(3); } },
  barricade: { id: 'barricade', name: 'Barricade', cost: 2, type: 'skill', text: 'Leave a 9 Block ward.', play: ctx => { ctx.leaveWard(9); } },
  tonic: { id: 'tonic', name: 'Tonic', cost: 1, type: 'skill', text: 'Heal 5 HP. Remove all your Vulnerable.', play: ctx => { ctx.healSelf(5); ctx.removeVulnerable(); } },
  hearthfire: { id: 'hearthfire', name: 'Hearthfire', cost: 1, type: 'skill', text: 'Heal 3 HP. Leave a 4 Block ward.', play: ctx => { ctx.healSelf(3); ctx.leaveWard(4); } },
  pilfer: { id: 'pilfer', name: 'Pilfer', cost: 1, type: 'skill', text: 'Steal the enemy\u2019s oldest ward as your own.', play: ctx => { ctx.stealOldestWard(); } },
  mirrorward: { id: 'mirrorward', name: 'Mirror Ward', cost: 1, type: 'skill', text: 'Duplicate your newest ward.', play: ctx => { ctx.duplicateNewestWard(); } },
  rally: { id: 'rally', name: 'Rally', cost: 1, type: 'skill', text: 'Gain 1 Strength. Leave a 3 Block ward.', play: ctx => { ctx.gainStrength(1); ctx.leaveWard(3); } },
  sap: { id: 'sap', name: 'Sap', cost: 0, type: 'instant', text: 'Apply 2 Weak. Draw a card.', play: ctx => { ctx.applyWeak(2); ctx.drawCards(1); } },

  // ---- New powers ----
  juggernaut: { id: 'juggernaut', name: 'Juggernaut', cost: 2, type: 'power', text: 'Gain 3 Strength.', play: ctx => { ctx.gainStrength(3); } },
  whetstone: { id: 'whetstone', name: 'Whetstone', cost: 0, type: 'instant', text: 'Gain 1 Strength. Draw a card.', play: ctx => { ctx.gainStrength(1); ctx.drawCards(1); } },
  frenzy: { id: 'frenzy', name: 'Frenzy', cost: 1, type: 'power', text: 'Gain 2 Strength. Become Vulnerable for 1 turn.', play: ctx => { ctx.gainStrength(2); ctx.applyVulnerableToSelf(1); } },

  // ---- New asides ----
  embercurse: { id: 'embercurse', name: 'Ember Curse', cost: 1, type: 'aside', text: 'Curse yourself: lose 2 HP at your turn start for 3 rounds, gain 1 Energy each turn.', play: ctx => { ctx.leaveAside(2, 3, 'curseSelf'); } },
  thornbond: { id: 'thornbond', name: 'Thornbond', cost: 1, type: 'aside', text: 'Thorns for 3 rounds: when your wards absorb damage, the attacker loses 1 HP.', play: ctx => { ctx.leaveAside(1, 3, 'thornsSelf'); } },
  warbanner: { id: 'warbanner', name: 'War Banner', cost: 1, type: 'aside', text: 'Gain 1 Strength at the start of your turn for 2 rounds.', play: ctx => { ctx.leaveAside(1, 2, 'strengthSelf'); } },
  echo: { id: 'echo', name: 'Echo', cost: 1, type: 'aside', text: 'Repeat your most recent aside effect as a fresh aside.', play: ctx => { ctx.echoLastAside(); } },
};

export const CARD_IDS = Object.keys(CARDS) as CardId[];

export function isCardId(value: unknown): value is CardId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(CARDS, value);
}

/**
 * Fixed 40-card deck: one copy of every unique card, plus second copies of
 * Strike and Defend and extra copies of Sunder, Cleave, Flurry, Bulwark,
 * Barricade and Hearthfire. Attacks/defenses therefore appear more often
 * than asides/powers, which stay single-copy.
 */
export const STARTER_DECK: readonly CardId[] = [
  ...CARD_IDS,
  'strike', 'strike',
  'sunder',
  'cleave',
  'flurry',
  'defend', 'defend',
  'bulwark',
  'barricade',
  'hearthfire',
];

export function wardTotal(wards: readonly { hp: number }[]): number {
  let total = 0;
  for (const w of wards) total += w.hp;
  return total;
}
