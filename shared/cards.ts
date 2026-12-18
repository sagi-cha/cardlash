import type { AsideKind, CardId, CardType } from './types';

export const MAX_HP = 100;
export const MAX_ENERGY = 4;
export const HAND_SIZE = 6;
export const MAX_MULLIGANS_PER_MATCH = 2;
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
  readonly targetWeak: number;
  readonly targetWardCount: number;
  readonly selfWardCount: number;
  /** Block HP of your oldest ward, or 0 when you have no wards. */
  readonly selfOldestWardHp: number;
  /** True when the enemy dealt damage to you on their most recent turn (Riposte). */
  readonly targetDealtDamageLastTurn: boolean;
  readonly cardsPlayedThisTurn: number;
  dealDamage(amount: number, opts?: { doubleVsWards?: boolean }): DamageResult;
  /** Leave a ward on your table; Bulwark Doctrine adds its bonus. */
  leaveWard(amount: number, opts?: { spike?: number }): void;
  applyVulnerable(amount: number): void;
  applyWeak(amount: number): void;
  applyVulnerableToSelf(amount: number): void;
  removeVulnerable(): void;
  removeWeak(): void;
  gainStrength(amount: number): void;
  healSelf(amount: number): number;
  healTarget(amount: number): number;
  loseHpSelf(amount: number): DamageResult;
  drawCards(amount: number): number;
  gainEnergy(amount: number): void;
  /** Bonus damage for the next attack card this turn. */
  empowerNextAttack(amount: number): void;
  /** Add Block HP to your oldest ward (also raises its max Block). Returns Block added, 0 if no ward. */
  reinforceOldestWard(amount: number): number;
  /** Shatter the target's oldest ward (it goes to the target's discard). Returns its Block HP, 0 if none. */
  shatterOldestWard(): number;
  /** Shatter the target's newest ward. Returns its Block HP, 0 if none. */
  shatterNewestWard(): number;
  /** Steal the target's oldest ward as your own ward. Returns its Block HP, 0 if none. */
  stealOldestWard(): number;
  /** Duplicate your newest ward (same Block HP, new instance). Returns its Block HP, 0 if none. */
  duplicateNewestWard(): number;
  /** Persistent powers. */
  gainBloodPact(): void;
  gainBulwarkDoctrine(): void;
  gainIronSkin(): void;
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

/** Card data plus a small effect function. No effect DSL. 63 unique cards; the deck duplicates key attacks/wards. */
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

  // ---- Expansion attacks ----
  ricochet: {
    id: 'ricochet', name: 'Ricochet', cost: 1, type: 'attack',
    text: 'Deal 3 damage. Deal 3 more for each ward you have on the table (max +9).',
    play: ctx => { ctx.dealDamage(3 + 3 * Math.min(3, ctx.selfWardCount)); },
  },
  hamstring: {
    id: 'hamstring', name: 'Hamstring', cost: 1, type: 'attack',
    text: 'Deal 4 damage. Apply 2 Weak.',
    play: ctx => { const r = ctx.dealDamage(4); if (!r.lethal) ctx.applyWeak(2); },
  },
  opportunist: {
    id: 'opportunist', name: 'Opportunist', cost: 1, type: 'attack',
    text: 'Deal 5 damage. Deal 5 more if the enemy is Weak.',
    play: ctx => { ctx.dealDamage(ctx.targetWeak > 0 ? 10 : 5); },
  },
  finisher: {
    id: 'finisher', name: 'Finisher', cost: 2, type: 'attack',
    text: 'Deal 8 damage. If the enemy has 10 HP or less, deal 8 more.',
    play: ctx => {
      const low = ctx.targetHp > 0 && ctx.targetHp <= 10;
      const r = ctx.dealDamage(8);
      if (low && !r.lethal) ctx.dealDamage(8);
    },
  },
  shieldbash: {
    id: 'shieldbash', name: 'Shield Bash', cost: 1, type: 'attack',
    text: 'Deal damage equal to the Block of your oldest ward (max 8). The ward stays.',
    play: ctx => { ctx.dealDamage(Math.min(8, ctx.selfOldestWardHp)); },
  },
  barrage: {
    id: 'barrage', name: 'Barrage', cost: 2, type: 'attack',
    text: 'Deal 3 damage four times.',
    play: ctx => { for (let i = 0; i < 4; i++) { if (ctx.dealDamage(3).lethal) break; } },
  },
  lifedrinker: {
    id: 'lifedrinker', name: 'Lifedrinker', cost: 1, type: 'attack',
    text: 'Deal 4 damage. Heal HP equal to half the damage that reaches HP (rounded down).',
    play: ctx => {
      const r = ctx.dealDamage(4);
      const heal = Math.floor(r.hpLoss / 2);
      if (heal > 0) ctx.healSelf(heal);
    },
  },
  gambit: {
    id: 'gambit', name: 'Gambit', cost: 0, type: 'attack',
    text: 'Deal 12 damage. You lose 4 HP.',
    play: ctx => { ctx.dealDamage(12); ctx.loseHpSelf(4); },
  },
  plaguedart: {
    id: 'plaguedart', name: 'Plague Dart', cost: 0, type: 'attack',
    text: 'Deal 2 damage. Poison 2 for 2 rounds.',
    play: ctx => { const r = ctx.dealDamage(2); if (!r.lethal) ctx.poisonAside(2, 2); },
  },
  wreckingball: {
    id: 'wreckingball', name: 'Wrecking Ball', cost: 2, type: 'attack',
    text: 'Deal 6 damage. Deals double damage to wards.',
    play: ctx => { ctx.dealDamage(6, { doubleVsWards: true }); },
  },
  riposte: {
    id: 'riposte', name: 'Riposte', cost: 1, type: 'attack',
    text: 'Deal 3 damage. Deal 4 more if the enemy dealt damage to you last round.',
    play: ctx => { ctx.dealDamage(ctx.targetDealtDamageLastTurn ? 7 : 3); },
  },
  hemorrhage: {
    id: 'hemorrhage', name: 'Hemorrhage', cost: 2, type: 'attack',
    text: 'Deal 3 damage. Curse: 4 damage at the enemy\u2019s turn start for 3 rounds.',
    play: ctx => { const r = ctx.dealDamage(3); if (!r.lethal) ctx.leaveAsideOnTarget(4, 3, 'curseTarget'); },
  },

  // ---- Expansion skills ----
  phalanx: {
    id: 'phalanx', name: 'Phalanx', cost: 2, type: 'skill',
    text: 'Leave two 4 Block wards.',
    play: ctx => { ctx.leaveWard(4); ctx.leaveWard(4); },
  },
  fortifyline: {
    id: 'fortifyline', name: 'Fortify Line', cost: 1, type: 'skill',
    text: 'Leave a ward with Block = 3 + 2 per ward already on your table (max 9).',
    play: ctx => { ctx.leaveWard(Math.min(9, 3 + 2 * ctx.selfWardCount)); },
  },
  reinforce: {
    id: 'reinforce', name: 'Reinforce', cost: 1, type: 'skill',
    text: 'Add +4 Block to your oldest ward.',
    play: ctx => { ctx.reinforceOldestWard(4); },
  },
  cleanse: {
    id: 'cleanse', name: 'Cleanse', cost: 3, type: 'skill',
    text: 'Remove your Weak and Vulnerable. Leave a 3 Block ward.',
    play: ctx => { ctx.removeWeak(); ctx.removeVulnerable(); ctx.leaveWard(3); },
  },
  siphonward: {
    id: 'siphonward', name: 'Siphon Ward', cost: 1, type: 'skill',
    text: 'Shatter the enemy\u2019s newest ward. Heal 3 HP.',
    play: ctx => { ctx.shatterNewestWard(); if (ctx.selfHp > 0) ctx.healSelf(3); },
  },
  spikedward: {
    id: 'spikedward', name: 'Spiked Ward', cost: 1, type: 'skill',
    text: 'Leave a 4 Block ward. When it is shattered, deal 4 damage to the attacker.',
    play: ctx => { ctx.leaveWard(4, { spike: 4 }); },
  },
  capacitor: {
    id: 'capacitor', name: 'Capacitor', cost: 1, type: 'skill',
    text: 'Next turn, gain 3 bonus energy.',
    play: ctx => { ctx.gainEnergy(3); },
  },

  // ---- Expansion powers ----
  bloodpact: {
    id: 'bloodpact', name: 'Blood Pact', cost: 2, type: 'power',
    text: 'At the start of your turn, lose 2 HP and gain 1 Strength for the rest of the duel.',
    play: ctx => { ctx.gainBloodPact(); },
  },
  bulwarkdoctrine: {
    id: 'bulwarkdoctrine', name: 'Bulwark Doctrine', cost: 2, type: 'power',
    text: 'Every ward you leave has +1 Block for the rest of the duel.',
    play: ctx => { ctx.gainBulwarkDoctrine(); },
  },
  glasscannon: {
    id: 'glasscannon', name: 'Glass Cannon', cost: 1, type: 'power',
    text: 'Gain 4 Strength. Become Vulnerable for 3 turns.',
    play: ctx => { ctx.gainStrength(4); ctx.applyVulnerableToSelf(3); },
  },
  ironskin: {
    id: 'ironskin', name: 'Iron Skin', cost: 2, type: 'power',
    text: 'At the start of your turn, leave a 2 Block ward.',
    play: ctx => { ctx.gainIronSkin(); },
  },

  // ---- Expansion asides ----
  wellspring: {
    id: 'wellspring', name: 'Wellspring', cost: 1, type: 'aside',
    text: 'At your turn start for 2 rounds, gain 1 Energy.',
    play: ctx => { ctx.leaveAside(1, 2, 'energySelf'); },
  },
  lingeringfog: {
    id: 'lingeringfog', name: 'Lingering Fog', cost: 1, type: 'aside',
    text: 'At the enemy\u2019s turn start for 3 rounds, apply 1 Weak to them.',
    play: ctx => { ctx.leaveAsideOnTarget(1, 3, 'weakHolder'); },
  },
  huntersmark: {
    id: 'huntersmark', name: 'Hunter\u2019s Mark', cost: 1, type: 'aside',
    text: 'At your turn start for 2 rounds, apply 1 Vulnerable to the enemy.',
    play: ctx => { ctx.leaveAside(1, 2, 'vulnTarget'); },
  },
  rampartrite: {
    id: 'rampartrite', name: 'Rampart Rite', cost: 1, type: 'aside',
    text: 'At your turn start for 2 rounds, leave a 3 Block ward.',
    play: ctx => { ctx.leaveAside(3, 2, 'wardSelf'); },
  },
  sharedpyre: {
    id: 'sharedpyre', name: 'Shared Pyre', cost: 1, type: 'aside',
    text: 'At your turn start for 3 rounds, deal 2 damage to the enemy and to you.',
    play: ctx => { ctx.leaveAside(2, 3, 'pyreBoth'); },
  },
  timebomb: {
    id: 'timebomb', name: 'Time Bomb', cost: 1, type: 'aside',
    text: 'After 3 rounds, deal 15 damage to the enemy.',
    play: ctx => { ctx.leaveAside(15, 3, 'bombTarget'); },
  },

  // ---- Expansion instants ----
  adrenaline: {
    id: 'adrenaline', name: 'Adrenaline', cost: 0, type: 'instant',
    text: 'Lose 2 HP. Draw 2 cards.',
    play: ctx => { ctx.loseHpSelf(2); ctx.drawCards(2); },
  },
  flashward: {
    id: 'flashward', name: 'Flash Ward', cost: 0, type: 'instant',
    text: 'Leave a 2 Block ward. Draw a card.',
    play: ctx => { ctx.leaveWard(2); ctx.drawCards(1); },
  },
  taunt: {
    id: 'taunt', name: 'Taunt', cost: 0, type: 'instant',
    text: 'Apply 1 Vulnerable to the enemy. Draw a card.',
    play: ctx => { ctx.applyVulnerable(1); ctx.drawCards(1); },
  },
  focus: {
    id: 'focus', name: 'Focus', cost: 0, type: 'instant',
    text: 'Your next attack this turn deals +3 damage. Draw a card.',
    play: ctx => { ctx.empowerNextAttack(3); ctx.drawCards(1); },
  },
};

export const CARD_IDS = Object.keys(CARDS) as CardId[];

export function isCardId(value: unknown): value is CardId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(CARDS, value);
}

/**
 * Fixed starter deck: one copy of every unique card, plus second copies of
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

export const DECK_SIZE = STARTER_DECK.length;

export function wardTotal(wards: readonly { hp: number }[]): number {
  let total = 0;
  for (const w of wards) total += w.hp;
  return total;
}
