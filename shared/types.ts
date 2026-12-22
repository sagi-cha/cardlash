/** Core Cardlash types. Pure data — no DOM or Node APIs. */

import type { CardId } from './cardIds';

export type { CardId } from './cardIds';

export type PlayerIndex = 0 | 1;

/** Playable arena classes. The rules for each live in shared/classes.ts. */
export type ClassId = 'warden' | 'assassin' | 'berserker' | 'arcanist' | 'oracle' | 'duelist';

/** Rules version a match was created under. Classic is the original game, frozen. */
export type RulesetId = 'classic' | 'experimental';

export const RULESETS: readonly RulesetId[] = ['classic', 'experimental'];

export function isRulesetId(value: unknown): value is RulesetId {
  return typeof value === 'string' && (RULESETS as readonly string[]).includes(value);
}
export type CardType = 'attack' | 'skill' | 'power' | 'aside' | 'instant';
export type GameMode = 'quicks' | 'duels' | 'drafts';
type GameStatus = 'playing' | 'over';
export type MatchEndReason = 'hp' | 'surrender' | 'forfeit';

export interface CardInstance {
  uid: string;
  cardId: CardId;
}

/** Result of applying damage or HP loss. */
export interface DamageResult {
  amount: number;
  absorbed: number;
  hpLoss: number;
  lethal: boolean;
}

/**
 * A defense card living on the table. Its uid is the uid of the card instance it
 * came from, so it can be returned to its owner's discard pile when it leaves play.
 */
export interface Ward {
  uid: string;
  cardId: CardId;
  hp: number;
  maxHp: number;
  /** Spiked Ward: damage dealt to the attacker when this ward is shattered. */
  spike?: number;
  /** Set on copied wards (Mirror Ward) to remember the card they duplicated. */
  sourceCardId?: CardId;
  /** True when this card was created/cloned by another card's effect (not the played card itself). */
  child?: boolean;
}

/**
 * A persistent side card living on the mat until its rounds run out: Regrowth beside its
 * caster (heals the caster), Venom beside its victim (poisons the victim each round).
 */
/** Tick behaviour of an aside. */
export type AsideKind =
  | 'poisonTarget' | 'healSelf' | 'curseTarget' | 'curseSelf' | 'thornsSelf' | 'strengthSelf'
  | 'energySelf' | 'weakHolder' | 'vulnTarget' | 'wardSelf' | 'pyreBoth' | 'bombTarget'
  /** Pure label: carries reaction tags and/or a listener, ticks nothing on its own. */
  | 'mark';

export interface Aside {
  uid: string;
  cardId: CardId;
  /** Seat whose discard pile the card returns to when it expires. */
  owner: PlayerIndex;
  /** Tick behaviour. */
  kind: AsideKind;
  /** Effect magnitude per round (e.g. HP healed / poison damage per tick). */
  amount: number;
  roundsLeft: number;
  /** Echo copies: the source card whose effect is repeated (for hover previews). */
  sourceCardId?: CardId;
  /** True when this card was created/cloned by another card's effect (not the played card itself). */
  child?: boolean;
}

/** A permanent listener card active for one seat (from a Power). */
export interface ListenerState {
  uid: string;
  cardId: CardId;
}

/** A listener as shown to its owner, with the triggers it has left this turn. */
export interface ListenerView extends ListenerState {
  remainingTriggers: number;
}

export interface PlayerState {
  name: string;
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  /** Energy banked by queued cards, applied at the start of this player's next turn. */
  bonusEnergy: number;
  strength: number;
  vuln: number;
  weak: number;
  /** Round each status counter was last raised; a status loses 1 per round starting one full round later. */
  strengthRound: number;
  vulnRound: number;
  weakRound: number;
  /** Most recent aside effect this player left (for Echo). */
  lastAside: { cardId?: CardId; kind: AsideKind; amount: number; rounds: number; onTarget: boolean } | null;
  /** Bonus damage applied to the next attack card played this turn (Focus). */
  nextAttackBonus: number;
  /** Vulnerable applied by the next attack card this turn (Battle Focus). */
  nextAttackVuln: number;
  /** Persistent power stacks. */
  bloodPact: number;
  bulwark: number;
  ironSkin: number;
  /** Whether this player dealt damage during their current / most recent turn (Riposte). */
  dealtDamageThisTurn: boolean;
  dealtDamageLastTurn: boolean;
  hand: CardInstance[];
  /** Cards placed on the mat this turn, in resolution order. Resolved on End Turn. */
  queued: CardInstance[];
  asides: Aside[];
  draw: CardInstance[];
  discard: CardInstance[];
  wards: Ward[];
  turnPlays: CardId[];

  /** Mulligan/discards remaining for the whole match (never refills). */
  mulligansLeft: number;

  /** Chosen class, or null for a classless baseline match (tests, tutorials). */
  classId: ClassId | null;
  /** Cards the hand tops up to at turn start (Duelist keeps one extra). */
  handSize: number;
  /** Berserker: queued card that was paid for with this turn's 1-Energy overspend. */
  overspendCardUid: string | null;
  /** HP actually paid for that overspend, refunded if the card is taken back. */
  overspendHpLost: number;
  /** Arcanist: queued Power that used this turn's once-per-turn discount. */
  discountCardUid: string | null;
  /** Bleed stacks: at the end of your turn lose this much HP, then the stacks decay by one. */
  bleed: number;
  /** Permanent listener cards from Powers. Aside listeners are derived from `asides`. */
  listeners: ListenerState[];
  /** Every Power card resolved this match, in order (for Power-count payoffs and the effects panel). */
  powerCards: CardId[];
}

export type LogEntry =
  | { kind: 'attack'; actor: PlayerIndex; cardId: CardId; damage: number; vuln: number | null; weak?: number | null }
  | { kind: 'skill'; actor: PlayerIndex; cardId: CardId; ward: number; healed?: number; drawn?: number; stolen?: number; shattered?: number; reinforced?: number }
  | { kind: 'power'; actor: PlayerIndex; cardId: CardId; strength: number; drawn?: number }
  | { kind: 'aside'; actor: PlayerIndex; cardId: CardId; target: PlayerIndex; amount: number; rounds: number }
  | { kind: 'system'; code: 'start' | 'surrender' | 'forfeit'; actor?: PlayerIndex }
  | { kind: 'result'; winner: PlayerIndex; reason: MatchEndReason };

export interface GameState {
  /** Seed the match was created with. Kept for replay; never sent while a match is live. */
  seed: number;
  rngState: number;
  /** Game mode this match belongs to (affects deck rules only). */
  mode: GameMode;
  /** Rules version pinned when the match was created; never changes mid-match. */
  ruleset: RulesetId;
  /** Seat that moves first this match. Classic always gives it to seat 0; experimental rolls it from the seed. */
  firstSeat: PlayerIndex;
  nextUid: number;
  /** Duel round: 1 on the first player's turn, increments when that player's turn comes around again. */
  turn: number;
  active: PlayerIndex;
  /** True during the simultaneous first-round selection phase. */
  planning: boolean;
  /** Per-seat lock-in flags during the first-round planning phase. */
  ready: [boolean, boolean];
  status: GameStatus;
  winner: PlayerIndex | null;
  reason: MatchEndReason | null;
  players: [PlayerState, PlayerState];
  log: LogEntry[];
  /** Per-turn proc bookkeeping (reaction and listener counts), reset at each turn start. */
  procCounts: Record<string, number>;
  /** Listener triggers used this turn. */
  listenerTriggers: number;
}

/* ================= EVENTS (deltas the client animates / replays) ================= */

export type GameEvent =
  | { type: 'cardQueued'; player: PlayerIndex; card: CardInstance; hidden?: false }
  | { type: 'cardQueued'; player: PlayerIndex; card: { uid: string }; hidden: true }
  | { type: 'cardUnqueued'; player: PlayerIndex; card: CardInstance; hidden?: false }
  | { type: 'cardUnqueued'; player: PlayerIndex; card: { uid: string }; hidden: true }
  | { type: 'queueReordered'; player: PlayerIndex; order: string[] }
  | { type: 'cardPlayed'; player: PlayerIndex; card: CardInstance; cardType: CardType; energyLeft: number }
  | { type: 'poisonTicked'; player: PlayerIndex; amount: number; roundsLeft: number; hpAfter: number; lethal: boolean }
  | { type: 'regrowthTicked'; player: PlayerIndex; amount: number; roundsLeft: number; hpAfter: number }
  | { type: 'asidePlaced'; player: PlayerIndex; source: PlayerIndex; aside: Aside }
  | { type: 'asideExpired'; player: PlayerIndex; aside: Aside }
  | { type: 'wardPlaced'; player: PlayerIndex; ward: Ward }
  | {
      type: 'wardHit';
      target: PlayerIndex;
      wardUid: string;
      cardId: CardId;
      hpBefore: number;
      hpAfter: number;
      absorbed: number;
      destroyed: boolean;
    }
  | {
      type: 'hpLost';
      source: PlayerIndex;
      target: PlayerIndex;
      amount: number;
      absorbed: number;
      hpAfter: number;
      lethal: boolean;
    }
  | { type: 'vulnApplied'; source: PlayerIndex; target: PlayerIndex; amount: number; vulnAfter: number; absorbed: number }
  | { type: 'strengthGained'; player: PlayerIndex; amount: number; strengthAfter: number }
  | { type: 'healed'; player: PlayerIndex; amount: number; hpAfter: number }
  | { type: 'weakApplied'; source: PlayerIndex; target: PlayerIndex; amount: number; weakAfter: number }
  | { type: 'weakTicked'; player: PlayerIndex; from: number; to: number }
  | { type: 'strengthTicked'; player: PlayerIndex; from: number; to: number }
  | { type: 'selfDamaged'; player: PlayerIndex; amount: number; hpAfter: number; lethal: boolean }
  | { type: 'energyGained'; player: PlayerIndex; amount: number; energyAfter: number }
  | { type: 'wardShattered'; target: PlayerIndex; ward: Ward }
  | { type: 'wardStolen'; from: PlayerIndex; to: PlayerIndex; ward: Ward }
  | {
      type: 'wardReinforced';
      player: PlayerIndex;
      wardUid: string;
      cardId: CardId;
      hpBefore: number;
      hpAfter: number;
      maxHp: number;
      amount: number;
    }
  | { type: 'vulnRemoved'; player: PlayerIndex; amount: number }
  | { type: 'weakRemoved'; player: PlayerIndex; amount: number }
  | { type: 'nextAttackBoosted'; player: PlayerIndex; amount: number; total: number }
  | { type: 'asideTicked'; player: PlayerIndex; kind: AsideKind; amount: number; roundsLeft: number; hpAfter: number; lethal: boolean }
  | { type: 'handDiscarded'; player: PlayerIndex; count: number }
  | { type: 'handMulliganed'; player: PlayerIndex; cards: CardInstance[]; drawn: number }
  | { type: 'vulnTicked'; player: PlayerIndex; from: number; to: number }
  | { type: 'bleedApplied'; source: PlayerIndex; target: PlayerIndex; amount: number; bleedAfter: number }
  | { type: 'bleedTicked'; player: PlayerIndex; amount: number; hpAfter: number; lethal: boolean }
  | { type: 'reaction'; player: PlayerIndex; reactionId: string; name: string; depth: number; amount: number }
  | { type: 'listenerTriggered'; player: PlayerIndex; cardId: CardId; event: string; amount: number }
  | { type: 'turnStart'; player: PlayerIndex; turn: number }
  | { type: 'playerReady'; player: PlayerIndex }
  | { type: 'shuffle'; player: PlayerIndex; count: number }
  | { type: 'draw'; player: PlayerIndex; count: number; cards?: CardInstance[] }
  | { type: 'matchOver'; winner: PlayerIndex; reason: MatchEndReason };

export type GameAction =
  | { type: 'placeCard'; side: PlayerIndex; cardUid: string }
  | { type: 'unplaceCard'; side: PlayerIndex; cardUid: string }
  | { type: 'moveQueued'; side: PlayerIndex; cardUid: string; toIndex: number }
  | { type: 'mulliganHand'; side: PlayerIndex; cardUids: string[] }
  | { type: 'endTurn'; side: PlayerIndex }
  | { type: 'surrender'; side: PlayerIndex }
  | { type: 'forfeit'; side: PlayerIndex };

export type RuleErrorCode =
  | 'GAME_OVER'
  | 'NOT_ACTIVE'
  | 'CARD_NOT_IN_HAND'
  | 'CARD_NOT_IN_QUEUE'
  | 'NOT_ENOUGH_ENERGY'
  | 'NO_MULLIGANS_LEFT'
  | 'BAD_ACTION';

export type ActionResult =
  | { ok: true; state: GameState; events: GameEvent[] }
  | { ok: false; code: RuleErrorCode; message: string };

/* ================= PERSONALIZED VIEWS (what a player is allowed to see) ================= */

export interface PlayerView {
  name: string;
  /** True when this seat is controlled by the server bot. */
  isBot: boolean;
  /** Account avatar URL, or null for guests / players without one. */
  avatarUrl: string | null;
  /** Total wins for this player (0 for guests). */
  wins: number;
  /** Wins-leaderboard placement, or null when unavailable. */
  winsRank: number | null;
  hp: number;
  maxHp: number;
  energy: number;
  maxEnergy: number;
  strength: number;
  vuln: number;
  weak: number;
  /** Round each status counter was last raised (for decay timing). */
  strengthRound: number;
  vulnRound: number;
  weakRound: number;
  /** Bonus damage queued for this player's next attack this turn (Focus). */
  nextAttackBonus: number;
  /** Persistent powers active for this seat. */
  bloodPact: number;
  bulwark: number;
  ironSkin: number;
  /** True if this player dealt damage to the opponent during their most recent turn (Riposte). */
  dealtDamageLastTurn: boolean;
  /** Public poison status: damage taken at this player's turn start, ticks remaining. */
  poison: { amount: number; rounds: number };
  /** Only populated for the viewer's own seat. */
  hand: CardInstance[];
  handCount: number;
  /** Own queued cards in resolution order; empty for the opponent (see queuedCount). */
  queued: CardInstance[];
  /** Queued cards on the mat this turn (backs to the opponent, asides included). */
  queuedCount: number;
  /**
   * Queued aside cards. Own asides are visible to their owner; the opponent
   * only gets the count above and sees backs like every other queued card.
   */
  queuedAsides: CardInstance[];
  /** Most recent aside effect this player left (for Echo); own seat only. */
  lastAside: PlayerState['lastAside'];
  asides: Aside[];
  drawCount: number;
  discardCount: number;
  wards: Ward[];

  /** Mulligans remaining for this player across the whole match (own seat only). */
  mulligansLeft: number;

  /** Chosen class, or null for a classless baseline match. */
  classId: ClassId | null;
  /** Cards the hand tops up to at turn start. */
  handSize: number;
  /** Berserker: queued card paid for with this turn's overspend (own seat only). */
  overspendCardUid: string | null;
  /** Arcanist: queued Power that used this turn's discount (own seat only). */
  discountCardUid: string | null;
  /** Bleed stacks on this player. */
  bleed: number;
  /** Permanent listener cards active for this player. */
  listeners: ListenerView[];
  /** Power cards resolved this match. */
  powerCards: CardId[];
}

export interface GameSnapshot {
  seq: number;
  you: PlayerIndex;
  /** Game mode of this match. */
  mode: GameMode;
  /** Rules version pinned when the match was created. */
  ruleset: RulesetId;
  /** Seat that moved first this match. */
  firstSeat: PlayerIndex;
  turn: number;
  active: PlayerIndex;
  planning: boolean;
  ready: [boolean, boolean];
  status: GameStatus;
  winner: PlayerIndex | null;
  reason: MatchEndReason | null;
  players: [PlayerView, PlayerView];
  /** Epoch ms when the active turn ends, or null if no turn timer is running. */
  deadline: number | null;
  /** True while a bot match is paused by the human player. */
  paused: boolean;
  /** Turn time left when paused, or null when not paused / no timer. */
  pausedRemainingMs: number | null;
  /** Server clock at the time the snapshot was produced (for client clock offset). */
  serverNow: number;
  turnTimeMs: number;
  log: LogEntry[];
  /** Listener triggers used this turn and the per-turn cap (for the HUD). */
  listenerTriggers: number;
  listenerTriggerCap: number;
}
