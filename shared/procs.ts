import type { CardType, DamageResult, PlayerIndex } from './types';

/**
 * Labels carried by cards and marks. Tags are descriptors only: they never
 * change damage or healing by themselves. They decide which reactions fire.
 */
export type CardTag =
  | 'steel'
  | 'fire'
  | 'poison'
  | 'bleed'
  | 'frost'
  | 'arcane'
  | 'ward'
  | 'heal'
  | 'draw'
  | 'energy';

/** Events a listener card can watch. */
export type ProcEventKind =
  | 'damageDealt'
  | 'damageTaken'
  | 'hpHealed'
  | 'wardCreated'
  | 'cardPlayed'
  | 'turnStarted';

/**
 * Effects shared by card resolution and proc effects. Implemented once by the
 * engine so the two contexts cannot drift apart.
 */
export interface EffectContext {
  readonly self: PlayerIndex;
  readonly target: PlayerIndex;
  applyVulnerable(amount: number): void;
  applyWeak(amount: number): void;
  applyBleed(amount: number): void;
  gainStrength(amount: number): void;
  healSelf(amount: number): number;
  loseHpSelf(amount: number): DamageResult;
  /** Energy now (instants, turn-start effects). */
  gainEnergy(amount: number): void;
  /** Energy banked for the next turn (effects that resolve during End Turn). */
  gainEnergyNextTurn(amount: number): void;
}

/**
 * The small effect surface shared by listener cards and tag reactions.
 * Implemented by the engine; effects never touch state directly.
 */
export interface ProcContext extends EffectContext {
  /** Magnitude of the triggering event or of the consumed mark. */
  readonly amount: number;
  /** Type of the card that triggered a cardPlayed listener. */
  readonly cardType?: CardType;
  readonly selfHp: number;
  readonly selfMaxHp: number;
  dealDamage(amount: number, opts?: { doubleVsWards?: boolean }): void;
  leaveWard(amount: number): void;
  drawCards(amount: number): number;
  reinforceOldestWard(amount: number): number;
}

/** Longest chain of reactions one card may start (A -> B -> C is depth 2). */
export const MAX_CHAIN_DEPTH = 2;
/** Most proc events a single card may emit per turn. */
export const MAX_PROCS_PER_CARD = 2;
/** Most times one listener card may fire per turn. */
export const MAX_TRIGGERS_PER_LISTENER = 2;
/** Most listener triggers per turn across everything in play. */
export const MAX_LISTENER_TRIGGERS_PER_TURN = 4;

/** A "whenever X happens, do Y" rider attached to a card. */
export interface ListenerDef {
  readonly on: ProcEventKind;
  /** Only react to a card of this type (checked before the trigger is spent). */
  readonly onlyType?: CardType;
  /** Percent chance to fire (0-100); omit for always. */
  readonly chance?: number;
  /** One-line rules text shown on the card. */
  readonly text: string;
  readonly effect: (ctx: ProcContext) => void;
}

/** What a reaction needs to be present on the opposing player. */
export type ReactionMark =
  | { readonly kind: 'asideTag'; readonly tag: CardTag }
  | { readonly kind: 'status'; readonly status: 'bleed' | 'vulnerable' | 'weak' }
  | { readonly kind: 'ward' };

/** One named interaction between a card tag and a mark. */
export interface ReactionDef {
  readonly id: string;
  readonly name: string;
  /** Tag the resolving card or effect must carry. */
  readonly trigger: CardTag;
  /** Mark required on the opposing player. It is consumed when the reaction fires. */
  readonly mark: ReactionMark;
  readonly text: string;
  /** Tag carried by this reaction's own effect, allowing one follow-up reaction. */
  readonly produces?: CardTag;
  readonly effect: (ctx: ProcContext) => void;
}

/**
 * The reaction table. Order matters: when several reactions match, the first
 * one listed fires. Marks are consumed by the engine before the effect runs,
 * and `ctx.amount` is the consumed mark's magnitude.
 */
export const REACTIONS: readonly ReactionDef[] = [
  {
    id: 'explosion',
    name: 'Fire + Poison',
    trigger: 'fire',
    mark: { kind: 'asideTag', tag: 'poison' },
    text: 'Fire ignites poison: consume it and deal 3 damage plus 2 per poison.',
    produces: 'fire',
    effect: ctx => { ctx.dealDamage(3 + 2 * ctx.amount); },
  },
  {
    id: 'cauterize',
    name: 'Fire + Bleed',
    trigger: 'fire',
    mark: { kind: 'status', status: 'bleed' },
    text: 'Fire seals a bleeding wound: deal damage equal to the Bleed, then heal 2.',
    effect: ctx => { ctx.dealDamage(ctx.amount); ctx.healSelf(2); },
  },
  {
    id: 'melt',
    name: 'Fire + Frost',
    trigger: 'fire',
    mark: { kind: 'asideTag', tag: 'frost' },
    text: 'Fire thaws frost: consume it and apply 2 Vulnerable.',
    effect: ctx => { ctx.applyVulnerable(2); },
  },
  {
    id: 'combust',
    name: 'Fire + Fire',
    trigger: 'fire',
    mark: { kind: 'asideTag', tag: 'fire' },
    text: 'Fire feeds fire: consume the ember and deal 2 plus its amount.',
    produces: 'fire',
    effect: ctx => { ctx.dealDamage(2 + ctx.amount); },
  },
  {
    id: 'overcharge',
    name: 'Arcane + Ward',
    trigger: 'arcane',
    mark: { kind: 'ward' },
    text: 'Arcane overloads a ward: shatter it and deal its Block as damage.',
    effect: ctx => { ctx.dealDamage(ctx.amount); },
  },
  {
    id: 'shatterhex',
    name: 'Arcane + Weak',
    trigger: 'arcane',
    mark: { kind: 'status', status: 'weak' },
    text: 'Arcane cracks a weakened mind: consume 1 Weak and apply 2 Vulnerable.',
    effect: ctx => { ctx.applyVulnerable(2); },
  },
  {
    id: 'static',
    name: 'Arcane + Bleed',
    trigger: 'arcane',
    mark: { kind: 'status', status: 'bleed' },
    text: 'Arcane charges spilled blood: deal 2 damage and draw a card.',
    effect: ctx => { ctx.dealDamage(2); ctx.drawCards(1); },
  },
  {
    id: 'brittle',
    name: 'Frost + Poison',
    trigger: 'frost',
    mark: { kind: 'asideTag', tag: 'poison' },
    text: 'Frost curdles poison: consume it and apply 2 Weak.',
    effect: ctx => { ctx.applyWeak(2); },
  },
  {
    id: 'frostbite',
    name: 'Frost + Vulnerable',
    trigger: 'frost',
    mark: { kind: 'status', status: 'vulnerable' },
    text: 'Frost finds an opening: deal 2 damage and apply 1 Weak.',
    effect: ctx => { ctx.dealDamage(2); ctx.applyWeak(1); },
  },
  {
    id: 'bloodboil',
    name: 'Bleed + Poison',
    trigger: 'bleed',
    mark: { kind: 'asideTag', tag: 'poison' },
    text: 'Bleed carries poison: consume it and deal 2 plus its amount.',
    effect: ctx => { ctx.dealDamage(2 + ctx.amount); },
  },
  {
    id: 'leech',
    name: 'Poison + Bleed',
    trigger: 'poison',
    mark: { kind: 'status', status: 'bleed' },
    text: 'Poison feeds on a wound: consume all Bleed, heal that much.',
    effect: ctx => { ctx.healSelf(ctx.amount); },
  },
  {
    id: 'rend',
    name: 'Steel + Vulnerable',
    trigger: 'steel',
    mark: { kind: 'status', status: 'vulnerable' },
    text: 'Steel finds the crack: consume 1 Vulnerable and deal 4 damage.',
    effect: ctx => { ctx.dealDamage(4); },
  },
  {
    id: 'fissure',
    name: 'Steel + Ward',
    trigger: 'steel',
    mark: { kind: 'ward' },
    text: 'Blunt force shatters a ward and deals 2 damage.',
    effect: ctx => { ctx.dealDamage(2); },
  },
  {
    id: 'smite',
    name: 'Heal + Vulnerable',
    trigger: 'heal',
    mark: { kind: 'status', status: 'vulnerable' },
    text: 'A mended foe is still exposed: consume 1 Vulnerable and deal 3 damage.',
    effect: ctx => { ctx.dealDamage(3); },
  },
  {
    id: 'emberward',
    name: 'Ward + Fire',
    trigger: 'ward',
    mark: { kind: 'asideTag', tag: 'fire' },
    text: 'A ward smothers an ember: consume the fire mark and gain 2 Block.',
    effect: ctx => { ctx.leaveWard(2); },
  },
];
