import type { CardTag, EffectContext, ListenerDef } from './procs';
import type { AsideKind, CardId, CardType, DamageResult } from './types';

export const MAX_HP = 100;
export const MAX_ENERGY = 4;
export const HAND_SIZE = 6;
export const MAX_MULLIGANS_PER_MATCH = 2;
export const TURN_TIME_MS = 120_000;
export const RECONNECT_GRACE_MS = 60_000;
export const MAX_NAME_LENGTH = 16;
export const ROOM_CODE_LENGTH = 5;
/** Experimental only: from this round on, the arena itself damages both seats each round. */

/** What a card's effect function can do while it resolves. Implemented by the engine. */
export interface CardContext extends EffectContext {
  readonly self: 0 | 1;
  readonly target: 0 | 1;
  readonly selfHp: number;
  readonly targetHp: number;
  readonly targetVuln: number;
  readonly targetWeak: number;
  readonly selfWardCount: number;
  /** Block HP of your oldest ward, or 0 when you have no wards. */
  readonly selfOldestWardHp: number;
  /** Total Block across all your wards. */
  readonly selfWardTotal: number;
  readonly selfMaxHp: number;
  readonly selfStrength: number;
  readonly targetMaxHp: number;
  readonly targetWardCount: number;
  readonly targetBleed: number;
  readonly selfBleed: number;
  /** Total poison damage waiting on the enemy's turn start. */
  readonly targetPoison: number;
  /** Total curse damage waiting on the enemy's turn start. */
  readonly targetCurse: number;
  /** Distinct reaction tags among the asides sitting on the enemy. */
  readonly targetTags: readonly CardTag[];
  /** Number of asides (marks, curses, poison) sitting on the enemy. */
  readonly targetAsideCount: number;
  readonly handCount: number;
  readonly handTypes: readonly CardType[];
  readonly selfPowerCount: number;
  readonly selfHandSize: number;
  readonly selfAsideCount: number;
  /** Types of cards already resolved for you this turn, in order. */
  readonly playedTypesThisTurn: readonly CardType[];
  /** Cards still queued after this one (this card is already out of the queue). */
  readonly queuedCount: number;
  /** Cards that have resolved for you this turn, including this one. */
  readonly cardsPlayedThisTurn: number;
  /** True when the enemy dealt damage to you on their most recent turn (Riposte). */
  readonly targetDealtDamageLastTurn: boolean;
  dealDamage(amount: number, opts?: { doubleVsWards?: boolean }): DamageResult;
  /** Leave a ward on your table; Bulwark Doctrine adds its bonus. */
  leaveWard(amount: number, opts?: { spike?: number }): void;
  applyVulnerableToSelf(amount: number): void;
  applyWeakToSelf(amount: number): void;
  removeVulnerable(): void;
  removeWeak(): void;
  /** Permanently raise this player's max HP and heal the same amount. */
  gainMaxHp(amount: number): void;
  /** Permanently raise this player's max Energy. */
  gainMaxEnergy(amount: number): void;
  /** Permanently raise the number of cards this player's hand tops up to. */
  gainHandSize(amount: number): void;
  drawCards(amount: number): number;
  /** Bonus damage for the next attack card this turn. */
  empowerNextAttack(amount: number): void;
  /** Vulnerable applied by the next attack card this turn. */
  empowerNextAttackVuln(amount: number): void;
  /** Add Block HP to your oldest ward (also raises its max Block). Returns Block added, 0 if no ward. */
  reinforceOldestWard(amount: number): number;
  /** Shatter the target's oldest ward (it goes to the target's discard). Returns its Block HP, 0 if none. */
  shatterOldestWard(): number;
  /** Shatter your own oldest ward. Returns its Block HP, 0 if none. */
  shatterSelfOldestWard(): number;
  /** Deal the enemy's Bleed to them as damage, then clear it. Returns HP lost. */
  consumeBleed(): number;
  /** Expire the enemy's newest aside (mark, poison, curse...) back to its owner's discard. */
  removeNewestEnemyAside(): void;
  /** Remove up to `amount` Bleed stacks from yourself. */
  removeBleed(amount: number): void;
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
  /** Reaction labels. Descriptors only: they never change numbers by themselves. */
  readonly tags?: readonly CardTag[];
  /**
   * "Whenever X happens, do Y" rider. A Power registers it permanently on
   * resolution; an Aside carries it for as long as the aside lasts.
   */
  readonly listener?: ListenerDef;
  readonly play: (ctx: CardContext) => void;
}

/** Card data plus a small effect function. No effect DSL. 63 unique cards; the deck duplicates key attacks/wards. */
export const CARDS: Record<CardId, CardDef> = {
  // ---- Starter six (kept, stats unchanged) ----
  strike: { id: 'strike', name: 'Strike', cost: 1, type: 'attack', text: 'Deal 6 damage.', play: ctx => { ctx.dealDamage(6); } },
  sunder: { id: 'sunder', name: 'Sunder', cost: 2, type: 'attack', text: 'Deal 7 damage. Apply 1 Vulnerable.', play: ctx => { const r = ctx.dealDamage(7); if (!r.lethal) ctx.applyVulnerable(1); } },
  defend: { id: 'defend', name: 'Defend', cost: 1, type: 'skill', text: 'Leave a 5 Block ward.', play: ctx => { ctx.leaveWard(5); } },
  sharpen: { id: 'sharpen', name: 'Sharpen', cost: 1, type: 'power', text: 'Gain 2 Strength.', play: ctx => { ctx.gainStrength(2); } },
  venom: { id: 'venom', name: 'Venom', cost: 1, type: 'aside', text: 'Poison 2 rounds: 2 damage at enemy turn start.', tags: ['poison'], play: ctx => { ctx.poisonAside(2, 2); } },
  regrowth: { id: 'regrowth', name: 'Regrowth', cost: 1, type: 'aside', text: 'Heal 2 HP at your turn start for 3 rounds.', play: ctx => { ctx.leaveAside(2, 3); } },

  // ---- New attacks ----
  cleave: { id: 'cleave', name: 'Cleave', cost: 1, type: 'attack', text: 'Deal 2 damage. Shatter the enemy\u2019s oldest ward.', play: ctx => { ctx.dealDamage(2); ctx.shatterOldestWard(); } },
  executioner: { id: 'executioner', name: 'Executioner', cost: 3, type: 'attack', text: 'Deal 11 damage. +7 if enemy is Vulnerable.', play: ctx => { const wasVuln = ctx.targetVuln > 0; ctx.dealDamage(wasVuln ? 18 : 11); } },
  flurry: { id: 'flurry', name: 'Flurry', cost: 1, type: 'attack', text: 'Deal 2 damage 2 times.', play: ctx => { for (let i = 0; i < 2; i++) { if (ctx.dealDamage(2).lethal) break; } } },
  lunge: { id: 'lunge', name: 'Lunge', cost: 1, type: 'attack', text: 'Deal 7 damage. Apply 2 Vulnerable to yourself.', play: ctx => { const r = ctx.dealDamage(7); if (!r.lethal) ctx.applyVulnerableToSelf(2); } },
  bloodletting: { id: 'bloodletting', name: 'Bloodletting', cost: 0, type: 'instant', text: 'Lose 3 HP. Gain 2 Energy. Draw a card.', play: ctx => { ctx.loseHpSelf(3); ctx.gainEnergy(2); ctx.drawCards(1); } },
  venomstrike: { id: 'venomstrike', name: 'Venomstrike', cost: 2, type: 'attack', text: 'Deal 4 damage. Poison 2 rounds: 2 damage at enemy turn start.', tags: ['poison'], play: ctx => { const r = ctx.dealDamage(4); if (!r.lethal) ctx.poisonAside(2, 2); } },
  doomstrike: { id: 'doomstrike', name: 'Doomstrike', cost: 2, type: 'attack', text: 'Deal 3 damage. Curse 2 rounds: 2 damage at enemy turn start.', tags: ['arcane'], play: ctx => { const r = ctx.dealDamage(3); if (!r.lethal) ctx.leaveAsideOnTarget(2, 2, 'curseTarget'); } },
  sabotage: { id: 'sabotage', name: 'Sabotage', cost: 1, type: 'attack', text: 'Deal 2 damage. Apply 1 Weak and 1 Vulnerable.', play: ctx => { const r = ctx.dealDamage(2); if (!r.lethal) { ctx.applyWeak(1); ctx.applyVulnerable(1); } } },
  ruin: { id: 'ruin', name: 'Ruin', cost: 1, type: 'attack', text: 'Deal 4 damage. Shatter all enemy wards.', play: ctx => { const r = ctx.dealDamage(4); if (!r.lethal) { while (ctx.shatterOldestWard() > 0) { /* shatter rest */ } } } },

  // ---- New skills ----
  bulwark: { id: 'bulwark', name: 'Bulwark', cost: 0, type: 'skill', text: 'Leave a 3 Block ward.', play: ctx => { ctx.leaveWard(3); } },
  barricade: { id: 'barricade', name: 'Barricade', cost: 2, type: 'skill', text: 'Leave a 9 Block ward.', play: ctx => { ctx.leaveWard(9); } },
  tonic: { id: 'tonic', name: 'Tonic', cost: 1, type: 'skill', text: 'Heal 5 HP. Remove your Vulnerable.', play: ctx => { ctx.healSelf(5); ctx.removeVulnerable(); } },
  hearthfire: { id: 'hearthfire', name: 'Hearthfire', cost: 1, type: 'skill', text: 'Heal 3 HP. Leave a 4 Block ward.', play: ctx => { ctx.healSelf(3); ctx.leaveWard(4); } },
  pilfer: { id: 'pilfer', name: 'Pilfer', cost: 1, type: 'skill', text: 'Steal the enemy\u2019s oldest ward as your own.', play: ctx => { ctx.stealOldestWard(); } },
  mirrorward: { id: 'mirrorward', name: 'Mirror Ward', cost: 1, type: 'skill', text: 'Duplicate your newest ward.', play: ctx => { ctx.duplicateNewestWard(); } },
  rally: { id: 'rally', name: 'Rally', cost: 1, type: 'skill', text: 'Gain 1 Strength. Leave a 3 Block ward.', play: ctx => { ctx.gainStrength(1); ctx.leaveWard(3); } },
  sap: { id: 'sap', name: 'Sap', cost: 0, type: 'instant', text: 'Apply 1 Weak. Draw a card.', play: ctx => { ctx.applyWeak(1); ctx.drawCards(1); } },

  // ---- New powers ----
  juggernaut: { id: 'juggernaut', name: 'Juggernaut', cost: 2, type: 'power', text: 'Gain 2 Strength.', play: ctx => { ctx.gainStrength(2); } },
  whetstone: { id: 'whetstone', name: 'Whetstone', cost: 0, type: 'instant', text: 'Gain 1 Strength. Draw a card.', play: ctx => { ctx.gainStrength(1); ctx.drawCards(1); } },
  frenzy: { id: 'frenzy', name: 'Frenzy', cost: 1, type: 'power', text: 'Gain 1 Strength. Apply 1 Vulnerable to yourself.', play: ctx => { ctx.gainStrength(1); ctx.applyVulnerableToSelf(1); } },

  // ---- New asides ----
  embercurse: { id: 'embercurse', name: 'Ember Curse', cost: 1, type: 'aside', text: 'Curse yourself 3 rounds: lose 2 HP and gain 1 Energy at your turn start.', play: ctx => { ctx.leaveAside(2, 3, 'curseSelf'); } },
  thornbond: { id: 'thornbond', name: 'Thornbond', cost: 1, type: 'aside', text: 'Thorns 3 rounds: when a ward absorbs damage, the attacker loses 1 HP.', play: ctx => { ctx.leaveAside(1, 3, 'thornsSelf'); } },
  warbanner: { id: 'warbanner', name: 'War Banner', cost: 1, type: 'aside', text: 'Gain 1 Strength at your turn start for 2 rounds.', play: ctx => { ctx.leaveAside(1, 2, 'strengthSelf'); } },
  echo: { id: 'echo', name: 'Echo', cost: 1, type: 'aside', text: 'Repeat your last aside effect as a fresh aside.', play: ctx => { ctx.echoLastAside(); } },

  // ---- Expansion attacks ----
  ricochet: {
    id: 'ricochet', name: 'Ricochet', cost: 1, type: 'attack',
    text: 'Deal 2 damage. +2 per ward you have (max +6).',
    play: ctx => { ctx.dealDamage(2 + 2 * Math.min(3, ctx.selfWardCount)); },
  },
  // ---- Attack batch ----
  feint: {
    id: 'feint', name: 'Feint', cost: 0, type: 'attack',
    text: 'Deal 1 damage. Draw a card.',
    tags: ['physical', 'draw'],
    play: ctx => { ctx.dealDamage(1); ctx.drawCards(1); },
  },
  recklessswing: {
    id: 'recklessswing', name: 'Reckless Swing', cost: 0, type: 'attack',
    text: 'Deal 4 damage. Lose 2 HP.',
    tags: ['physical'],
    play: ctx => { ctx.dealDamage(4); ctx.loseHpSelf(2); },
  },
  knifetoss: {
    id: 'knifetoss', name: 'Knife Toss', cost: 0, type: 'attack',
    text: 'Deal 1 damage. Draw a card if you hold another attack.',
    tags: ['physical', 'draw'],
    play: ctx => {
      ctx.dealDamage(1);
      if (ctx.handTypes.filter(t => t === 'attack').length > 0) ctx.drawCards(1);
    },
  },
  serratededge: {
    id: 'serratededge', name: 'Serrated Edge', cost: 1, type: 'attack',
    text: 'Deal 3 damage. Apply 1 Bleed.',
    tags: ['bleed'],
    play: ctx => { const r = ctx.dealDamage(3); if (!r.lethal) ctx.applyBleed(1); },
  },
  frostlance: {
    id: 'frostlance', name: 'Frost Lance', cost: 1, type: 'attack',
    text: 'Deal 3 damage. Apply 1 Weak. Draw a card if the enemy has a ward.',
    tags: ['frost'],
    play: ctx => { const r = ctx.dealDamage(3); if (!r.lethal) ctx.applyWeak(1); if (ctx.targetWardCount > 0) ctx.drawCards(1); },
  },
  arcanebolt: {
    id: 'arcanebolt', name: 'Arcane Bolt', cost: 1, type: 'attack',
    text: 'Deal 4 damage. +2 if you have a ward.',
    tags: ['arcane'],
    play: ctx => { ctx.dealDamage(ctx.selfWardCount > 0 ? 6 : 4); },
  },
  wardbreaker: {
    id: 'wardbreaker', name: 'Ward Breaker', cost: 1, type: 'attack',
    text: 'Shatter the enemy\u2019s newest ward, then deal its Block as damage.',
    play: ctx => { const hp = ctx.shatterNewestWard(); if (hp > 0) ctx.dealDamage(hp); },
  },
  chainstrike: {
    id: 'chainstrike', name: 'Chain Strike', cost: 1, type: 'attack',
    text: 'Deal 2 damage. +1 per card still queued after this one.',
    play: ctx => { ctx.dealDamage(2 + ctx.queuedCount); },
  },
  pommelstrike: {
    id: 'pommelstrike', name: 'Pommel Strike', cost: 1, type: 'attack',
    text: 'Deal 4 damage. Draw a card if this is the last queued card.',
    tags: ['physical', 'draw'],
    play: ctx => { ctx.dealDamage(4); if (ctx.queuedCount === 0) ctx.drawCards(1); },
  },
  hexbolt: {
    id: 'hexbolt', name: 'Hex Bolt', cost: 1, type: 'attack',
    text: 'Deal 3 damage. +3 if the enemy has no wards.',
    tags: ['arcane'],
    play: ctx => { ctx.dealDamage(ctx.targetWardCount === 0 ? 6 : 3); },
  },
  momentum: {
    id: 'momentum', name: 'Momentum', cost: 1, type: 'attack',
    text: 'Deal 2 damage. +1 per other card you played this turn.',
    play: ctx => { ctx.dealDamage(2 + Math.max(0, ctx.cardsPlayedThisTurn - 1)); },
  },
  twinfang: {
    id: 'twinfang', name: 'Twin Fang', cost: 2, type: 'attack',
    text: 'Deal 2 damage twice. If the enemy is Bleeding, apply 2 Bleed.',
    tags: ['bleed'],
    play: ctx => {
      let lethal = false;
      for (let i = 0; i < 2; i++) { if (ctx.dealDamage(2).lethal) { lethal = true; break; } }
      if (!lethal && ctx.targetBleed > 0) ctx.applyBleed(2);
    },
  },
  glaciersmash: {
    id: 'glaciersmash', name: 'Glacier Smash', cost: 2, type: 'attack',
    text: 'Deal 6 damage. If the enemy is Vulnerable, apply 2 Weak.',
    tags: ['frost'],
    play: ctx => { const r = ctx.dealDamage(6); if (!r.lethal && ctx.targetVuln > 0) ctx.applyWeak(2); },
  },
  runicstrike: {
    id: 'runicstrike', name: 'Runic Strike', cost: 2, type: 'attack',
    text: 'Deal 5 damage. +5 if you have Strength.',
    tags: ['arcane'],
    play: ctx => { ctx.dealDamage(ctx.selfStrength > 0 ? 10 : 5); },
  },
  backstab: {
    id: 'backstab', name: 'Backstab', cost: 2, type: 'attack',
    text: 'Deal 8 damage if the enemy has no wards, otherwise 4.',
    play: ctx => { ctx.dealDamage(ctx.targetWardCount === 0 ? 8 : 4); },
  },
  soulrend: {
    id: 'soulrend', name: 'Soul Rend', cost: 2, type: 'attack',
    text: 'Deal 4 damage. Heal 2. Apply 1 Weak.',
    tags: ['arcane'],
    play: ctx => { const r = ctx.dealDamage(4); ctx.healSelf(2); if (!r.lethal) ctx.applyWeak(1); },
  },
  pyrestrike: {
    id: 'pyrestrike', name: 'Pyre Strike', cost: 2, type: 'attack',
    text: 'Deal 5 damage. +5 if the enemy carries a Fire mark.',
    tags: ['fire'],
    play: ctx => { ctx.dealDamage(ctx.targetTags.includes('fire') ? 10 : 5); },
  },
  assassinsverdict: {
    id: 'assassinsverdict', name: 'Assassin\u2019s Verdict', cost: 3, type: 'attack',
    text: 'Deal 8 damage, 16 if the enemy is below half HP.',
    play: ctx => { ctx.dealDamage(ctx.targetHp * 2 < ctx.targetMaxHp ? 16 : 8); },
  },
  bloodfrenzy: {
    id: 'bloodfrenzy', name: 'Blood Frenzy', cost: 3, type: 'attack',
    text: 'Deal 4 damage 3 times. Lose 1 HP per hit.',
    tags: ['bleed'],
    play: ctx => {
      for (let i = 0; i < 3; i++) {
        if (ctx.dealDamage(4).lethal) break;
        ctx.loseHpSelf(1);
      }
    },
  },
  colossuscleave: {
    id: 'colossuscleave', name: 'Colossus Cleave', cost: 3, type: 'attack',
    text: 'Deal 10 damage. Shatter the enemy\u2019s oldest ward.',
    tags: ['physical'],
    play: ctx => { const r = ctx.dealDamage(10); if (!r.lethal) ctx.shatterOldestWard(); },
  },
  perfectstrike: {
    id: 'perfectstrike', name: 'Perfect Strike', cost: 3, type: 'attack',
    text: 'Deal 10 damage. +2 per card in your hand.',
    play: ctx => { ctx.dealDamage(10 + 2 * ctx.handCount); },
  },
  apocalypse: {
    id: 'apocalypse', name: 'Apocalypse', cost: 4, type: 'attack',
    text: 'Deal 24 damage. Lose 8 HP.',
    tags: ['fire'],
    play: ctx => { ctx.dealDamage(24); ctx.loseHpSelf(8); },
  },
  unbrokenonslaught: {
    id: 'unbrokenonslaught', name: 'Unbroken Onslaught', cost: 4, type: 'attack',
    text: 'Deal 5 damage. +4 per ward you have (max +20).',
    play: ctx => { ctx.dealDamage(5 + Math.min(20, 4 * ctx.selfWardCount)); },
  },
  drainingslash: {
    id: 'drainingslash', name: 'Draining Slash', cost: 1, type: 'attack',
    text: 'Deal 2 damage. If the enemy is Poisoned, gain 1 Energy next turn.',
    tags: ['poison'],
    play: ctx => { ctx.dealDamage(2); if (ctx.targetPoison > 0) ctx.gainEnergy(1); },
  },
  whirlofblades: {
    id: 'whirlofblades', name: 'Whirl of Blades', cost: 2, type: 'attack',
    text: 'Deal 1 damage per card in your hand.',
    play: ctx => { ctx.dealDamage(ctx.handCount); },
  },

  // ---- Power batch ----
  thornaura: {
    id: 'thornaura', name: 'Thorn Aura', cost: 1, type: 'power',
    text: 'Whenever the enemy damages you, deal 1 damage to the enemy.',
    listener: { on: 'damageTaken', text: 'Deal 1 when the enemy damages you.', effect: ctx => { ctx.dealDamage(1); } },
    play: () => {},
  },
  soulharvest: {
    id: 'soulharvest', name: 'Soul Harvest', cost: 3, type: 'power',
    text: 'Whenever you deal damage, draw a card.',
    listener: { on: 'damageDealt', text: 'Draw 1 when you deal damage.', effect: ctx => { ctx.drawCards(1); } },
    play: () => {},
  },
  bloodprice: {
    id: 'bloodprice', name: 'Blood Price', cost: 1, type: 'power',
    text: 'Whenever the enemy damages you, draw a card.',
    listener: { on: 'damageTaken', text: 'Draw 1 when the enemy damages you.', effect: ctx => { ctx.drawCards(1); } },
    play: () => {},
  },
  sanctuary: {
    id: 'sanctuary', name: 'Sanctuary', cost: 2, type: 'power',
    text: 'Whenever you create a ward, heal 1 HP.',
    listener: { on: 'wardCreated', text: 'Heal 1 when you create a ward.', effect: ctx => { ctx.healSelf(1); } },
    play: () => {},
  },
  battletrance: {
    id: 'battletrance', name: 'Battle Trance', cost: 2, type: 'power',
    text: 'Whenever you play a card, leave a 1 Block ward.',
    listener: { on: 'cardPlayed', text: 'Leave a 1 Block ward when you play a card.', effect: ctx => { ctx.leaveWard(1); } },
    play: () => {},
  },
  wardecho: {
    id: 'wardecho', name: 'Ward Echo', cost: 2, type: 'power',
    text: 'Whenever you create a ward, 50% chance to leave a 1 Block ward.',
    listener: { on: 'wardCreated', chance: 50, text: '50%: leave a 1 Block ward when you create one.', effect: ctx => { ctx.leaveWard(1); } },
    play: () => {},
  },
  regeneration: {
    id: 'regeneration', name: 'Regeneration', cost: 2, type: 'power',
    text: 'At your turn start, heal 3 HP.',
    listener: { on: 'turnStarted', text: 'Heal 3 at your turn start.', effect: ctx => { ctx.healSelf(3); } },
    play: () => {},
  },
  bloodthirst: {
    id: 'bloodthirst', name: 'Bloodthirst', cost: 2, type: 'power',
    text: 'At your turn start, if you are below half HP, gain 2 Strength.',
    listener: {
      on: 'turnStarted',
      text: 'Below half HP at turn start: gain 2 Strength.',
      effect: ctx => { if (ctx.selfHp * 2 < ctx.selfMaxHp) ctx.gainStrength(2); },
    },
    play: () => {},
  },
  secondskin: {
    id: 'secondskin', name: 'Second Skin', cost: 2, type: 'power',
    text: 'Gain 5 max HP and heal 5 HP.',
    play: ctx => { ctx.gainMaxHp(5); },
  },
  deeppockets: {
    id: 'deeppockets', name: 'Deep Pockets', cost: 3, type: 'power',
    text: 'Gain 1 max Energy.',
    play: ctx => { ctx.gainMaxEnergy(1); },
  },
  cardsharp: {
    id: 'cardsharp', name: 'Card Sharp', cost: 2, type: 'power',
    text: 'Draw one extra card each turn.',
    play: ctx => { ctx.gainHandSize(1); },
  },
  livingwall: {
    id: 'livingwall', name: 'Living Wall', cost: 1, type: 'power',
    text: 'At your turn start, add 2 Block to your oldest ward.',
    listener: { on: 'turnStarted', text: 'Reinforce your oldest ward by 2 at turn start.', effect: ctx => { ctx.reinforceOldestWard(2); } },
    play: () => {},
  },
  sanguinebond: {
    id: 'sanguinebond', name: 'Sanguine Bond', cost: 2, type: 'power',
    text: 'Whenever you heal, deal 2 damage to the enemy.',
    listener: { on: 'hpHealed', text: 'Deal 2 when you heal.', effect: ctx => { ctx.dealDamage(2); } },
    play: () => {},
  },
  packleader: {
    id: 'packleader', name: 'Killer Instinct', cost: 2, type: 'power',
    text: 'Whenever you play an Attack, gain 1 Strength.',
    listener: {
      on: 'cardPlayed',
      text: 'Gain 1 Strength when you play an Attack.',
      effect: ctx => { if (ctx.cardType === 'attack') ctx.gainStrength(1); },
    },
    play: () => {},
  },
  duelistspoise: {
    id: 'duelistspoise', name: 'Duelist\u2019s Poise', cost: 3, type: 'power',
    text: 'Whenever you play an Instant, gain 1 Energy next turn.',
    listener: {
      on: 'cardPlayed',
      text: 'Gain 1 Energy next turn when you play an Instant.',
      effect: ctx => { if (ctx.cardType === 'instant') ctx.gainEnergyNextTurn(1); },
    },
    play: () => {},
  },
  arcaneward: {
    id: 'arcaneward', name: 'Arcane Ward', cost: 2, type: 'power',
    text: 'Whenever you play a Power, leave a 3 Block ward.',
    listener: {
      on: 'cardPlayed',
      text: 'Leave a 3 Block ward when you play a Power.',
      effect: ctx => { if (ctx.cardType === 'power') ctx.leaveWard(3); },
    },
    play: () => {},
  },
  vengefulecho: {
    id: 'vengefulecho', name: 'Vengeful Echo', cost: 2, type: 'power',
    text: 'Whenever the enemy damages you, apply 1 Vulnerable to the enemy.',
    listener: { on: 'damageTaken', text: 'Apply 1 Vulnerable when the enemy damages you.', effect: ctx => { ctx.applyVulnerable(1); } },
    play: () => {},
  },

  // ---- Skill batch ----
  brace: {
    id: 'brace', name: 'Brace', cost: 1, type: 'skill',
    text: 'Leave a 4 Block ward. +2 Block if you already have a ward.',
    tags: ['ward'],
    play: ctx => { ctx.leaveWard(4 + (ctx.selfWardCount > 0 ? 2 : 0)); },
  },
  wardtoss: {
    id: 'wardtoss', name: 'Ward Toss', cost: 1, type: 'skill',
    text: 'Shatter your oldest ward. Deal its Block as damage.',
    tags: ['physical'],
    play: ctx => { const block = ctx.shatterSelfOldestWard(); if (block > 0) ctx.dealDamage(block); },
  },
  aegis: {
    id: 'aegis', name: 'Aegis', cost: 2, type: 'skill',
    text: 'Leave an 8 Block ward. When shattered: deal 2 damage.',
    tags: ['ward'],
    play: ctx => { ctx.leaveWard(8, { spike: 2 }); },
  },
  bloodward: {
    id: 'bloodward', name: 'Blood Ward', cost: 1, type: 'skill',
    text: 'Lose 3 HP. Leave a 7 Block ward.',
    tags: ['ward'],
    play: ctx => { ctx.loseHpSelf(3); ctx.leaveWard(7); },
  },
  perfectguard: {
    id: 'perfectguard', name: 'Perfect Guard', cost: 2, type: 'skill',
    text: 'Leave a 5 Block ward. +7 if your hand is empty.',
    tags: ['ward'],
    play: ctx => { ctx.leaveWard(5 + (ctx.handCount === 0 ? 7 : 0)); },
  },
  rallyingcry: {
    id: 'rallyingcry', name: 'Rallying Cry', cost: 1, type: 'skill',
    text: 'Gain 1 Strength per ward you have.',
    play: ctx => { if (ctx.selfWardCount > 0) ctx.gainStrength(ctx.selfWardCount); },
  },
  wardingflow: {
    id: 'wardingflow', name: 'Warding Flow', cost: 1, type: 'skill',
    text: 'Leave a 3 Block ward. Draw a card if you already have a ward.',
    tags: ['ward', 'draw'],
    play: ctx => { const had = ctx.selfWardCount > 0; ctx.leaveWard(3); if (had) ctx.drawCards(1); },
  },
  mend: {
    id: 'mend', name: 'Mend', cost: 1, type: 'skill',
    text: 'Heal 5 HP.',
    tags: ['heal'],
    play: ctx => { ctx.healSelf(5); },
  },
  fielddressing: {
    id: 'fielddressing', name: 'Field Dressing', cost: 0, type: 'skill',
    text: 'Heal 2 HP, or 4 if you are below half HP.',
    tags: ['heal'],
    play: ctx => { ctx.healSelf(ctx.selfHp * 2 < ctx.selfMaxHp ? 4 : 2); },
  },
  bloodbath: {
    id: 'bloodbath', name: 'Bloodbath', cost: 1, type: 'skill',
    text: 'Heal 3 HP. If you are Bleeding, heal 6 instead and remove 1 Bleed.',
    tags: ['heal'],
    play: ctx => {
      if (ctx.selfBleed > 0) { ctx.removeBleed(1); ctx.healSelf(6); } else ctx.healSelf(3);
    },
  },
  tacticalread: {
    id: 'tacticalread', name: 'Tactical Read', cost: 1, type: 'skill',
    text: 'Draw 2 cards.',
    tags: ['draw'],
    play: ctx => { ctx.drawCards(2); },
  },
  quickstudy: {
    id: 'quickstudy', name: 'Quick Study', cost: 0, type: 'skill',
    text: 'Draw a card. Draw another if you played another card this turn.',
    tags: ['draw'],
    play: ctx => { ctx.drawCards(1); if (ctx.cardsPlayedThisTurn > 1) ctx.drawCards(1); },
  },
  overclock: {
    id: 'overclock', name: 'Frenzied Cast', cost: 1, type: 'skill',
    text: 'Gain 1 Energy next turn. Draw 2 cards. Apply 1 Weak to yourself.',
    tags: ['energy', 'draw'],
    play: ctx => { ctx.gainEnergy(1); ctx.drawCards(2); ctx.applyWeakToSelf(1); },
  },
  disarm: {
    id: 'disarm', name: 'Disarm', cost: 1, type: 'skill',
    text: 'Apply 2 Weak.',
    play: ctx => { ctx.applyWeak(2); },
  },
  expose: {
    id: 'expose', name: 'Expose', cost: 1, type: 'skill',
    text: 'Apply 2 Vulnerable.',
    play: ctx => { ctx.applyVulnerable(2); },
  },
  purge: {
    id: 'purge', name: 'Purge', cost: 2, type: 'skill',
    text: 'Remove your Weak, Vulnerable and Bleed. Heal 2 HP.',
    tags: ['heal'],
    play: ctx => { ctx.removeWeak(); ctx.removeVulnerable(); ctx.removeBleed(ctx.selfBleed); ctx.healSelf(2); },
  },
  shieldwall: {
    id: 'shieldwall', name: 'Shield Wall', cost: 2, type: 'skill',
    text: 'Leave a 3 Block ward. +1 Block per card in hand.',
    tags: ['ward'],
    play: ctx => { ctx.leaveWard(3 + ctx.handCount); },
  },

  // ---- Aside batch: tag marks ----
  ignite: {
    id: 'ignite', name: 'Ignite', cost: 1, type: 'aside',
    text: 'Deal 1 damage. Leave a Fire mark for 2 rounds.',
    tags: ['fire'],
    play: ctx => { ctx.dealDamage(1); ctx.leaveAsideOnTarget(0, 2, 'mark'); },
  },
  frostvial: {
    id: 'frostvial', name: 'Frost Vial', cost: 1, type: 'aside',
    text: 'Apply 1 Weak. Leave a Frost mark for 2 rounds.',
    tags: ['frost'],
    play: ctx => { ctx.applyWeak(1); ctx.leaveAsideOnTarget(0, 2, 'mark'); },
  },
  hexmark: {
    id: 'hexmark', name: 'Hex Mark', cost: 1, type: 'aside',
    text: 'Apply 1 Vulnerable. Leave an Arcane mark for 2 rounds.',
    tags: ['arcane'],
    play: ctx => { ctx.applyVulnerable(1); ctx.leaveAsideOnTarget(0, 2, 'mark'); },
  },
  bloodmark: {
    id: 'bloodmark', name: 'Blood Mark', cost: 1, type: 'aside',
    text: 'Apply 1 Bleed. Leave a Bleed mark for 2 rounds.',
    tags: ['bleed'],
    play: ctx => { ctx.applyBleed(1); ctx.leaveAsideOnTarget(0, 2, 'mark'); },
  },
  ironmark: {
    id: 'ironmark', name: 'Iron Mark', cost: 1, type: 'aside',
    text: 'Deal 2 damage. Leave a Physical mark on the enemy for 2 rounds.',
    tags: ['physical'],
    play: ctx => { ctx.dealDamage(2); ctx.leaveAsideOnTarget(0, 2, 'mark'); },
  },

  // ---- Aside batch: temporary listeners ----
  bloodlust: {
    id: 'bloodlust', name: 'Bloodlust', cost: 1, type: 'aside',
    text: '2 rounds: whenever you heal, deal 1 damage to the enemy.',
    listener: { on: 'hpHealed', text: 'Deal 1 when you heal.', effect: ctx => { ctx.dealDamage(1); } },
    play: ctx => { ctx.leaveAside(0, 2, 'mark'); },
  },
  guardianangel: {
    id: 'guardianangel', name: 'Guardian Angel', cost: 2, type: 'aside',
    text: '3 rounds: whenever the enemy damages you, leave a 1 Block ward.',
    listener: { on: 'damageTaken', text: 'Leave a 1 Block ward when the enemy damages you.', effect: ctx => { ctx.leaveWard(1); } },
    play: ctx => { ctx.leaveAside(0, 3, 'mark'); },
  },
  vengeance: {
    id: 'vengeance', name: 'Vengeance', cost: 1, type: 'aside',
    text: '2 rounds: whenever the enemy damages you, deal 2 damage to the enemy.',
    listener: { on: 'damageTaken', text: 'Deal 2 when the enemy damages you.', effect: ctx => { ctx.dealDamage(2); } },
    play: ctx => { ctx.leaveAside(0, 2, 'mark'); },
  },
  study: {
    id: 'study', name: 'Contingency', cost: 1, type: 'aside',
    text: '3 rounds: whenever you play an Instant, draw a card.',
    listener: {
      on: 'cardPlayed',
      text: 'Draw 1 when you play an Instant.',
      effect: ctx => { if (ctx.cardType === 'instant') ctx.drawCards(1); },
    },
    play: ctx => { ctx.leaveAside(0, 3, 'mark'); },
  },
  battlerhythm: {
    id: 'battlerhythm', name: 'Battle Rhythm', cost: 1, type: 'aside',
    text: '2 rounds: whenever you play an Attack, leave a 1 Block ward.',
    listener: {
      on: 'cardPlayed',
      text: 'Leave a 1 Block ward when you play an Attack.',
      effect: ctx => { if (ctx.cardType === 'attack') ctx.leaveWard(1); },
    },
    play: ctx => { ctx.leaveAside(0, 2, 'mark'); },
  },
  arcanecho: {
    id: 'arcanecho', name: 'Arcane Echo', cost: 2, type: 'aside',
    text: '3 rounds: whenever you play a Power, gain 1 Energy next turn.',
    listener: {
      on: 'cardPlayed',
      text: 'Gain 1 Energy next turn when you play a Power.',
      effect: ctx => { if (ctx.cardType === 'power') ctx.gainEnergyNextTurn(1); },
    },
    play: ctx => { ctx.leaveAside(0, 3, 'mark'); },
  },

  // ---- Instant batch ----
  readtheroom: {
    id: 'readtheroom', name: 'Take the Measure', cost: 0, type: 'instant',
    text: 'Draw a card. Draw another if the enemy has a ward.',
    tags: ['draw'],
    play: ctx => { ctx.drawCards(1); if (ctx.targetWardCount > 0) ctx.drawCards(1); },
  },
  hexsnap: {
    id: 'hexsnap', name: 'Hex Snap', cost: 0, type: 'instant',
    text: 'Draw a card. Draw another if the enemy has an aside.',
    tags: ['draw', 'arcane'],
    play: ctx => { ctx.drawCards(1); if (ctx.targetAsideCount > 0) ctx.drawCards(1); },
  },
  smokestep: {
    id: 'smokestep', name: 'Smoke Step', cost: 0, type: 'instant',
    text: 'Apply 1 Weak. Draw a card if the enemy has a ward.',
    play: ctx => { ctx.applyWeak(1); if (ctx.targetWardCount > 0) ctx.drawCards(1); },
  },
  arcanespark: {
    id: 'arcanespark', name: 'Arcane Spark', cost: 0, type: 'instant',
    text: 'Gain 1 Energy. Draw a card if you have a ward.',
    tags: ['energy', 'arcane'],
    play: ctx => { ctx.gainEnergy(1); if (ctx.selfWardCount > 0) ctx.drawCards(1); },
  },
  invigorate: {
    id: 'invigorate', name: 'Blood Rush', cost: 0, type: 'instant',
    text: 'Gain 1 Energy. Draw a card. Lose 1 HP.',
    tags: ['energy', 'draw'],
    play: ctx => { ctx.gainEnergy(1); ctx.drawCards(1); ctx.loseHpSelf(1); },
  },
  cleansepulse: {
    id: 'cleansepulse', name: 'Cleanse Pulse', cost: 0, type: 'instant',
    text: 'Remove your Weak. Draw a card.',
    play: ctx => { ctx.removeWeak(); ctx.drawCards(1); },
  },
  battlefocus: {
    id: 'battlefocus', name: 'Battle Focus', cost: 0, type: 'instant',
    text: 'Your next Attack this turn also applies 1 Vulnerable.',
    play: ctx => { ctx.empowerNextAttackVuln(1); },
  },
  dash: {
    id: 'dash', name: 'Footwork', cost: 0, type: 'instant',
    text: 'Draw a card. Gain 1 Energy if you hold an Attack.',
    tags: ['draw'],
    play: ctx => { ctx.drawCards(1); if (ctx.handTypes.includes('attack')) ctx.gainEnergy(1); },
  },
  venomsnap: {
    id: 'venomsnap', name: 'Venom Snap', cost: 0, type: 'instant',
    text: 'Poison 1 round: 1 damage at enemy turn start.',
    tags: ['poison'],
    play: ctx => { ctx.poisonAside(1, 1); },
  },
  frostsnap: {
    id: 'frostsnap', name: 'Frost Snap', cost: 0, type: 'instant',
    text: 'Apply 1 Weak. Draw a card if the enemy has a Frost mark.',
    tags: ['frost'],
    play: ctx => { ctx.applyWeak(1); if (ctx.targetTags.includes('frost')) ctx.drawCards(1); },
  },
  embersnap: {
    id: 'embersnap', name: 'Ember Snap', cost: 0, type: 'instant',
    text: 'Deal 1 damage. +3 if the enemy has a Fire mark.',
    tags: ['fire'],
    play: ctx => { ctx.dealDamage(ctx.targetTags.includes('fire') ? 4 : 1); },
  },
  frostward: {
    id: 'frostward', name: 'Frost Ward', cost: 0, type: 'instant',
    text: 'Leave a 2 Block ward. Apply 1 Weak to yourself.',
    tags: ['ward', 'frost'],
    play: ctx => { ctx.leaveWard(2); ctx.applyWeakToSelf(1); },
  },
  soulspark: {
    id: 'soulspark', name: 'Soul Spark', cost: 0, type: 'instant',
    text: 'Heal 1 HP. Draw a card if you are below half HP.',
    tags: ['heal'],
    play: ctx => { const low = ctx.selfHp * 2 < ctx.selfMaxHp; ctx.healSelf(1); if (low) ctx.drawCards(1); },
  },
  duelistsgambit: {
    id: 'duelistsgambit', name: 'Duelist\u2019s Gambit', cost: 0, type: 'instant',
    text: 'Draw 2 cards. Apply 1 Vulnerable to yourself.',
    tags: ['draw'],
    play: ctx => { ctx.drawCards(2); ctx.applyVulnerableToSelf(1); },
  },
  channel: {
    id: 'channel', name: 'Channel', cost: 0, type: 'instant',
    text: 'Gain 1 Energy. Apply 1 Vulnerable to yourself.',
    tags: ['energy'],
    play: ctx => { ctx.gainEnergy(1); ctx.applyVulnerableToSelf(1); },
  },

  // ---- Class cards: Warden ----
  shieldline: {
    id: 'shieldline', name: 'Shield Line', cost: 2, type: 'skill',
    text: 'Leave a 3 Block ward. Reinforce your oldest ward by 3.',
    tags: ['ward'],
    play: ctx => { ctx.leaveWard(3); ctx.reinforceOldestWard(3); },
  },
  ironretort: {
    id: 'ironretort', name: 'Iron Retort', cost: 2, type: 'attack',
    text: 'Deal damage equal to your total ward Block (max 10).',
    tags: ['ward'],
    play: ctx => { ctx.dealDamage(Math.min(10, ctx.selfWardTotal)); },
  },
  stoneborn: {
    id: 'stoneborn', name: 'Stoneborn', cost: 2, type: 'power',
    text: 'Whenever you create a ward, gain 1 Strength.',
    listener: { on: 'wardCreated', text: 'Gain 1 Strength when you create a ward.', effect: ctx => { ctx.gainStrength(1); } },
    play: () => {},
  },
  wardensresolve: {
    id: 'wardensresolve', name: 'Warden\u2019s Resolve', cost: 1, type: 'power',
    text: 'Whenever the enemy damages you, leave a 1 Block ward.',
    listener: { on: 'damageTaken', text: 'Leave a 1 Block ward when the enemy damages you.', effect: ctx => { ctx.leaveWard(1); } },
    play: () => {},
  },
  wardensoath: {
    id: 'wardensoath', name: 'Warden\u2019s Oath', cost: 1, type: 'aside',
    text: '3 rounds: at your turn start, leave a 2 Block ward.',
    listener: { on: 'turnStarted', text: 'Leave a 2 Block ward at turn start.', effect: ctx => { ctx.leaveWard(2); } },
    play: ctx => { ctx.leaveAside(0, 3, 'mark'); },
  },
  crushingwall: {
    id: 'crushingwall', name: 'Crushing Wall', cost: 2, type: 'attack',
    text: 'Deal 4 damage. +2 per ward you have.',
    tags: ['ward'],
    play: ctx => { ctx.dealDamage(4 + 2 * ctx.selfWardCount); },
  },
  reprieve: {
    id: 'reprieve', name: 'Reprieve', cost: 0, type: 'instant',
    text: 'Reinforce your oldest ward by 3. Draw a card.',
    tags: ['ward', 'draw'],
    play: ctx => { ctx.reinforceOldestWard(3); ctx.drawCards(1); },
  },
  unyielding: {
    id: 'unyielding', name: 'Unyielding', cost: 2, type: 'skill',
    text: 'Heal 3 HP per ward you have.',
    tags: ['heal', 'ward'],
    play: ctx => { if (ctx.selfWardCount > 0) ctx.healSelf(3 * ctx.selfWardCount); },
  },

  // ---- Class cards: Assassin ----
  cutthroat: {
    id: 'cutthroat', name: 'Cutthroat', cost: 1, type: 'attack',
    text: 'Deal 3 damage. +3 if the enemy is Bleeding.',
    tags: ['bleed'],
    play: ctx => { ctx.dealDamage(ctx.targetBleed > 0 ? 6 : 3); },
  },
  exsanguinate: {
    id: 'exsanguinate', name: 'Exsanguinate', cost: 2, type: 'attack',
    text: 'Deal 2 damage plus the enemy\u2019s Bleed, then remove it.',
    tags: ['bleed'],
    play: ctx => { ctx.dealDamage(2); ctx.consumeBleed(); },
  },
  thousandcuts: {
    id: 'thousandcuts', name: 'Thousand Cuts', cost: 0, type: 'attack',
    text: 'Deal 1 damage. Apply 1 Bleed.',
    tags: ['bleed'],
    play: ctx => { ctx.dealDamage(1); ctx.applyBleed(1); },
  },
  shadowstep: {
    id: 'shadowstep', name: 'Shadowstep', cost: 0, type: 'instant',
    text: 'Draw 2 cards. Gain 1 Energy if the enemy has a ward.',
    tags: ['draw'],
    play: ctx => { ctx.drawCards(2); if (ctx.targetWardCount > 0) ctx.gainEnergy(1); },
  },
  markedfordeath: {
    id: 'markedfordeath', name: 'Marked for Death', cost: 1, type: 'aside',
    text: '2 rounds: at your turn start, apply 1 Bleed to the enemy.',
    tags: ['bleed'],
    listener: { on: 'turnStarted', text: 'Apply 1 Bleed at turn start.', effect: ctx => { ctx.applyBleed(1); } },
    play: ctx => { ctx.leaveAside(0, 2, 'mark'); },
  },
  assassinspoise: {
    id: 'assassinspoise', name: 'Assassin\u2019s Poise', cost: 1, type: 'power',
    text: 'Whenever you deal damage, 25% chance to apply 1 Bleed.',
    listener: { on: 'damageDealt', chance: 25, text: '25%: apply 1 Bleed when you deal damage.', effect: ctx => { ctx.applyBleed(1); } },
    play: () => {},
  },
  deathmark: {
    id: 'deathmark', name: 'Death Mark', cost: 1, type: 'skill',
    text: 'Apply 3 Bleed.',
    tags: ['bleed'],
    play: ctx => { ctx.applyBleed(3); },
  },
  lethaltempo: {
    id: 'lethaltempo', name: 'Killing Rhythm', cost: 2, type: 'skill',
    text: 'Gain 3 Strength. Gain 2 more if the enemy is Bleeding.',
    play: ctx => { ctx.gainStrength(ctx.targetBleed > 0 ? 5 : 3); },
  },

  // ---- Class cards: Berserker ----
  bloodoffering: {
    id: 'bloodoffering', name: 'Blood Offering', cost: 0, type: 'instant',
    text: 'Lose 3 HP. Gain 3 Energy.',
    tags: ['energy'],
    play: ctx => { ctx.loseHpSelf(3); ctx.gainEnergy(3); },
  },
  recklesscharge: {
    id: 'recklesscharge', name: 'Reckless Charge', cost: 1, type: 'attack',
    text: 'Deal 6 damage. Lose 2 HP.',
    play: ctx => { ctx.dealDamage(6); ctx.loseHpSelf(2); },
  },
  lastgasp: {
    id: 'lastgasp', name: 'Last Gasp', cost: 2, type: 'attack',
    text: 'Deal 5 damage. +5 if you are below half HP.',
    play: ctx => { ctx.dealDamage(ctx.selfHp * 2 < ctx.selfMaxHp ? 10 : 5); },
  },
  bloodrage: {
    id: 'bloodrage', name: 'Bloodrage', cost: 1, type: 'power',
    text: 'Whenever the enemy damages you, gain 1 Strength.',
    listener: { on: 'damageTaken', text: 'Gain 1 Strength when the enemy damages you.', effect: ctx => { ctx.gainStrength(1); } },
    play: () => {},
  },
  painengine: {
    id: 'painengine', name: 'Pain Engine', cost: 2, type: 'skill',
    text: 'Lose 4 HP. Draw 3 cards. Gain 1 Energy.',
    tags: ['draw', 'energy'],
    play: ctx => { ctx.loseHpSelf(4); ctx.drawCards(3); ctx.gainEnergy(1); },
  },
  ragebound: {
    id: 'ragebound', name: 'Ragebound', cost: 1, type: 'aside',
    text: '3 rounds: at your turn start, lose 1 HP and gain 1 Strength.',
    listener: {
      on: 'turnStarted',
      text: 'Lose 1 HP and gain 1 Strength at turn start.',
      effect: ctx => { ctx.loseHpSelf(1); ctx.gainStrength(1); },
    },
    play: ctx => { ctx.leaveAside(0, 3, 'mark'); },
  },
  crimsonsurge: {
    id: 'crimsonsurge', name: 'Crimson Surge', cost: 0, type: 'instant',
    text: 'Gain 1 Strength. Your next Attack this turn deals +1 damage.',
    play: ctx => { ctx.gainStrength(1); ctx.empowerNextAttack(1); },
  },
  undying: {
    id: 'undying', name: 'Undying', cost: 3, type: 'skill',
    text: 'Heal 8 HP. If you are below half HP, heal 8 more.',
    tags: ['heal'],
    play: ctx => {
      const low = ctx.selfHp * 2 < ctx.selfMaxHp;
      ctx.healSelf(8);
      if (low) ctx.healSelf(8);
    },
  },

  // ---- Class cards: Arcanist ----
  sigilofpower: {
    id: 'sigilofpower', name: 'Sigil of Power', cost: 2, type: 'power',
    text: 'Whenever you play a Power, gain 1 Energy next turn.',
    listener: {
      on: 'cardPlayed',
      text: 'Gain 1 Energy next turn when you play a Power.',
      effect: ctx => { if (ctx.cardType === 'power') ctx.gainEnergyNextTurn(1); },
    },
    play: () => {},
  },
  arcanemissile: {
    id: 'arcanemissile', name: 'Arcane Missile', cost: 1, type: 'attack',
    text: 'Deal 4 damage. +2 per Power you have.',
    tags: ['arcane'],
    play: ctx => { ctx.dealDamage(4 + 2 * ctx.selfPowerCount); },
  },
  runicbarrier: {
    id: 'runicbarrier', name: 'Runic Barrier', cost: 1, type: 'skill',
    text: 'Leave a 3 Block ward. Leave 2 more if you played a Power this turn.',
    tags: ['ward'],
    play: ctx => { ctx.leaveWard(3); if (ctx.playedTypesThisTurn.includes('power')) ctx.leaveWard(2); },
  },
  manaburn: {
    id: 'manaburn', name: 'Mana Burn', cost: 2, type: 'attack',
    text: 'Deal 4 damage. +2 per Power you have.',
    tags: ['arcane'],
    play: ctx => { ctx.dealDamage(4 + 2 * ctx.selfPowerCount); },
  },
  spellweave: {
    id: 'spellweave', name: 'Spellweave', cost: 2, type: 'power',
    text: 'Whenever you play a Power, draw a card.',
    listener: {
      on: 'cardPlayed',
      text: 'Draw 1 when you play a Power.',
      effect: ctx => { if (ctx.cardType === 'power') ctx.drawCards(1); },
    },
    play: () => {},
  },
  insight: {
    id: 'insight', name: 'Insight', cost: 0, type: 'instant',
    text: 'Draw 2 cards. Gain 1 Energy if you have a Power.',
    tags: ['draw'],
    play: ctx => { ctx.drawCards(2); if (ctx.selfPowerCount > 0) ctx.gainEnergy(1); },
  },
  arcanemark: {
    id: 'arcanemark', name: 'Arcane Mark', cost: 1, type: 'aside',
    text: '2 rounds: at your turn start, gain 1 Energy.',
    tags: ['arcane'],
    listener: { on: 'turnStarted', text: 'Gain 1 Energy at turn start.', effect: ctx => { ctx.gainEnergy(1); } },
    play: ctx => { ctx.leaveAside(0, 2, 'mark'); },
  },
  counterspell: {
    id: 'counterspell', name: 'Counterspell', cost: 1, type: 'skill',
    text: 'Remove the enemy\u2019s newest aside. Draw a card.',
    play: ctx => { ctx.removeNewestEnemyAside(); ctx.drawCards(1); },
  },

  // ---- Class cards: Oracle ----
  foresight: {
    id: 'foresight', name: 'Foresight', cost: 0, type: 'instant',
    text: 'Draw a card. Draw 1 more per aside you have (max 2 more).',
    tags: ['draw'],
    play: ctx => { ctx.drawCards(1 + Math.min(2, ctx.selfAsideCount)); },
  },
  hexweaver: {
    id: 'hexweaver', name: 'Hex Weaver', cost: 1, type: 'attack',
    text: 'Deal 2 damage. Apply 1 Weak. Apply 1 Vulnerable if the enemy has no wards.',
    tags: ['arcane'],
    play: ctx => { const r = ctx.dealDamage(2); if (!r.lethal) ctx.applyWeak(1); if (ctx.targetWardCount === 0) ctx.applyVulnerable(1); },
  },
  eternalflame: {
    id: 'eternalflame', name: 'Eternal Flame', cost: 1, type: 'aside',
    text: '3 rounds: at your turn start, deal 2 damage to the enemy.',
    tags: ['fire'],
    listener: { on: 'turnStarted', text: 'Deal 2 damage at turn start.', effect: ctx => { ctx.dealDamage(2); } },
    play: ctx => { ctx.leaveAside(0, 3, 'mark'); },
  },
  omen: {
    id: 'omen', name: 'Omen', cost: 2, type: 'skill',
    text: 'Apply 2 Vulnerable. Apply 2 more if the enemy has an aside.',
    play: ctx => {
      const extra = ctx.targetAsideCount > 0;
      ctx.applyVulnerable(2);
      if (extra) ctx.applyVulnerable(2);
    },
  },
  temporalecho: {
    id: 'temporalecho', name: 'Temporal Echo', cost: 2, type: 'power',
    text: 'Whenever you play an Aside, draw a card.',
    listener: {
      on: 'cardPlayed',
      text: 'Draw a card when you play an Aside.',
      effect: ctx => { if (ctx.cardType === 'aside') ctx.drawCards(1); },
    },
    play: () => {},
  },
  cursedveil: {
    id: 'cursedveil', name: 'Cursed Veil', cost: 1, type: 'aside',
    text: '2 rounds: at the enemy turn start, apply 2 Weak.',
    play: ctx => { ctx.leaveAsideOnTarget(2, 2, 'weakHolder'); },
  },
  doomsight: {
    id: 'doomsight', name: 'Doom Sight', cost: 2, type: 'attack',
    text: 'Deal 3 damage. +1 per aside on the enemy.',
    tags: ['arcane'],
    play: ctx => { ctx.dealDamage(3 + ctx.targetAsideCount); },
  },
  fatesealer: {
    id: 'fatesealer', name: 'Fate Sealer', cost: 1, type: 'attack',
    text: 'Deal 3 damage. Draw a card if the enemy has an aside.',
    tags: ['draw'],
    play: ctx => { ctx.dealDamage(3); if (ctx.targetAsideCount > 0) ctx.drawCards(1); },
  },

  // ---- Class cards: Duelist ----
  perfecttiming: {
    id: 'perfecttiming', name: 'Perfect Timing', cost: 0, type: 'instant',
    text: 'Draw a card. Gain 1 Energy if your hand is full.',
    tags: ['draw'],
    play: ctx => { ctx.drawCards(1); if (ctx.handCount >= ctx.selfHandSize) ctx.gainEnergy(1); },
  },
  bladedance: {
    id: 'bladedance', name: 'Blade Dance', cost: 1, type: 'attack',
    text: 'Deal 2 damage. +1 per other Instant in hand.',
    play: ctx => { ctx.dealDamage(2 + ctx.handTypes.filter(t => t === 'instant').length); },
  },
  quickwits: {
    id: 'quickwits', name: 'Quick Wits', cost: 1, type: 'skill',
    text: 'Draw 2 cards. Draw 1 more if you played an Instant this turn.',
    tags: ['draw'],
    play: ctx => { ctx.drawCards(2); if (ctx.playedTypesThisTurn.includes('instant')) ctx.drawCards(1); },
  },
  perfectform: {
    id: 'perfectform', name: 'Perfect Form', cost: 2, type: 'power',
    text: 'Whenever you play an Instant, gain 1 Strength.',
    listener: {
      on: 'cardPlayed',
      text: 'Gain 1 Strength when you play an Instant.',
      effect: ctx => { if (ctx.cardType === 'instant') ctx.gainStrength(1); },
    },
    play: () => {},
  },
  fencerspoise: {
    id: 'fencerspoise', name: 'Fencer\u2019s Poise', cost: 1, type: 'aside',
    text: '2 rounds: at your turn start, draw a card.',
    tags: ['draw'],
    listener: { on: 'turnStarted', text: 'Draw a card at turn start.', effect: ctx => { ctx.drawCards(1); } },
    play: ctx => { ctx.leaveAside(0, 2, 'mark'); },
  },
  counterplay: {
    id: 'counterplay', name: 'Parry', cost: 1, type: 'skill',
    text: 'Leave a 3 Block ward. Draw a card if you played an Instant this turn.',
    tags: ['ward', 'draw'],
    play: ctx => { ctx.leaveWard(3); if (ctx.playedTypesThisTurn.includes('instant')) ctx.drawCards(1); },
  },
  ripostecut: {
    id: 'ripostecut', name: 'Riposte Cut', cost: 0, type: 'attack',
    text: 'Deal 1 damage. +3 if the enemy hit you last turn.',
    play: ctx => { ctx.dealDamage(ctx.targetDealtDamageLastTurn ? 4 : 1); },
  },
  finalflourish: {
    id: 'finalflourish', name: 'Final Flourish', cost: 3, type: 'attack',
    text: 'Deal 4 damage. +2 per Instant played this turn.',
    play: ctx => { ctx.dealDamage(4 + 2 * ctx.playedTypesThisTurn.filter(t => t === 'instant').length); },
  },

  // ---- Pool fillers ----
  bloodtithe: {
    id: 'bloodtithe', name: 'Blood Tithe', cost: 1, type: 'aside',
    text: '2 rounds: at your turn start, deal 2 damage and lose 1 HP.',
    listener: {
      on: 'turnStarted',
      text: 'Deal 2 damage and lose 1 HP at turn start.',
      effect: ctx => { ctx.dealDamage(2); ctx.loseHpSelf(1); },
    },
    play: ctx => { ctx.leaveAside(0, 2, 'mark'); },
  },
  overwhelm: {
    id: 'overwhelm', name: 'Overwhelm', cost: 2, type: 'attack',
    text: 'Deal 4 damage. +4 if the enemy has 3 or more asides.',
    play: ctx => { ctx.dealDamage(4 + (ctx.targetAsideCount >= 3 ? 4 : 0)); },
  },
  bloodhound: {
    id: 'bloodhound', name: 'Bloodhound', cost: 1, type: 'attack',
    text: 'Deal 2 damage. Draw a card if the enemy is Bleeding.',
    tags: ['bleed', 'draw'],
    play: ctx => { ctx.dealDamage(2); if (ctx.targetBleed > 0) ctx.drawCards(1); },
  },
  sacrificialshield: {
    id: 'sacrificialshield', name: 'Sacrificial Shield', cost: 1, type: 'skill',
    text: 'Shatter your oldest ward. If you do, gain 2 Energy next turn.',
    tags: ['energy'],
    play: ctx => { if (ctx.selfWardCount > 0) { ctx.shatterSelfOldestWard(); ctx.gainEnergy(2); } },
  },
  leyline: {
    id: 'leyline', name: 'Ley Line', cost: 1, type: 'power',
    text: 'Whenever you play an Aside, leave a 1 Block ward.',
    listener: {
      on: 'cardPlayed',
      text: 'Leave a 1 Block ward when you play an Aside.',
      effect: ctx => { if (ctx.cardType === 'aside') ctx.leaveWard(1); },
    },
    play: () => {},
  },
  gather: {
    id: 'gather', name: 'Gather', cost: 0, type: 'instant',
    text: 'Draw a card. Gain 1 Energy if you have 3 or more cards in hand.',
    tags: ['draw'],
    play: ctx => { ctx.drawCards(1); if (ctx.handCount >= 3) ctx.gainEnergy(1); },
  },
  wardingblade: {
    id: 'wardingblade', name: 'Warding Blade', cost: 1, type: 'attack',
    text: 'Deal 3 damage. Leave a 2 Block ward.',
    tags: ['ward'],
    play: ctx => { ctx.dealDamage(3); ctx.leaveWard(2); },
  },
  hamstring: {
    id: 'hamstring', name: 'Hamstring', cost: 1, type: 'attack',
    text: 'Deal 4 damage. Apply 1 Weak.',
    play: ctx => { const r = ctx.dealDamage(4); if (!r.lethal) ctx.applyWeak(1); },
  },
  opportunist: {
    id: 'opportunist', name: 'Opportunist', cost: 1, type: 'attack',
    text: 'Deal 4 damage. +4 if enemy is Weak.',
    play: ctx => { ctx.dealDamage(ctx.targetWeak > 0 ? 8 : 4); },
  },
  finisher: {
    id: 'finisher', name: 'Finisher', cost: 2, type: 'attack',
    text: 'Deal 7 damage. +5 if enemy has 10 HP or less.',
    play: ctx => {
      const low = ctx.targetHp > 0 && ctx.targetHp <= 10;
      const r = ctx.dealDamage(7);
      if (low && !r.lethal) ctx.dealDamage(5);
    },
  },
  shieldbash: {
    id: 'shieldbash', name: 'Shield Bash', cost: 1, type: 'attack',
    text: 'Deal damage equal to your oldest ward\u2019s Block (max 6). The ward stays.',
    play: ctx => { ctx.dealDamage(Math.min(6, ctx.selfOldestWardHp)); },
  },
  barrage: {
    id: 'barrage', name: 'Barrage', cost: 2, type: 'attack',
    text: 'Deal 2 damage 3 times.',
    play: ctx => { for (let i = 0; i < 3; i++) { if (ctx.dealDamage(2).lethal) break; } },
  },
  lifedrinker: {
    id: 'lifedrinker', name: 'Lifedrinker', cost: 1, type: 'attack',
    text: 'Deal 3 damage. Heal half the HP damage dealt.',
    play: ctx => {
      const r = ctx.dealDamage(3);
      const heal = Math.floor(r.hpLoss / 2);
      if (heal > 0) ctx.healSelf(heal);
    },
  },
  gambit: {
    id: 'gambit', name: 'Gambit', cost: 1, type: 'attack',
    text: 'Deal 10 damage. Lose 4 HP.',
    play: ctx => { ctx.dealDamage(10); ctx.loseHpSelf(4); },
  },
  plaguedart: {
    id: 'plaguedart', name: 'Plague Dart', cost: 1, type: 'attack',
    text: 'Deal 3 damage. Poison 2 rounds: 2 damage at enemy turn start.',
    play: ctx => { const r = ctx.dealDamage(3); if (!r.lethal) ctx.poisonAside(2, 2); },
  },
  wreckingball: {
    id: 'wreckingball', name: 'Wrecking Ball', cost: 2, type: 'attack',
    text: 'Deal 4 damage. Deals double damage to wards.',
    play: ctx => { ctx.dealDamage(4, { doubleVsWards: true }); },
  },
  riposte: {
    id: 'riposte', name: 'Riposte', cost: 1, type: 'attack',
    text: 'Deal 3 damage. +2 if the enemy hit you last turn.',
    play: ctx => { ctx.dealDamage(ctx.targetDealtDamageLastTurn ? 5 : 3); },
  },
  hemorrhage: {
    id: 'hemorrhage', name: 'Hemorrhage', cost: 2, type: 'attack',
    text: 'Deal 2 damage. Curse 3 rounds: 2 damage at enemy turn start.',
    play: ctx => { const r = ctx.dealDamage(2); if (!r.lethal) ctx.leaveAsideOnTarget(2, 3, 'curseTarget'); },
  },

  // ---- Expansion skills ----
  phalanx: {
    id: 'phalanx', name: 'Phalanx', cost: 2, type: 'skill',
    text: 'Leave two 4 Block wards.',
    play: ctx => { ctx.leaveWard(4); ctx.leaveWard(4); },
  },
  fortifyline: {
    id: 'fortifyline', name: 'Fortify Line', cost: 1, type: 'skill',
    text: 'Leave a 3 Block ward. +2 Block per ward you have (max 9).',
    play: ctx => { ctx.leaveWard(Math.min(9, 3 + 2 * ctx.selfWardCount)); },
  },
  reinforce: {
    id: 'reinforce', name: 'Reinforce', cost: 1, type: 'skill',
    text: 'Add 4 Block to your oldest ward.',
    play: ctx => { ctx.reinforceOldestWard(4); },
  },
  cleanse: {
    id: 'cleanse', name: 'Cleanse', cost: 2, type: 'skill',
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
    text: 'Leave a 4 Block ward. When shattered: deal 4 damage.',
    play: ctx => { ctx.leaveWard(4, { spike: 4 }); },
  },
  capacitor: {
    id: 'capacitor', name: 'Capacitor', cost: 1, type: 'skill',
    text: 'Next turn, gain 3 bonus Energy.',
    play: ctx => { ctx.gainEnergy(3); },
  },

  // ---- Expansion powers ----
  bloodpact: {
    id: 'bloodpact', name: 'Blood Pact', cost: 2, type: 'power',
    text: 'At your turn start: lose 2 HP and gain 1 Strength.',
    play: ctx => { ctx.gainBloodPact(); },
  },
  bulwarkdoctrine: {
    id: 'bulwarkdoctrine', name: 'Bulwark Doctrine', cost: 2, type: 'power',
    text: 'Every ward you leave has +1 Block.',
    play: ctx => { ctx.gainBulwarkDoctrine(); },
  },
  glasscannon: {
    id: 'glasscannon', name: 'Glass Cannon', cost: 1, type: 'power',
    text: 'Gain 2 Strength. Apply 2 Vulnerable to yourself.',
    play: ctx => { ctx.gainStrength(2); ctx.applyVulnerableToSelf(2); },
  },
  ironskin: {
    id: 'ironskin', name: 'Iron Skin', cost: 2, type: 'power',
    text: 'At your turn start, leave a 2 Block ward.',
    play: ctx => { ctx.gainIronSkin(); },
  },

  // ---- Expansion asides ----
  wellspring: {
    id: 'wellspring', name: 'Wellspring', cost: 1, type: 'aside',
    text: 'Gain 1 Energy at your turn start for 2 rounds.',
    play: ctx => { ctx.leaveAside(1, 2, 'energySelf'); },
  },
  lingeringfog: {
    id: 'lingeringfog', name: 'Lingering Fog', cost: 1, type: 'aside',
    text: 'Apply 1 Weak at enemy turn start for 3 rounds.',
    tags: ['frost'],
    play: ctx => { ctx.leaveAsideOnTarget(1, 3, 'weakHolder'); },
  },
  huntersmark: {
    id: 'huntersmark', name: 'Hunter\u2019s Mark', cost: 1, type: 'aside',
    text: 'Apply 1 Vulnerable at your turn start for 2 rounds.',
    play: ctx => { ctx.leaveAside(1, 2, 'vulnTarget'); },
  },
  rampartrite: {
    id: 'rampartrite', name: 'Rampart Rite', cost: 1, type: 'aside',
    text: 'Leave a 3 Block ward at your turn start for 2 rounds.',
    play: ctx => { ctx.leaveAside(3, 2, 'wardSelf'); },
  },
  sharedpyre: {
    id: 'sharedpyre', name: 'Shared Pyre', cost: 1, type: 'aside',
    text: 'At your turn start for 3 rounds, deal 2 damage to the enemy and yourself.',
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
    text: 'Apply 1 Vulnerable. Draw a card.',
    play: ctx => { ctx.applyVulnerable(1); ctx.drawCards(1); },
  },
  focus: {
    id: 'focus', name: 'Focus', cost: 0, type: 'instant',
    text: 'Your next attack this turn deals +2 damage. Draw a card.',
    play: ctx => { ctx.empowerNextAttack(2); ctx.drawCards(1); },
  },

  // ---- Proc samples ----
  firearrow: {
    id: 'firearrow', name: 'Fire Arrow', cost: 1, type: 'attack',
    text: 'Deal 4 damage.',
    tags: ['fire'],
    play: ctx => { ctx.dealDamage(4); },
  },
  vampiric: {
    id: 'vampiric', name: 'Vampiric Edge', cost: 1, type: 'power',
    text: 'Whenever you deal damage, heal 1 HP.',
    listener: { on: 'damageDealt', text: 'Heal 1 when you deal damage.', effect: ctx => { ctx.healSelf(1); } },
    play: () => {},
  },
  wardsong: {
    id: 'wardsong', name: 'Ward Song', cost: 2, type: 'power',
    text: 'Whenever you heal, 50% chance to leave a 1 Block ward.',
    listener: { on: 'hpHealed', chance: 50, text: '50%: leave a 1 Block ward when you heal.', effect: ctx => { ctx.leaveWard(1); } },
    play: () => {},
  },
};

/** Every card that has a definition. Grows with the experimental and class pools. */
export const CARD_IDS = Object.keys(CARDS) as CardId[];

/**
 * The original 63-card pool, frozen for the classic ruleset. Never add to it:
 * classic matches keep playing exactly the cards they shipped with.
 */
export const CLASSIC_CARD_IDS: readonly CardId[] = [
  'strike', 'sunder', 'defend', 'sharpen', 'venom', 'regrowth',
  'cleave', 'executioner', 'flurry', 'lunge', 'bloodletting', 'venomstrike', 'doomstrike', 'sabotage', 'ruin',
  'bulwark', 'barricade', 'tonic', 'hearthfire', 'pilfer', 'mirrorward', 'rally', 'sap',
  'juggernaut', 'whetstone', 'frenzy',
  'embercurse', 'thornbond', 'warbanner', 'echo',
  'ricochet', 'hamstring', 'opportunist', 'finisher', 'shieldbash', 'barrage',
  'lifedrinker', 'gambit', 'plaguedart', 'wreckingball', 'riposte', 'hemorrhage',
  'phalanx', 'fortifyline', 'reinforce', 'cleanse', 'siphonward', 'spikedward', 'capacitor',
  'bloodpact', 'bulwarkdoctrine', 'glasscannon', 'ironskin',
  'wellspring', 'lingeringfog', 'huntersmark', 'rampartrite', 'sharedpyre', 'timebomb',
  'adrenaline', 'flashward', 'taunt', 'focus',
];

/**
 * The original 83-card Duels starter deck, frozen for the classic ruleset:
 * one copy of every classic card, plus extra copies of key attacks and wards.
 */
export const CLASSIC_STARTER_DECK: readonly CardId[] = [
  ...CLASSIC_CARD_IDS,
  'strike', 'strike',
  'sunder',
  'cleave',
  'flurry',
  'defend', 'defend', 'defend', 'defend',
  'bulwark', 'bulwark', 'bulwark',
  'barricade', 'barricade',
  'hearthfire', 'hearthfire', 'hearthfire',
  'spikedward',
  'cleanse',
  'mirrorward',
];

export const DECK_SIZE = CLASSIC_STARTER_DECK.length;

export function wardTotal(wards: readonly { hp: number }[]): number {
  let total = 0;
  for (const w of wards) total += w.hp;
  return total;
}

/** Map an aside effect kind back to the card that creates it (for hover previews / fallbacks). */
export function asideCardIdForKind(kind: AsideKind): CardId {
  switch (kind) {
    case 'poisonTarget': return 'venom';
    case 'healSelf': return 'regrowth';
    case 'curseTarget': return 'doomstrike';
    case 'curseSelf': return 'embercurse';
    case 'thornsSelf': return 'thornbond';
    case 'strengthSelf': return 'warbanner';
    case 'energySelf': return 'wellspring';
    case 'weakHolder': return 'lingeringfog';
    case 'vulnTarget': return 'huntersmark';
    case 'wardSelf': return 'rampartrite';
    case 'pyreBoth': return 'sharedpyre';
    case 'bombTarget': return 'timebomb';
    case 'mark': return 'ignite';
  }
}
