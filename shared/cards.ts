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
/** From this round on, the arena itself damages both seats each round. */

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
  /** Short rules text for the card face; `\n` marks a line break. */
  readonly text: string;
  /**
   * The long explanation shown on the card's back (hover/focus, Library, draft):
   * what it does in plain words, when it triggers and anything the face cannot fit.
   */
  readonly detail?: string;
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
  sunder: { id: 'sunder', name: 'Sunder', cost: 2, type: 'attack', text: 'Deal 7 damage.\nApply 1 Vulnerable to the enemy.', play: ctx => { const r = ctx.dealDamage(7); if (!r.lethal) ctx.applyVulnerable(1); } },
  defend: { id: 'defend', name: 'Defend', cost: 1, type: 'skill', text: 'Leave a 5 Block ward.', play: ctx => { ctx.leaveWard(5); } },
  sharpen: { id: 'sharpen', name: 'Sharpen', cost: 1, type: 'power', text: 'Gain 2 Strength.', play: ctx => { ctx.gainStrength(2); } },
  venom: { id: 'venom', name: 'Poison', cost: 1, type: 'aside', text: 'For 2 rounds: at the enemy turn\nstart, they lose 2 HP.\nWards do not stop it.',
    detail: 'Ticks at the start of each of the enemy’s turns and ignores wards, so it cannot be blocked.', tags: ['poison'], play: ctx => { ctx.poisonAside(2, 2); } },
  regrowth: { id: 'regrowth', name: 'Regrowth', cost: 1, type: 'aside', text: 'For 3 rounds: at your turn start,\nheal 2 HP.',
    detail: 'Heals at the start of each of your turns and is capped by your max HP.', play: ctx => { ctx.leaveAside(2, 3); } },

  // ---- New attacks ----
  cleave: { id: 'cleave', name: 'Cleave', cost: 1, type: 'attack', text: 'Deal 3 damage.\nShatter the enemy’s oldest ward.', play: ctx => { ctx.dealDamage(3); ctx.shatterOldestWard(); } },
  executioner: { id: 'executioner', name: 'Executioner', cost: 3, type: 'attack', text: 'Deal 11 damage.\nDeals 18 if the enemy is\nVulnerable.', play: ctx => { const wasVuln = ctx.targetVuln > 0; ctx.dealDamage(wasVuln ? 18 : 11); } },
  flurry: { id: 'flurry', name: 'Flurry', cost: 1, type: 'attack', text: 'Deal 2 damage twice.', play: ctx => { for (let i = 0; i < 2; i++) { if (ctx.dealDamage(2).lethal) break; } } },
  lunge: { id: 'lunge', name: 'Lunge', cost: 1, type: 'attack', text: 'Deal 7 damage.\nApply 2 Vulnerable to yourself.', play: ctx => { const r = ctx.dealDamage(7); if (!r.lethal) ctx.applyVulnerableToSelf(2); } },
  bloodletting: { id: 'bloodletting', name: 'Bloodletting', cost: 0, type: 'instant', text: 'Lose 3 HP. Gain 2 Energy.\nDraw a card.', play: ctx => { ctx.loseHpSelf(3); ctx.gainEnergy(2); ctx.drawCards(1); } },
  venomstrike: { id: 'venomstrike', name: 'Venomstrike', cost: 2, type: 'attack', text: 'Deal 4 damage.\nPoison 2 rounds: 2 damage at\nthe enemy turn start.',
    detail: 'Poison ticks at the enemy turn start and ignores wards, so it is the part that cannot be blocked.', tags: ['poison'], play: ctx => { const r = ctx.dealDamage(4); if (!r.lethal) ctx.poisonAside(2, 2); } },
  doomstrike: { id: 'doomstrike', name: 'Doomstrike', cost: 2, type: 'attack', text: 'Deal 5 damage.\nPoison 2 rounds: 1 damage at\nthe enemy turn start.',
    detail: 'Poison ticks at the enemy turn start and ignores wards, so it is the part that cannot be blocked.', tags: ['arcane'], play: ctx => { const r = ctx.dealDamage(5); if (!r.lethal) ctx.poisonAside(1, 2); } },
  sabotage: { id: 'sabotage', name: 'Sabotage', cost: 1, type: 'attack', text: 'Deal 2 damage.\nApply 1 Weak and 1 Vulnerable\nto the enemy.', play: ctx => { const r = ctx.dealDamage(2); if (!r.lethal) { ctx.applyWeak(1); ctx.applyVulnerable(1); } } },
  ruin: { id: 'ruin', name: 'Ruin', cost: 1, type: 'attack', text: 'Deal 4 damage.\nShatter all enemy wards.', play: ctx => { const r = ctx.dealDamage(4); if (!r.lethal) { while (ctx.shatterOldestWard() > 0) { /* shatter rest */ } } } },

  // ---- New skills ----
  bulwark: { id: 'bulwark', name: 'Bulwark', cost: 0, type: 'skill', text: 'Leave a 3 Block ward.', play: ctx => { ctx.leaveWard(3); } },
  barricade: { id: 'barricade', name: 'Barricade', cost: 2, type: 'skill', text: 'Leave a 9 Block ward.', play: ctx => { ctx.leaveWard(9); } },
  tonic: { id: 'tonic', name: 'Tonic', cost: 1, type: 'skill', text: 'Heal 5 HP.\nRemove your Vulnerable.', play: ctx => { ctx.healSelf(5); ctx.removeVulnerable(); } },
  hearthfire: { id: 'hearthfire', name: 'Hearthfire', cost: 1, type: 'skill', text: 'Heal 3 HP.\nLeave a 4 Block ward.', play: ctx => { ctx.healSelf(3); ctx.leaveWard(4); } },
  pilfer: { id: 'pilfer', name: 'Pilfer', cost: 1, type: 'skill', text: 'Steal the enemy’s oldest ward\nas your own.\nDoes nothing if they have none.',
    detail: 'Does nothing if the enemy has no ward.', play: ctx => { ctx.stealOldestWard(); } },
  mirrorward: { id: 'mirrorward', name: 'Mirror Ward', cost: 1, type: 'skill', text: 'Duplicate your newest ward.\nDoes nothing if you have none.',
    detail: 'Does nothing if you have no ward.', play: ctx => { ctx.duplicateNewestWard(); } },
  rally: { id: 'rally', name: 'Rally', cost: 1, type: 'skill', text: 'Gain 1 Strength.\nLeave a 3 Block ward.', play: ctx => { ctx.gainStrength(1); ctx.leaveWard(3); } },
  sap: { id: 'sap', name: 'Sap', cost: 0, type: 'instant', text: 'Apply 1 Weak to the enemy.\nDraw a card.', play: ctx => { ctx.applyWeak(1); ctx.drawCards(1); } },

  // ---- New powers ----
  whetstone: { id: 'whetstone', name: 'Whetstone', cost: 0, type: 'instant', text: 'Gain 1 Strength.\nDraw a card.', play: ctx => { ctx.gainStrength(1); ctx.drawCards(1); } },

  // ---- New asides ----
  embercurse: { id: 'embercurse', name: 'Ember Pact', cost: 1, type: 'aside', text: 'For 3 rounds: at your turn start,\nlose 2 HP and gain 1 Energy.',
    detail: 'The HP loss can kill you, and the Energy arrives on top of your normal refill.', play: ctx => { ctx.leaveAside(2, 3, 'bargainSelf'); } },
  thornbond: { id: 'thornbond', name: 'Barbed Ward', cost: 1, type: 'aside', text: 'For 3 rounds: when one of your\nwards absorbs a hit, the attacker\nloses 1 HP.', play: ctx => { ctx.leaveAside(1, 3, 'thornsSelf'); } },
  warbanner: { id: 'warbanner', name: 'War Banner', cost: 1, type: 'aside', text: 'For 2 rounds: at your turn start,\ngain 1 Strength.', play: ctx => { ctx.leaveAside(1, 2, 'strengthSelf'); } },
  echo: { id: 'echo', name: 'Echo', cost: 1, type: 'aside', text: 'Repeat your last aside beside the\nsame player, with its full rounds.\nNothing if you left none.',
    detail: 'Repeats the most recent aside you left, beside you or beside the enemy.', play: ctx => { ctx.echoLastAside(); } },

  // ---- Expansion attacks ----
  ricochet: {
    id: 'ricochet', name: 'Ricochet', cost: 1, type: 'attack',
    text: 'Deal 2 damage.\nDeals 2 more for each ward you\nhave (max 8).',
    play: ctx => { ctx.dealDamage(2 + 2 * Math.min(3, ctx.selfWardCount)); },
  },
  // ---- Attack batch ----
  feint: {
    id: 'feint', name: 'Feint', cost: 0, type: 'attack',
    text: 'Deal 1 damage.\nDraw a card for next turn.',
    tags: ['steel', 'draw'],
    play: ctx => { ctx.dealDamage(1); ctx.drawCards(1); },
  },
  recklessswing: {
    id: 'recklessswing', name: 'Reckless Swing', cost: 0, type: 'attack',
    text: 'Deal 4 damage.\nLose 2 HP.',
    tags: ['steel'],
    play: ctx => { ctx.dealDamage(4); ctx.loseHpSelf(2); },
  },
  knifetoss: {
    id: 'knifetoss', name: 'Knife Toss', cost: 0, type: 'attack',
    text: 'Deal 2 damage.\nDraw a card for next turn if you\nhold another Attack.',
    tags: ['steel', 'draw'],
    play: ctx => {
      ctx.dealDamage(2);
      if (ctx.handTypes.filter(t => t === 'attack').length > 0) ctx.drawCards(1);
    },
  },
  serratededge: {
    id: 'serratededge', name: 'Serrated Edge', cost: 1, type: 'attack',
    text: 'Deal 3 damage.\nApply 1 Bleed to the enemy.',
    tags: ['bleed'],
    play: ctx => { const r = ctx.dealDamage(3); if (!r.lethal) ctx.applyBleed(1); },
  },
  frostlance: {
    id: 'frostlance', name: 'Frost Lance', cost: 1, type: 'attack',
    text: 'Deal 3 damage. Apply 1 Weak.\nDraw a card for next turn if the\nenemy has a ward.',
    tags: ['frost'],
    play: ctx => { const r = ctx.dealDamage(3); if (!r.lethal) ctx.applyWeak(1); if (ctx.targetWardCount > 0) ctx.drawCards(1); },
  },
  arcanebolt: {
    id: 'arcanebolt', name: 'Arcane Bolt', cost: 1, type: 'attack',
    text: 'Deal 4 damage.\nDeals 6 if you have a ward.',
    tags: ['arcane'],
    play: ctx => { ctx.dealDamage(ctx.selfWardCount > 0 ? 6 : 4); },
  },
  wardbreaker: {
    id: 'wardbreaker', name: 'Ward Breaker', cost: 1, type: 'attack',
    text: 'Shatter the enemy’s newest ward.\nDeal its Block as damage.',
    detail: 'It shatters the newest ward, then deals that Block as ordinary damage — which the enemy’s oldest ward soaks first.',
    play: ctx => { const hp = ctx.shatterNewestWard(); if (hp > 0) ctx.dealDamage(hp); },
  },
  chainstrike: {
    id: 'chainstrike', name: 'Chain Strike', cost: 1, type: 'attack',
    text: 'Deal 2 damage.\nDeals 1 more per card queued\nafter this one.',
    detail: 'Counts the cards still queued behind it, so it pays off when placed early.',
    play: ctx => { ctx.dealDamage(2 + ctx.queuedCount); },
  },
  pommelstrike: {
    id: 'pommelstrike', name: 'Pommel Strike', cost: 1, type: 'attack',
    text: 'Deal 4 damage.\nDraw a card for next turn if you\nqueued nothing after it.',
    tags: ['steel', 'draw'],
    play: ctx => { ctx.dealDamage(4); if (ctx.queuedCount === 0) ctx.drawCards(1); },
  },
  hexbolt: {
    id: 'hexbolt', name: 'Hex Bolt', cost: 1, type: 'attack',
    text: 'Deal 3 damage.\nDeals 6 if the enemy has\nno wards.',
    tags: ['arcane'],
    play: ctx => { ctx.dealDamage(ctx.targetWardCount === 0 ? 6 : 3); },
  },
  momentum: {
    id: 'momentum', name: 'Momentum', cost: 1, type: 'attack',
    text: 'Deal 2 damage.\nDeals 1 more per other card you\nplayed this turn.',
    detail: 'Counts the cards that already resolved before it this turn.',
    play: ctx => { ctx.dealDamage(2 + Math.max(0, ctx.cardsPlayedThisTurn - 1)); },
  },
  twinfang: {
    id: 'twinfang', name: 'Twin Fang', cost: 2, type: 'attack',
    text: 'Deal 3 damage twice.\nIf the enemy is Bleeding, apply\n2 Bleed.',
    tags: ['bleed'],
    play: ctx => {
      let lethal = false;
      for (let i = 0; i < 2; i++) { if (ctx.dealDamage(3).lethal) { lethal = true; break; } }
      if (!lethal && ctx.targetBleed > 0) ctx.applyBleed(2);
    },
  },
  glaciersmash: {
    id: 'glaciersmash', name: 'Glacier Smash', cost: 2, type: 'attack',
    text: 'Deal 8 damage.\nIf the enemy is Vulnerable,\napply 2 Weak.',
    tags: ['frost'],
    play: ctx => { const r = ctx.dealDamage(8); if (!r.lethal && ctx.targetVuln > 0) ctx.applyWeak(2); },
  },
  runicstrike: {
    id: 'runicstrike', name: 'Runic Strike', cost: 2, type: 'attack',
    text: 'Deal 5 damage.\nDeals 10 if you have Strength.',
    tags: ['arcane'],
    play: ctx => { ctx.dealDamage(ctx.selfStrength > 0 ? 10 : 5); },
  },
  backstab: {
    id: 'backstab', name: 'Backstab', cost: 2, type: 'attack',
    text: 'Deal 6 damage.\nDeals 10 if the enemy has\nno wards.',
    play: ctx => { ctx.dealDamage(ctx.targetWardCount === 0 ? 10 : 6); },
  },
  soulrend: {
    id: 'soulrend', name: 'Soul Rend', cost: 2, type: 'attack',
    text: 'Deal 4 damage. Heal 2 HP.\nApply 1 Weak to the enemy.',
    tags: ['arcane'],
    play: ctx => { const r = ctx.dealDamage(4); ctx.healSelf(2); if (!r.lethal) ctx.applyWeak(1); },
  },
  pyrestrike: {
    id: 'pyrestrike', name: 'Pyre Strike', cost: 2, type: 'attack',
    text: 'Deal 5 damage.\nDeals 10 if the enemy carries a\nFire mark.',
    tags: ['fire'],
    play: ctx => { ctx.dealDamage(ctx.targetTags.includes('fire') ? 10 : 5); },
  },
  assassinsverdict: {
    id: 'assassinsverdict', name: 'Assassin\u2019s Verdict', cost: 3, type: 'attack',
    text: 'Deal 8 damage.\nDeals 16 if the enemy is below\nhalf HP.',
    play: ctx => { ctx.dealDamage(ctx.targetHp * 2 < ctx.targetMaxHp ? 16 : 8); },
  },
  bloodfrenzy: {
    id: 'bloodfrenzy', name: 'Blood Frenzy', cost: 2, type: 'attack',
    text: 'Deal 4 damage three times.\nLose 1 HP per hit.',
    detail: 'The HP loss is per hit, so three hits cost 3 HP.',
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
    text: 'Deal 10 damage.\nShatter the enemy’s oldest ward.',
    tags: ['steel'],
    play: ctx => { const r = ctx.dealDamage(10); if (!r.lethal) ctx.shatterOldestWard(); },
  },
  perfectstrike: {
    id: 'perfectstrike', name: 'Perfect Strike', cost: 3, type: 'attack',
    text: 'Deal 10 damage.\nDeals 2 more per card left in\nyour hand.',
    detail: 'Counts the cards still in your hand when this resolves, so queued cards do not count and the drawn ones do.',
    play: ctx => { ctx.dealDamage(10 + 2 * ctx.handCount); },
  },
  apocalypse: {
    id: 'apocalypse', name: 'Apocalypse', cost: 4, type: 'attack',
    text: 'Deal 24 damage.\nLose 8 HP (can be lethal).',
    detail: 'The 8 HP loss happens after the hit, ignores wards, and can kill you.',
    tags: ['fire'],
    play: ctx => { ctx.dealDamage(24); ctx.loseHpSelf(8); },
  },
  unbrokenonslaught: {
    id: 'unbrokenonslaught', name: 'Unbroken Onslaught', cost: 4, type: 'attack',
    text: 'Deal 5 damage.\nDeals 4 more per ward you have\n(max 25).',
    play: ctx => { ctx.dealDamage(5 + Math.min(20, 4 * ctx.selfWardCount)); },
  },
  drainingslash: {
    id: 'drainingslash', name: 'Draining Slash', cost: 1, type: 'attack',
    text: 'Deal 2 damage.\nIf the enemy is Poisoned, gain\n1 Energy next turn.',
    tags: ['poison'],
    play: ctx => { ctx.dealDamage(2); if (ctx.targetPoison > 0) ctx.gainEnergy(1); },
  },
  whirlofblades: {
    id: 'whirlofblades', name: 'Whirl of Blades', cost: 1, type: 'attack',
    text: 'Deal 1 damage per card left\nin your hand.',
    detail: 'Counts the cards still in your hand when this resolves.',
    play: ctx => { ctx.dealDamage(ctx.handCount); },
  },

  // ---- Power batch ----
  thornaura: {
    id: 'thornaura', name: 'Thorns', cost: 1, type: 'power',
    text: 'Whenever the enemy damages\nyou, deal 1 damage to them.',
    detail: 'Triggers at most twice a turn on this card, and four times a turn across everything you have in play.',
    listener: { on: 'damageTaken', text: 'Deal 1 when the enemy damages you.', effect: ctx => { ctx.dealDamage(1); } },
    play: () => {},
  },
  soulharvest: {
    id: 'soulharvest', name: 'Soul Harvest', cost: 2, type: 'power',
    text: 'Whenever one of your cards\ndeals damage, draw a card.',
    detail: 'Triggers at most twice a turn on this card, and four times a turn across everything you have in play. A hit that a ward absorbs still counts as damage you dealt.',
    listener: { on: 'damageDealt', text: 'Draw 1 when you deal damage.', effect: ctx => { ctx.drawCards(1); } },
    play: () => {},
  },
  bloodprice: {
    id: 'bloodprice', name: 'Blood Price', cost: 1, type: 'power',
    text: 'Whenever the enemy damages\nyou, draw a card.',
    detail: 'Triggers at most twice a turn on this card, and four times a turn across everything you have in play.',
    listener: { on: 'damageTaken', text: 'Draw 1 when the enemy damages you.', effect: ctx => { ctx.drawCards(1); } },
    play: () => {},
  },
  sanctuary: {
    id: 'sanctuary', name: 'Sanctuary', cost: 2, type: 'power',
    text: 'Whenever you leave a ward,\nheal 1 HP.',
    detail: 'Triggers at most twice a turn on this card, and four times a turn across everything you have in play.',
    listener: { on: 'wardCreated', text: 'Heal 1 when you leave a ward.', effect: ctx => { ctx.healSelf(1); } },
    play: () => {},
  },
  battletrance: {
    id: 'battletrance', name: 'Battle Trance', cost: 2, type: 'power',
    text: 'Whenever a card of yours\nresolves, leave a 1 Block ward.',
    detail: 'Triggers at most twice a turn on this card, and four times a turn across everything you have in play.',
    listener: { on: 'cardPlayed', text: 'Leave a 1 Block ward when you play a card.', effect: ctx => { ctx.leaveWard(1); } },
    play: () => {},
  },
  wardecho: {
    id: 'wardecho', name: 'Ward Echo', cost: 1, type: 'power',
    text: 'Whenever you leave a ward,\nleave another 1 Block ward.',
    detail: 'Triggers at most twice a turn on this card, and four times a turn across everything you have in play. The new ward is generated, so it never returns to your discard.',
    listener: { on: 'wardCreated', text: '50%: leave another 1 Block ward when you leave one.', effect: ctx => { ctx.leaveWard(1); } },
    play: () => {},
  },
  regeneration: {
    id: 'regeneration', name: 'Regeneration', cost: 2, type: 'power',
    text: 'At your turn start, heal 3 HP.',
    detail: 'Heals at the start of each of your turns for the rest of the match.',
    listener: { on: 'turnStarted', text: 'Heal 3 at your turn start.', effect: ctx => { ctx.healSelf(3); } },
    play: () => {},
  },
  bloodthirst: {
    id: 'bloodthirst', name: 'Bloodthirst', cost: 2, type: 'power',
    text: 'At your turn start, if your HP is\nbelow half your max, gain\n2 Strength.',
    detail: 'Checked once at the start of your turn; exactly half HP does not count.',
    listener: {
      on: 'turnStarted',
      text: 'Below half HP at turn start: gain 2 Strength.',
      effect: ctx => { if (ctx.selfHp * 2 < ctx.selfMaxHp) ctx.gainStrength(2); },
    },
    play: () => {},
  },
  secondskin: {
    id: 'secondskin', name: 'Second Skin', cost: 1, type: 'power',
    text: 'Gain 5 max HP\nand heal 5 HP.',
    play: ctx => { ctx.gainMaxHp(5); },
  },
  deeppockets: {
    id: 'deeppockets', name: 'Deep Pockets', cost: 3, type: 'power',
    text: 'Gain 1 max Energy\nand 1 Energy now.',
    play: ctx => { ctx.gainMaxEnergy(1); },
  },
  cardsharp: {
    id: 'cardsharp', name: 'Card Sharp', cost: 2, type: 'power',
    text: 'Your hand tops up 1 card higher\nat turn start.',
    detail: 'It raises your turn-start hand size for the rest of the match, and a second copy raises it again.',
    play: ctx => { ctx.gainHandSize(1); },
  },
  livingwall: {
    id: 'livingwall', name: 'Living Wall', cost: 1, type: 'power',
    text: 'At your turn start, add 2 Block to\nyour oldest ward.\nDoes nothing without a ward.',
    detail: 'Does nothing on turns where you have no ward.',
    listener: { on: 'turnStarted', text: 'Reinforce your oldest ward by 2 at turn start.', effect: ctx => { ctx.reinforceOldestWard(2); } },
    play: () => {},
  },
  sanguinebond: {
    id: 'sanguinebond', name: 'Sanguine Bond', cost: 2, type: 'power',
    text: 'Whenever you regain HP, deal\n2 damage to the enemy.',
    detail: 'Triggers at most twice a turn on this card, and four times a turn across everything you have in play. Healing only counts when it actually restores HP, so it does nothing at full HP.',
    listener: { on: 'hpHealed', text: 'Deal 2 when you heal.', effect: ctx => { ctx.dealDamage(2); } },
    play: () => {},
  },
  packleader: {
    id: 'packleader', name: 'Pack Leader', cost: 2, type: 'power',
    text: 'Whenever you play an Attack,\ngain 1 Strength.',
    detail: 'Triggers at most twice a turn on this card, and four times a turn across everything you have in play.',
    listener: {
      on: 'cardPlayed',
      text: 'Gain 1 Strength when you play an Attack.',
      effect: ctx => { if (ctx.cardType === 'attack') ctx.gainStrength(1); },
    },
    play: () => {},
  },
  duelistspoise: {
    id: 'duelistspoise', name: 'Duelist’s Poise', cost: 2, type: 'power',
    text: 'Whenever you play an Instant,\ngain 1 Energy next turn.',
    detail: 'Triggers at most twice a turn on this card, and four times a turn across everything you have in play. The Energy arrives at the start of your next turn.',
    listener: {
      on: 'cardPlayed',
      text: 'Gain 1 Energy next turn when you play an Instant.',
      effect: ctx => { if (ctx.cardType === 'instant') ctx.gainEnergyNextTurn(1); },
    },
    play: () => {},
  },
  arcaneward: {
    id: 'arcaneward', name: 'Arcane Ward', cost: 2, type: 'power',
    text: 'Whenever you play a Power,\nleave a 3 Block ward.',
    detail: 'Triggers at most twice a turn on this card, and four times a turn across everything you have in play.',
    listener: {
      on: 'cardPlayed',
      text: 'Leave a 3 Block ward when you play a Power.',
      effect: ctx => { if (ctx.cardType === 'power') ctx.leaveWard(3); },
    },
    play: () => {},
  },
  vengefulecho: {
    id: 'vengefulecho', name: 'Vengeful Echo', cost: 2, type: 'power',
    text: 'Whenever the enemy damages\nyou, apply 2 Vulnerable to them.',
    detail: 'Triggers at most twice a turn on this card, and four times a turn across everything you have in play. It fires even when a ward absorbed the hit.',
    listener: { on: 'damageTaken', text: 'Apply 2 Vulnerable when the enemy damages you.', effect: ctx => { ctx.applyVulnerable(2); } },
    play: () => {},
  },

  // ---- Skill batch ----
  brace: {
    id: 'brace', name: 'Brace', cost: 1, type: 'skill',
    text: 'Leave a 5 Block ward.\nLeaves 8 instead if you already\nhave a ward.',
    tags: ['ward'],
    play: ctx => { ctx.leaveWard(5 + (ctx.selfWardCount > 0 ? 3 : 0)); },
  },
  wardtoss: {
    id: 'wardtoss', name: 'Ward Toss', cost: 1, type: 'attack',
    text: 'Shatter your oldest ward.\nDeal its Block to the enemy\nas damage.',
    detail: 'Needs a ward on your side; with none it deals nothing.',
    tags: ['steel'],
    play: ctx => { const block = ctx.shatterSelfOldestWard(); if (block > 0) ctx.dealDamage(block); },
  },
  aegis: {
    id: 'aegis', name: 'Aegis', cost: 2, type: 'skill',
    text: 'Leave an 8 Block ward.\nWhen it is destroyed, deal\n2 damage to the enemy.',
    detail: 'The spike fires when the ward is destroyed by damage or shattered.',
    tags: ['ward'],
    play: ctx => { ctx.leaveWard(8, { spike: 2 }); },
  },
  bloodward: {
    id: 'bloodward', name: 'Blood Ward', cost: 1, type: 'skill',
    text: 'Lose 3 HP.\nLeave a 7 Block ward.',
    tags: ['ward'],
    play: ctx => { ctx.loseHpSelf(3); ctx.leaveWard(7); },
  },
  perfectguard: {
    id: 'perfectguard', name: 'Perfect Guard', cost: 2, type: 'skill',
    text: 'Leave a 5 Block ward.\nLeaves 12 instead if your hand\nis empty.',
    detail: 'Your hand must be empty when this resolves, which means placing every card you hold.',
    tags: ['ward'],
    play: ctx => { ctx.leaveWard(5 + (ctx.handCount === 0 ? 7 : 0)); },
  },
  rallyingcry: {
    id: 'rallyingcry', name: 'Rallying Cry', cost: 1, type: 'skill',
    text: 'Gain 1 Strength per ward you\nhave, counted when this lands.',
    detail: 'Counts the wards you have at the moment it resolves.',
    play: ctx => { if (ctx.selfWardCount > 0) ctx.gainStrength(ctx.selfWardCount); },
  },
  wardingflow: {
    id: 'wardingflow', name: 'Warding Flow', cost: 1, type: 'skill',
    text: 'Leave a 3 Block ward.\nDraw a card for next turn if you\nalready had a ward.',
    tags: ['ward', 'draw'],
    play: ctx => { const had = ctx.selfWardCount > 0; ctx.leaveWard(3); if (had) ctx.drawCards(1); },
  },
  mend: {
    id: 'mend', name: 'Mend', cost: 1, type: 'skill',
    text: 'Heal 6 HP.',
    tags: ['heal'],
    play: ctx => { ctx.healSelf(6); },
  },
  fielddressing: {
    id: 'fielddressing', name: 'Field Dressing', cost: 0, type: 'skill',
    text: 'Heal 2 HP.\nHeals 4 instead if you are below\nhalf HP.',
    tags: ['heal'],
    play: ctx => { ctx.healSelf(ctx.selfHp * 2 < ctx.selfMaxHp ? 4 : 2); },
  },
  bloodbath: {
    id: 'bloodbath', name: 'Bloodbath', cost: 1, type: 'skill',
    text: 'Heal 3 HP.\nHeals 6 and removes 1 Bleed if\nyou are Bleeding.',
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
    text: 'Draw a card.\nDraws 2 instead if another card\nresolves before it.',
    detail: 'Counts cards that already resolved for you this turn, so a queued card only pays off if it resolves after another card.',
    tags: ['draw'],
    play: ctx => { ctx.drawCards(1); if (ctx.cardsPlayedThisTurn > 1) ctx.drawCards(1); },
  },
  overclock: {
    id: 'overclock', name: 'Overclock', cost: 0, type: 'skill',
    text: 'Draw 2 cards.\nApply 1 Weak to yourself.',
    tags: ['energy', 'draw'],
    play: ctx => { ctx.drawCards(2); ctx.applyWeakToSelf(1); },
  },
  disarm: {
    id: 'disarm', name: 'Disarm', cost: 1, type: 'skill',
    text: 'Apply 2 Weak to the enemy.',
    play: ctx => { ctx.applyWeak(2); },
  },
  expose: {
    id: 'expose', name: 'Expose', cost: 1, type: 'skill',
    text: 'Apply 2 Vulnerable to the enemy.',
    play: ctx => { ctx.applyVulnerable(2); },
  },
  purge: {
    id: 'purge', name: 'Purge', cost: 2, type: 'skill',
    text: 'Remove your Weak, Vulnerable\nand Bleed. Heal 2 HP.',
    tags: ['heal'],
    play: ctx => { ctx.removeWeak(); ctx.removeVulnerable(); ctx.removeBleed(ctx.selfBleed); ctx.healSelf(2); },
  },
  shieldwall: {
    id: 'shieldwall', name: 'Shield Wall', cost: 2, type: 'skill',
    text: 'Leave a 3 Block ward.\nLeaves 1 more per card left in\nyour hand.',
    detail: 'Counts the cards still in your hand after this one left it.',
    tags: ['ward'],
    play: ctx => { ctx.leaveWard(3 + ctx.handCount); },
  },

  // ---- Aside batch: tag marks ----
  ignite: {
    id: 'ignite', name: 'Fire Mark', cost: 1, type: 'aside',
    text: 'Deal 1 damage. Leave a Fire mark\non the enemy for 2 rounds.\nFire cards consume it.',
    detail: 'The mark does nothing each round. It waits for a Fire-tagged card to hit the enemy: that card consumes it and sets off a combo, and Fire + Fire adds 2 more damage.',
    tags: ['fire'],
    play: ctx => { ctx.dealDamage(1); ctx.leaveAsideOnTarget(0, 2, 'mark'); },
  },
  frostvial: {
    id: 'frostvial', name: 'Frost Mark', cost: 1, type: 'aside',
    text: 'Apply 1 Weak. Leave a Frost mark\non the enemy for 2 rounds.\nFire cards consume it.',
    detail: 'Frost Snap reads the mark for its extra draw. A Fire-tagged card consumes it, and Fire + Frost applies 2 Vulnerable.',
    tags: ['frost'],
    play: ctx => { ctx.applyWeak(1); ctx.leaveAsideOnTarget(0, 2, 'mark'); },
  },
  hexmark: {
    id: 'hexmark', name: 'Arcane Mark', cost: 1, type: 'aside',
    text: 'Apply 1 Vulnerable. Leave an\nArcane mark on the enemy\nfor 2 rounds.',
    detail: 'The Arcane mark is a tag other cards can read; nothing consumes it on its own. The Vulnerable is the real payload.',
    tags: ['arcane'],
    play: ctx => { ctx.applyVulnerable(1); ctx.leaveAsideOnTarget(0, 2, 'mark'); },
  },
  bloodmark: {
    id: 'bloodmark', name: 'Bleed Mark', cost: 1, type: 'aside',
    text: 'Apply 1 Bleed. Leave a Bleed\nmark on the enemy for\n2 rounds.',
    detail: 'The Bleed mark is a tag other cards read (Frost Snap, Ember Snap). The Bleed stack is the real payload: HP loss at their turn end.',
    tags: ['bleed'],
    play: ctx => { ctx.applyBleed(1); ctx.leaveAsideOnTarget(0, 2, 'mark'); },
  },
  ironmark: {
    id: 'ironmark', name: 'Steel Mark', cost: 1, type: 'aside',
    text: 'Deal 2 damage. Leave a Steel\nmark on the enemy for\n2 rounds.',
    detail: 'The Steel mark is a tag other cards read. The 2 damage is what you are paying for.',
    tags: ['steel'],
    play: ctx => { ctx.dealDamage(2); ctx.leaveAsideOnTarget(0, 2, 'mark'); },
  },

  // ---- Aside batch: temporary listeners ----
  bloodlust: {
    id: 'bloodlust', name: 'Blood Toll', cost: 1, type: 'aside',
    text: 'For 2 rounds: whenever you heal,\ndeal 2 damage to the enemy.',
    listener: { on: 'hpHealed', text: 'Deal 2 when you heal.', effect: ctx => { ctx.dealDamage(2); } },
    play: ctx => { ctx.leaveAside(0, 2, 'mark'); },
  },
  guardianangel: {
    id: 'guardianangel', name: 'Guardian Angel', cost: 1, type: 'aside',
    text: 'For 3 rounds: whenever the enemy\ndamages you, leave a\n2 Block ward.',
    listener: { on: 'damageTaken', text: 'Leave a 2 Block ward when the enemy damages you.', effect: ctx => { ctx.leaveWard(2); } },
    play: ctx => { ctx.leaveAside(0, 3, 'mark'); },
  },
  vengeance: {
    id: 'vengeance', name: 'Spiked Hide', cost: 1, type: 'aside',
    text: 'For 2 rounds: whenever the enemy\ndamages you, deal 2 damage\nto them.',
    listener: { on: 'damageTaken', text: 'Deal 2 when the enemy damages you.', effect: ctx => { ctx.dealDamage(2); } },
    play: ctx => { ctx.leaveAside(0, 2, 'mark'); },
  },
  study: {
    id: 'study', name: 'Study', cost: 1, type: 'aside',
    text: '3 rounds: up to 2 Instants a turn\ndraw a card.',
    detail: 'A per-turn limit, not a lifetime one: it can draw twice on every one of its rounds.',
    listener: {
      on: 'cardPlayed',
      onlyType: 'instant',
      text: 'Draw 1 when you play an Instant.',
      effect: ctx => { ctx.drawCards(1); },
    },
    play: ctx => { ctx.leaveAside(0, 3, 'mark'); },
  },
  battlerhythm: {
    id: 'battlerhythm', name: 'Battle Rhythm', cost: 1, type: 'aside',
    text: '2 rounds: up to 2 Attacks a turn\nleave a 1 Block ward.',
    detail: 'A per-turn limit, not a lifetime one: it can fire twice on every one of its rounds.',
    listener: {
      on: 'cardPlayed',
      onlyType: 'attack',
      text: 'Leave a 1 Block ward when you play an Attack.',
      effect: ctx => { ctx.leaveWard(1); },
    },
    play: ctx => { ctx.leaveAside(0, 2, 'mark'); },
  },
  arcanecho: {
    id: 'arcanecho', name: 'Arcane Echo', cost: 1, type: 'aside',
    text: '3 rounds: up to 2 Powers a turn\neach give 1 Energy next turn.',
    detail: 'A per-turn limit, not a lifetime one: it can fire twice on every one of its rounds.',
    listener: {
      on: 'cardPlayed',
      onlyType: 'power',
      text: 'Gain 1 Energy next turn when you play a Power.',
      effect: ctx => { ctx.gainEnergyNextTurn(1); },
    },
    play: ctx => { ctx.leaveAside(0, 3, 'mark'); },
  },

  // ---- Instant batch ----
  readtheroom: {
    id: 'readtheroom', name: 'Take the Measure', cost: 0, type: 'instant',
    text: 'Draw a card.\nDraws 2 instead if the enemy\nhas a ward.',
    tags: ['draw'],
    play: ctx => { ctx.drawCards(1); if (ctx.targetWardCount > 0) ctx.drawCards(1); },
  },
  hexsnap: {
    id: 'hexsnap', name: 'Hex Snap', cost: 0, type: 'instant',
    text: 'Draw a card.\nDraws 2 instead if the enemy\ncarries an aside.',
    tags: ['draw', 'arcane'],
    play: ctx => { ctx.drawCards(1); if (ctx.targetAsideCount > 0) ctx.drawCards(1); },
  },
  smokestep: {
    id: 'smokestep', name: 'Smoke Step', cost: 0, type: 'instant',
    text: 'Apply 1 Weak.\nIf the enemy has a ward, apply\n1 more Weak and draw a card.',
    play: ctx => { ctx.applyWeak(1); if (ctx.targetWardCount > 0) { ctx.applyWeak(1); ctx.drawCards(1); } },
  },
  arcanespark: {
    id: 'arcanespark', name: 'Arcane Spark', cost: 0, type: 'instant',
    text: 'Gain 1 Energy.\nDraw a card if you have a ward.',
    tags: ['energy', 'arcane'],
    play: ctx => { ctx.gainEnergy(1); if (ctx.selfWardCount > 0) ctx.drawCards(1); },
  },
  invigorate: {
    id: 'invigorate', name: 'Blood Rush', cost: 0, type: 'instant',
    text: 'Gain 1 Energy. Draw a card.\nLose 1 HP.',
    tags: ['energy', 'draw'],
    play: ctx => { ctx.gainEnergy(1); ctx.drawCards(1); ctx.loseHpSelf(1); },
  },
  cleansepulse: {
    id: 'cleansepulse', name: 'Cleanse Pulse', cost: 0, type: 'instant',
    text: 'Remove all Weak from yourself.\nDraw a card.',
    play: ctx => { ctx.removeWeak(); ctx.drawCards(1); },
  },
  battlefocus: {
    id: 'battlefocus', name: 'Battle Focus', cost: 0, type: 'instant',
    text: 'Your next Attack this turn also\napplies 1 Vulnerable.',
    play: ctx => { ctx.empowerNextAttackVuln(1); },
  },
  dash: {
    id: 'dash', name: 'Footwork', cost: 0, type: 'instant',
    text: 'Draw a card.\nGain 1 Energy if an Attack is\nin your hand.',
    tags: ['draw'],
    play: ctx => { ctx.drawCards(1); if (ctx.handTypes.includes('attack')) ctx.gainEnergy(1); },
  },
  frostsnap: {
    id: 'frostsnap', name: 'Frost Snap', cost: 0, type: 'instant',
    text: 'Apply 1 Weak.\nIf the enemy carries a Frost\naside, apply 1 more and draw.',
    tags: ['frost'],
    play: ctx => { ctx.applyWeak(1); if (ctx.targetTags.includes('frost')) { ctx.applyWeak(1); ctx.drawCards(1); } },
  },
  embersnap: {
    id: 'embersnap', name: 'Ember Snap', cost: 0, type: 'instant',
    text: 'Deal 1 damage.\nDeals 4 if the enemy carries a\nFire aside.',
    tags: ['fire'],
    play: ctx => { ctx.dealDamage(ctx.targetTags.includes('fire') ? 4 : 1); },
  },
  frostward: {
    id: 'frostward', name: 'Frost Ward', cost: 0, type: 'instant',
    text: 'Leave a 3 Block ward.\nApply 1 Weak to yourself.',
    tags: ['ward', 'frost'],
    play: ctx => { ctx.leaveWard(3); ctx.applyWeakToSelf(1); },
  },
  soulspark: {
    id: 'soulspark', name: 'Soul Spark', cost: 0, type: 'instant',
    text: 'Heal 1 HP.\nDraw a card if you are below\nhalf HP.',
    tags: ['heal'],
    play: ctx => { const low = ctx.selfHp * 2 < ctx.selfMaxHp; ctx.healSelf(1); if (low) ctx.drawCards(1); },
  },
  duelistsgambit: {
    id: 'duelistsgambit', name: 'Duelist\u2019s Gambit', cost: 0, type: 'instant',
    text: 'Draw 2 cards.\nApply 1 Vulnerable to yourself.',
    tags: ['draw'],
    play: ctx => { ctx.drawCards(2); ctx.applyVulnerableToSelf(1); },
  },
  channel: {
    id: 'channel', name: 'Channel', cost: 0, type: 'instant',
    text: 'Gain 2 Energy.\nApply 1 Vulnerable to yourself.',
    tags: ['energy'],
    play: ctx => { ctx.gainEnergy(2); ctx.applyVulnerableToSelf(1); },
  },

  // ---- Class cards: Warden ----
  shieldline: {
    id: 'shieldline', name: 'Shield Line', cost: 1, type: 'skill',
    text: 'Leave a 3 Block ward, then add\n3 Block to your oldest ward.',
    tags: ['ward'],
    play: ctx => { ctx.leaveWard(3); ctx.reinforceOldestWard(3); },
  },
  ironretort: {
    id: 'ironretort', name: 'Iron Retort', cost: 1, type: 'attack',
    text: 'Deal damage equal to your\ntotal ward Block (max 8).',
    tags: ['ward'],
    play: ctx => { ctx.dealDamage(Math.min(8, ctx.selfWardTotal)); },
  },
  stoneborn: {
    id: 'stoneborn', name: 'Stoneborn', cost: 2, type: 'power',
    text: 'Whenever you leave a ward,\ngain 1 Strength.',
    detail: 'Triggers at most twice a turn on this card, and four times a turn across everything you have in play.',
    listener: { on: 'wardCreated', text: 'Gain 1 Strength when you leave a ward.', effect: ctx => { ctx.gainStrength(1); } },
    play: () => {},
  },
  wardensresolve: {
    id: 'wardensresolve', name: 'Warden’s Resolve', cost: 1, type: 'power',
    text: 'Whenever the enemy damages\nyou, leave a 1 Block ward.',
    detail: 'Triggers at most twice a turn on this card, and four times a turn across everything you have in play. A hit a ward absorbs still counts as the enemy damaging you.',
    listener: { on: 'damageTaken', text: 'Leave a 1 Block ward when the enemy damages you.', effect: ctx => { ctx.leaveWard(1); } },
    play: () => {},
  },
  wardensoath: {
    id: 'wardensoath', name: 'Warden’s Oath', cost: 1, type: 'aside',
    text: 'For 3 rounds: at your turn start,\nleave a 2 Block ward.',
    listener: { on: 'turnStarted', text: 'Leave a 2 Block ward at turn start.', effect: ctx => { ctx.leaveWard(2); } },
    play: ctx => { ctx.leaveAside(0, 3, 'mark'); },
  },
  crushingwall: {
    id: 'crushingwall', name: 'Crushing Wall', cost: 2, type: 'attack',
    text: 'Deal 4 damage.\nDeals 2 more per ward you have.',
    tags: ['ward'],
    play: ctx => { ctx.dealDamage(4 + 2 * ctx.selfWardCount); },
  },
  reprieve: {
    id: 'reprieve', name: 'Reprieve', cost: 0, type: 'instant',
    text: 'Add 3 Block to your oldest ward.\nDraw a card.',
    tags: ['ward', 'draw'],
    play: ctx => { ctx.reinforceOldestWard(3); ctx.drawCards(1); },
  },
  unyielding: {
    id: 'unyielding', name: 'Unyielding', cost: 2, type: 'skill',
    text: 'Heal 3 HP for each ward\nyou have.',
    tags: ['heal', 'ward'],
    play: ctx => { if (ctx.selfWardCount > 0) ctx.healSelf(3 * ctx.selfWardCount); },
  },

  // ---- Class cards: Assassin ----
  cutthroat: {
    id: 'cutthroat', name: 'Cutthroat', cost: 1, type: 'attack',
    text: 'Deal 3 damage.\nDeals 6 if the enemy is Bleeding.',
    tags: ['bleed'],
    play: ctx => { ctx.dealDamage(ctx.targetBleed > 0 ? 6 : 3); },
  },
  exsanguinate: {
    id: 'exsanguinate', name: 'Exsanguinate', cost: 2, type: 'attack',
    text: 'Deal 2 damage.\nThen deal the enemy’s Bleed as\ndamage and remove all Bleed.',
    detail: 'The Bleed damage is a separate hit: it ignores your Strength, Vulnerable still multiplies it, and it strips the Bleed stacks.',
    tags: ['bleed'],
    play: ctx => { ctx.dealDamage(2); ctx.consumeBleed(); },
  },
  thousandcuts: {
    id: 'thousandcuts', name: 'Thousand Cuts', cost: 0, type: 'attack',
    text: 'Deal 1 damage.\nApply 1 Bleed to the enemy.',
    tags: ['bleed'],
    play: ctx => { ctx.dealDamage(1); ctx.applyBleed(1); },
  },
  shadowstep: {
    id: 'shadowstep', name: 'Shadowstep', cost: 0, type: 'instant',
    text: 'Draw 2 cards.\nGain 1 Energy if the enemy\nhas a ward.',
    detail: 'The Energy is only gained if the enemy has a ward when this resolves.',
    tags: ['draw'],
    play: ctx => { ctx.drawCards(2); if (ctx.targetWardCount > 0) ctx.gainEnergy(1); },
  },
  markedfordeath: {
    id: 'markedfordeath', name: 'Marked for Death', cost: 1, type: 'aside',
    text: 'For 2 rounds: at your turn start,\napply 1 Bleed to the enemy.',
    tags: ['bleed'],
    listener: { on: 'turnStarted', text: 'Apply 1 Bleed at turn start.', effect: ctx => { ctx.applyBleed(1); } },
    play: ctx => { ctx.leaveAside(0, 2, 'mark'); },
  },
  assassinspoise: {
    id: 'assassinspoise', name: 'Assassin’s Poise', cost: 1, type: 'power',
    text: 'Each time one of your cards\ndeals damage, 25% chance to\napply 1 Bleed.',
    detail: 'Triggers at most twice a turn on this card, and four times a turn across everything you have in play. Rolls once per damage instance, so a multi-hit card rolls several times.',
    listener: { on: 'damageDealt', chance: 25, text: '25%: apply 1 Bleed when you deal damage.', effect: ctx => { ctx.applyBleed(1); } },
    play: () => {},
  },
  deathmark: {
    id: 'deathmark', name: 'Death Mark', cost: 1, type: 'skill',
    text: 'Apply 3 Bleed to the enemy.',
    tags: ['bleed'],
    play: ctx => { ctx.applyBleed(3); },
  },
  lethaltempo: {
    id: 'lethaltempo', name: 'Killing Rhythm', cost: 2, type: 'skill',
    text: 'Gain 3 Strength.\nGains 5 instead if the enemy\nis Bleeding.',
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
    text: 'Deal 8 damage.\nLose 2 HP.',
    play: ctx => { ctx.dealDamage(8); ctx.loseHpSelf(2); },
  },
  lastgasp: {
    id: 'lastgasp', name: 'Last Gasp', cost: 2, type: 'attack',
    text: 'Deal 5 damage.\nDeals 10 if you are below\nhalf HP.',
    play: ctx => { ctx.dealDamage(ctx.selfHp * 2 < ctx.selfMaxHp ? 10 : 5); },
  },
  bloodrage: {
    id: 'bloodrage', name: 'Bloodrage', cost: 1, type: 'power',
    text: 'Whenever the enemy damages\nyou, gain 1 Strength.',
    detail: 'Triggers at most twice a turn on this card, and four times a turn across everything you have in play. It fires even when a ward absorbed the hit.',
    listener: { on: 'damageTaken', text: 'Gain 1 Strength when the enemy damages you.', effect: ctx => { ctx.gainStrength(1); } },
    play: () => {},
  },
  painengine: {
    id: 'painengine', name: 'Pain Engine', cost: 1, type: 'skill',
    text: 'Lose 4 HP. Draw 3 cards.',
    tags: ['draw'],
    play: ctx => { ctx.loseHpSelf(4); ctx.drawCards(3); },
  },
  ragebound: {
    id: 'ragebound', name: 'Ragebound', cost: 0, type: 'aside',
    text: 'For 3 rounds: at your turn start,\nlose 1 HP and gain 1 Strength.',
    listener: {
      on: 'turnStarted',
      text: 'Lose 1 HP and gain 1 Strength at turn start.',
      effect: ctx => { ctx.loseHpSelf(1); ctx.gainStrength(1); },
    },
    play: ctx => { ctx.leaveAside(0, 3, 'mark'); },
  },
  crimsonsurge: {
    id: 'crimsonsurge', name: 'Crimson Surge', cost: 0, type: 'instant',
    text: 'Gain 1 Strength.\nYour next Attack this turn deals\n2 more damage.',
    play: ctx => { ctx.gainStrength(1); ctx.empowerNextAttack(2); },
  },
  undying: {
    id: 'undying', name: 'Undying', cost: 3, type: 'skill',
    text: 'Heal 8 HP.\nHeals 16 if you are below\nhalf HP.',
    tags: ['heal'],
    play: ctx => {
      const low = ctx.selfHp * 2 < ctx.selfMaxHp;
      ctx.healSelf(8);
      if (low) ctx.healSelf(8);
    },
  },

  // ---- Class cards: Arcanist ----
  sigilofpower: {
    id: 'sigilofpower', name: 'Energy on Power', cost: 2, type: 'power',
    text: 'Whenever you play a Power,\ngain 1 Energy next turn.',
    detail: 'Triggers at most twice a turn on this card, and four times a turn across everything you have in play.',
    listener: {
      on: 'cardPlayed',
      text: 'Gain 1 Energy next turn when you play a Power.',
      effect: ctx => { if (ctx.cardType === 'power') ctx.gainEnergyNextTurn(1); },
    },
    play: () => {},
  },
  arcanemissile: {
    id: 'arcanemissile', name: 'Arcane Missile', cost: 1, type: 'attack',
    text: 'Deal 4 damage.\nDeals 2 more per Power you have.',
    tags: ['arcane'],
    play: ctx => { ctx.dealDamage(4 + 2 * ctx.selfPowerCount); },
  },
  runicbarrier: {
    id: 'runicbarrier', name: 'Runic Barrier', cost: 1, type: 'skill',
    text: 'Leave a 3 Block ward.\nAlso leaves a 2 Block ward if you\nplayed a Power this turn.',
    tags: ['ward'],
    play: ctx => { ctx.leaveWard(3); if (ctx.playedTypesThisTurn.includes('power')) ctx.leaveWard(2); },
  },
  manaburn: {
    id: 'manaburn', name: 'Mana Burn', cost: 2, type: 'attack',
    text: 'Deal 3 damage.\nDeals 6 if you played a Power\nthis turn.',
    tags: ['arcane'],
    play: ctx => { ctx.dealDamage(ctx.playedTypesThisTurn.includes('power') ? 6 : 3); },
  },
  spellweave: {
    id: 'spellweave', name: 'Spellweave', cost: 2, type: 'power',
    text: 'Whenever you play a Power,\ndraw a card.',
    detail: 'Triggers at most twice a turn on this card, and four times a turn across everything you have in play.',
    listener: {
      on: 'cardPlayed',
      text: 'Draw 1 when you play a Power.',
      effect: ctx => { if (ctx.cardType === 'power') ctx.drawCards(1); },
    },
    play: () => {},
  },
  insight: {
    id: 'insight', name: 'Insight', cost: 0, type: 'instant',
    text: 'Draw 2 cards.\nGain 1 Energy if you have\na Power.',
    tags: ['draw'],
    play: ctx => { ctx.drawCards(2); if (ctx.selfPowerCount > 0) ctx.gainEnergy(1); },
  },
  arcanemark: {
    id: 'arcanemark', name: 'Mana Tide', cost: 1, type: 'aside',
    text: 'For 2 rounds: at your turn start,\ngain 1 Energy.',
    tags: ['arcane'],
    listener: { on: 'turnStarted', text: 'Gain 1 Energy at turn start.', effect: ctx => { ctx.gainEnergy(1); } },
    play: ctx => { ctx.leaveAside(0, 2, 'mark'); },
  },
  counterspell: {
    id: 'counterspell', name: 'Counterspell', cost: 1, type: 'skill',
    text: 'Remove the newest aside beside\nthe enemy. Draw a card.',
    play: ctx => { ctx.removeNewestEnemyAside(); ctx.drawCards(1); },
  },

  // ---- Class cards: Oracle ----
  foresight: {
    id: 'foresight', name: 'Foresight', cost: 0, type: 'instant',
    text: 'Draw a card.\nDraws 1 more per aside you have\n(max 3 cards).',
    tags: ['draw'],
    play: ctx => { ctx.drawCards(1 + Math.min(2, ctx.selfAsideCount)); },
  },
  hexweaver: {
    id: 'hexweaver', name: 'Hex Weaver', cost: 1, type: 'attack',
    text: 'Deal 2 damage. Apply 1 Weak.\nApply 1 Vulnerable if the enemy\nhas no wards.',
    tags: ['arcane'],
    play: ctx => { const r = ctx.dealDamage(2); if (!r.lethal) ctx.applyWeak(1); if (ctx.targetWardCount === 0) ctx.applyVulnerable(1); },
  },
  eternalflame: {
    id: 'eternalflame', name: 'Eternal Flame', cost: 1, type: 'aside',
    text: 'For 3 rounds: at your turn start,\ndeal 2 damage to the enemy.',
    tags: ['fire'],
    listener: { on: 'turnStarted', text: 'Deal 2 damage at turn start.', effect: ctx => { ctx.dealDamage(2); } },
    play: ctx => { ctx.leaveAside(0, 3, 'mark'); },
  },
  omen: {
    id: 'omen', name: 'Omen', cost: 2, type: 'skill',
    text: 'Apply 2 Vulnerable to the enemy.\nApplies 2 more if they carry\nan aside.',
    play: ctx => {
      const extra = ctx.targetAsideCount > 0;
      ctx.applyVulnerable(2);
      if (extra) ctx.applyVulnerable(2);
    },
  },
  temporalecho: {
    id: 'temporalecho', name: 'Temporal Echo', cost: 2, type: 'power',
    text: 'Whenever you play an Aside,\ndraw a card.',
    detail: 'Triggers at most twice a turn on this card, and four times a turn across everything you have in play.',
    listener: {
      on: 'cardPlayed',
      text: 'Draw a card when you play an Aside.',
      effect: ctx => { if (ctx.cardType === 'aside') ctx.drawCards(1); },
    },
    play: () => {},
  },
  cursedveil: {
    id: 'cursedveil', name: 'Cursed Veil', cost: 1, type: 'aside',
    text: 'For 2 rounds: at the enemy turn\nstart, apply 2 Weak to them.',
    play: ctx => { ctx.leaveAsideOnTarget(2, 2, 'weakHolder'); },
  },
  doomsight: {
    id: 'doomsight', name: 'Doom Sight', cost: 2, type: 'attack',
    text: 'Deal 3 damage.\nDeals 1 more per aside the\nenemy carries.',
    tags: ['arcane'],
    play: ctx => { ctx.dealDamage(3 + ctx.targetAsideCount); },
  },
  fatesealer: {
    id: 'fatesealer', name: 'Fate Sealer', cost: 1, type: 'attack',
    text: 'Deal 3 damage.\nDraw a card for next turn if the\nenemy carries an aside.',
    tags: ['draw'],
    play: ctx => { ctx.dealDamage(3); if (ctx.targetAsideCount > 0) ctx.drawCards(1); },
  },

  // ---- Class cards: Duelist ----
  perfecttiming: {
    id: 'perfecttiming', name: 'Perfect Timing', cost: 0, type: 'instant',
    text: 'Draw a card.\nGain 1 Energy if your hand is\nfull afterwards.',
    tags: ['draw'],
    play: ctx => { ctx.drawCards(1); if (ctx.handCount >= ctx.selfHandSize) ctx.gainEnergy(1); },
  },
  bladedance: {
    id: 'bladedance', name: 'Blade Dance', cost: 1, type: 'attack',
    text: 'Deal 2 damage.\nDeals 1 more per Instant in\nyour hand.',
    detail: 'Counts the Instants still in your hand when this resolves.',
    play: ctx => { ctx.dealDamage(2 + ctx.handTypes.filter(t => t === 'instant').length); },
  },
  quickwits: {
    id: 'quickwits', name: 'Quick Wits', cost: 1, type: 'skill',
    text: 'Draw 2 cards.\nDraws 3 instead if you played an\nInstant this turn.',
    detail: 'Counts Instants that already resolved this turn.',
    tags: ['draw'],
    play: ctx => { ctx.drawCards(2); if (ctx.playedTypesThisTurn.includes('instant')) ctx.drawCards(1); },
  },
  perfectform: {
    id: 'perfectform', name: 'Perfect Form', cost: 2, type: 'power',
    text: 'Whenever you play an Instant,\ngain 1 Strength.',
    detail: 'Triggers at most twice a turn on this card, and four times a turn across everything you have in play.',
    listener: {
      on: 'cardPlayed',
      text: 'Gain 1 Strength when you play an Instant.',
      effect: ctx => { if (ctx.cardType === 'instant') ctx.gainStrength(1); },
    },
    play: () => {},
  },
  fencerspoise: {
    id: 'fencerspoise', name: 'Fencer’s Poise', cost: 1, type: 'aside',
    text: 'For 2 rounds: at your turn start,\ndraw a card.',
    tags: ['draw'],
    listener: { on: 'turnStarted', text: 'Draw a card at turn start.', effect: ctx => { ctx.drawCards(1); } },
    play: ctx => { ctx.leaveAside(0, 2, 'mark'); },
  },
  counterplay: {
    id: 'counterplay', name: 'Parry', cost: 1, type: 'skill',
    text: 'Leave a 3 Block ward.\nDraw a card for next turn if you\nplayed an Instant this turn.',
    tags: ['ward', 'draw'],
    play: ctx => { ctx.leaveWard(3); if (ctx.playedTypesThisTurn.includes('instant')) ctx.drawCards(1); },
  },
  ripostecut: {
    id: 'ripostecut', name: 'Riposte Cut', cost: 0, type: 'attack',
    text: 'Deal 1 damage.\nDeals 4 if the enemy damaged\nyou last round.',
    play: ctx => { ctx.dealDamage(ctx.targetDealtDamageLastTurn ? 4 : 1); },
  },
  finalflourish: {
    id: 'finalflourish', name: 'Final Flourish', cost: 3, type: 'attack',
    text: 'Deal 4 damage.\nDeals 2 more per Instant played\nthis turn.',
    detail: 'Counts Instants that already resolved this turn.',
    play: ctx => { ctx.dealDamage(4 + 2 * ctx.playedTypesThisTurn.filter(t => t === 'instant').length); },
  },

  // ---- Pool fillers ----
  bloodtithe: {
    id: 'bloodtithe', name: 'Blood Tithe', cost: 1, type: 'aside',
    text: 'For 2 rounds: at your turn start,\ndeal 2 damage to the enemy and\nlose 1 HP.',
    listener: {
      on: 'turnStarted',
      text: 'Deal 2 damage to the enemy and lose 1 HP at turn start.',
      effect: ctx => { ctx.dealDamage(2); ctx.loseHpSelf(1); },
    },
    play: ctx => { ctx.leaveAside(0, 2, 'mark'); },
  },
  overwhelm: {
    id: 'overwhelm', name: 'Overwhelm', cost: 2, type: 'attack',
    text: 'Deal 5 damage.\nDeals 9 if the enemy carries 3 or\nmore asides.',
    play: ctx => { ctx.dealDamage(5 + (ctx.targetAsideCount >= 3 ? 4 : 0)); },
  },
  bloodhound: {
    id: 'bloodhound', name: 'Bloodhound', cost: 1, type: 'attack',
    text: 'Deal 2 damage.\nDraw a card for next turn if the\nenemy is Bleeding.',
    tags: ['bleed', 'draw'],
    play: ctx => { ctx.dealDamage(2); if (ctx.targetBleed > 0) ctx.drawCards(1); },
  },
  sacrificialshield: {
    id: 'sacrificialshield', name: 'Sacrificial Shield', cost: 0, type: 'skill',
    text: 'Shatter your oldest ward.\nGain 1 Energy next turn.',
    tags: ['energy'],
    play: ctx => { if (ctx.selfWardCount > 0) { ctx.shatterSelfOldestWard(); ctx.gainEnergy(1); } },
  },
  leyline: {
    id: 'leyline', name: 'Ley Line', cost: 1, type: 'power',
    text: 'Whenever you play an Aside,\nleave a 1 Block ward.',
    listener: {
      on: 'cardPlayed',
      text: 'Leave a 1 Block ward when you play an Aside.',
      effect: ctx => { if (ctx.cardType === 'aside') ctx.leaveWard(1); },
    },
    play: () => {},
  },
  gather: {
    id: 'gather', name: 'Gather', cost: 0, type: 'instant',
    text: 'Draw a card.\nGain 2 Energy if you then hold\n4 or more cards.',
    tags: ['draw'],
    play: ctx => { ctx.drawCards(1); if (ctx.handCount >= 4) ctx.gainEnergy(2); },
  },
  wardingblade: {
    id: 'wardingblade', name: 'Warding Blade', cost: 1, type: 'attack',
    text: 'Deal 3 damage.\nLeave a 2 Block ward.',
    tags: ['ward'],
    play: ctx => { ctx.dealDamage(3); ctx.leaveWard(2); },
  },
  hamstring: {
    id: 'hamstring', name: 'Hamstring', cost: 1, type: 'attack',
    text: 'Deal 4 damage.\nApply 1 Weak to the enemy.',
    play: ctx => { const r = ctx.dealDamage(4); if (!r.lethal) ctx.applyWeak(1); },
  },
  opportunist: {
    id: 'opportunist', name: 'Opportunist', cost: 1, type: 'attack',
    text: 'Deal 4 damage.\nDeals 8 if the enemy is Weak.',
    play: ctx => { ctx.dealDamage(ctx.targetWeak > 0 ? 8 : 4); },
  },
  finisher: {
    id: 'finisher', name: 'Finisher', cost: 2, type: 'attack',
    text: 'Deal 7 damage.\nDeals 12 if the enemy has\n10 HP or less before the hit.',
    play: ctx => { ctx.dealDamage(ctx.targetHp > 0 && ctx.targetHp <= 10 ? 12 : 7); },
  },
  shieldbash: {
    id: 'shieldbash', name: 'Shield Bash', cost: 1, type: 'attack',
    text: 'Deal damage equal to your\noldest ward’s Block (max 6).\nNeeds a ward. The ward stays.',
    detail: 'Needs a ward on your side. With no ward it deals nothing and still costs the card.',
    play: ctx => { ctx.dealDamage(Math.min(6, ctx.selfOldestWardHp)); },
  },
  barrage: {
    id: 'barrage', name: 'Barrage', cost: 2, type: 'attack',
    text: 'Deal 3 damage three times.',
    play: ctx => { for (let i = 0; i < 3; i++) { if (ctx.dealDamage(3).lethal) break; } },
  },
  lifedrinker: {
    id: 'lifedrinker', name: 'Lifedrinker', cost: 1, type: 'attack',
    text: 'Deal 3 damage.\nHeal half the HP damage it deals,\nrounded down.',
    detail: 'Only the damage that reached HP heals you; Block stripped from wards does not count.',
    play: ctx => {
      const r = ctx.dealDamage(3);
      const heal = Math.floor(r.hpLoss / 2);
      if (heal > 0) ctx.healSelf(heal);
    },
  },
  gambit: {
    id: 'gambit', name: 'Gambit', cost: 2, type: 'attack',
    text: 'Deal 10 damage.\nLose 4 HP (can be lethal).',
    detail: 'The 4 HP loss happens after the hit, ignores wards, and can kill you.',
    play: ctx => { ctx.dealDamage(10); ctx.loseHpSelf(4); },
  },
  plaguedart: {
    id: 'plaguedart', name: 'Plague Dart', cost: 1, type: 'attack',
    text: 'Deal 3 damage.\nPoison 2 rounds: 2 damage at\nthe enemy turn start.',
    play: ctx => { const r = ctx.dealDamage(3); if (!r.lethal) ctx.poisonAside(2, 2); },
  },
  wreckingball: {
    id: 'wreckingball', name: 'Wrecking Ball', cost: 2, type: 'attack',
    text: 'Deal 4 damage.\nWards lose 2 Block per damage\npoint; no extra HP damage.',
    detail: 'Only Block is doubled — the damage that reaches HP is unchanged.',
    play: ctx => { ctx.dealDamage(4, { doubleVsWards: true }); },
  },
  riposte: {
    id: 'riposte', name: 'Riposte', cost: 1, type: 'attack',
    text: 'Deal 3 damage.\nDeals 5 if the enemy damaged\nyou last round.',
    play: ctx => { ctx.dealDamage(ctx.targetDealtDamageLastTurn ? 5 : 3); },
  },
  hemorrhage: {
    id: 'hemorrhage', name: 'Hemorrhage', cost: 2, type: 'attack',
    text: 'Deal 2 damage.\nPoison 3 rounds: 2 damage at\nthe enemy turn start.',
    play: ctx => { const r = ctx.dealDamage(2); if (!r.lethal) ctx.poisonAside(2, 3); },
  },

  // ---- Expansion skills ----
  phalanx: {
    id: 'phalanx', name: 'Phalanx', cost: 2, type: 'skill',
    text: 'Leave two 4 Block wards.',
    play: ctx => { ctx.leaveWard(4); ctx.leaveWard(4); },
  },
  fortifyline: {
    id: 'fortifyline', name: 'Fortify Line', cost: 1, type: 'skill',
    text: 'Leave a 3 Block ward.\nLeaves 2 more for each ward you\nhave (max 9).',
    detail: 'Counts the wards you had before this one lands, so the new ward never counts itself.',
    play: ctx => { ctx.leaveWard(Math.min(9, 3 + 2 * ctx.selfWardCount)); },
  },
  reinforce: {
    id: 'reinforce', name: 'Reinforce', cost: 1, type: 'skill',
    text: 'Add 4 Block to your oldest ward.\nDoes nothing if you have none.',
    detail: 'Does nothing if you have no ward.',
    play: ctx => { ctx.reinforceOldestWard(4); },
  },
  cleanse: {
    id: 'cleanse', name: 'Cleanse', cost: 1, type: 'skill',
    text: 'Remove your Weak and\nVulnerable.',
    play: ctx => { ctx.removeWeak(); ctx.removeVulnerable(); },
  },
  siphonward: {
    id: 'siphonward', name: 'Siphon Ward', cost: 1, type: 'skill',
    text: 'Shatter the enemy’s newest ward.\nHeal 3 HP either way.',
    detail: 'The heal happens whether or not there was a ward to shatter. Shattering an Aegis fires its spike back at you.',
    play: ctx => { ctx.shatterNewestWard(); if (ctx.selfHp > 0) ctx.healSelf(3); },
  },
  spikedward: {
    id: 'spikedward', name: 'Spiked Ward', cost: 1, type: 'skill',
    text: 'Leave a 4 Block ward.\nWhen it is destroyed, deal\n4 damage to the enemy.',
    detail: 'The spike fires when the ward is destroyed by damage or shattered.',
    play: ctx => { ctx.leaveWard(4, { spike: 4 }); },
  },
  capacitor: {
    id: 'capacitor', name: 'Capacitor', cost: 0, type: 'skill',
    text: 'Gain 2 Energy next turn.',
    play: ctx => { ctx.gainEnergy(2); },
  },

  // ---- Expansion powers ----
  bloodpact: {
    id: 'bloodpact', name: 'Blood Pact', cost: 2, type: 'power',
    text: 'At your turn start, lose 2 HP and\ngain 1 Strength.',
    play: ctx => { ctx.gainBloodPact(); },
  },
  bulwarkdoctrine: {
    id: 'bulwarkdoctrine', name: 'Bulwark Doctrine', cost: 2, type: 'power',
    text: 'Every ward you leave has\n1 more Block.',
    play: ctx => { ctx.gainBulwarkDoctrine(); },
  },
  glasscannon: {
    id: 'glasscannon', name: 'Glass Cannon', cost: 1, type: 'power',
    text: 'Gain 3 Strength.\nApply 2 Vulnerable to yourself.',
    play: ctx => { ctx.gainStrength(3); ctx.applyVulnerableToSelf(2); },
  },
  ironskin: {
    id: 'ironskin', name: 'Iron Skin', cost: 2, type: 'power',
    text: 'At your turn start, leave a\n2 Block ward.',
    detail: 'lands before you draw, so a turn is never lost to it.',
    play: ctx => { ctx.gainIronSkin(); },
  },

  // ---- Expansion asides ----
  wellspring: {
    id: 'wellspring', name: 'Wellspring', cost: 1, type: 'aside',
    text: 'For 2 rounds: at your turn start,\ngain 1 Energy.',
    play: ctx => { ctx.leaveAside(1, 2, 'energySelf'); },
  },
  lingeringfog: {
    id: 'lingeringfog', name: 'Lingering Fog', cost: 1, type: 'aside',
    text: 'For 3 rounds: at the enemy turn\nstart, apply 1 Weak to them.',
    tags: ['frost'],
    play: ctx => { ctx.leaveAsideOnTarget(1, 3, 'weakHolder'); },
  },
  huntersmark: {
    id: 'huntersmark', name: 'Hunter’s Mark', cost: 1, type: 'aside',
    text: 'For 2 rounds: at your turn start,\napply 1 Vulnerable to the enemy.',
    play: ctx => { ctx.leaveAside(1, 2, 'vulnTarget'); },
  },
  rampartrite: {
    id: 'rampartrite', name: 'Rampart Rite', cost: 1, type: 'aside',
    text: 'For 2 rounds: at your turn start,\nleave a 3 Block ward.',
    play: ctx => { ctx.leaveAside(3, 2, 'wardSelf'); },
  },
  sharedpyre: {
    id: 'sharedpyre', name: 'Shared Pyre', cost: 1, type: 'aside',
    text: 'For 3 rounds: at your turn start,\ndeal 2 damage to the enemy and\nlose 1 HP.',
    detail: 'You lose 1 HP per tick no matter what your wards hold; the 2 to the enemy is ordinary damage they can ward.',
    play: ctx => { ctx.leaveAside(2, 3, 'pyreBoth'); },
  },
  timebomb: {
    id: 'timebomb', name: 'Time Bomb', cost: 1, type: 'aside',
    text: 'After 3 of your turn starts, deal\n15 damage to the enemy.\nWards absorb it first.',
    detail: 'Sits beside you, so your opponent can read the countdown. The blast is ordinary damage, absorbed by wards first.',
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
    text: 'Leave a 2 Block ward.\nDraw a card.',
    play: ctx => { ctx.leaveWard(2); ctx.drawCards(1); },
  },
  taunt: {
    id: 'taunt', name: 'Taunt', cost: 0, type: 'instant',
    text: 'Apply 1 Vulnerable to the enemy.\nDraw a card.',
    play: ctx => { ctx.applyVulnerable(1); ctx.drawCards(1); },
  },
  focus: {
    id: 'focus', name: 'Focus', cost: 0, type: 'instant',
    text: 'Your next Attack this turn deals\n2 more damage. Draw a card.',
    play: ctx => { ctx.empowerNextAttack(2); ctx.drawCards(1); },
  },

  // ---- Proc samples ----
  firearrow: {
    id: 'firearrow', name: 'Fire Arrow', cost: 1, type: 'attack',
    text: 'Deal 4 damage.\nDeals 6 if the enemy carries a\nFire mark.',
    tags: ['fire'],
    play: ctx => { ctx.dealDamage(4); },
  },
  vampiric: {
    id: 'vampiric', name: 'Vampiric Edge', cost: 1, type: 'power',
    text: 'Whenever one of your cards\ndeals damage, heal 1 HP.',
    detail: 'Triggers at most twice a turn on this card, and four times a turn across everything you have in play.',
    listener: { on: 'damageDealt', text: 'Heal 1 when you deal damage.', effect: ctx => { ctx.healSelf(1); } },
    play: () => {},
  },
  wardsong: {
    id: 'wardsong', name: 'Ward Song', cost: 2, type: 'power',
    text: 'Whenever you regain HP, 50%\nchance to leave a 1 Block ward.',
    detail: 'Triggers at most twice a turn on this card, and four times a turn across everything you have in play.',
    listener: { on: 'hpHealed', chance: 50, text: '50%: leave a 1 Block ward when you heal.', effect: ctx => { ctx.leaveWard(1); } },
    play: () => {},
  },
};

/** Every card that has a definition. Grows with the standard and class pools. */
export const CARD_IDS = Object.keys(CARDS) as CardId[];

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
    case 'bargainSelf': return 'embercurse';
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
