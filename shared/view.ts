import { CARDS } from './cards';
import type { AsideKind, CardId, GameEvent, GameSnapshot, GameState, PlayerIndex, PlayerState, PlayerView } from './types';

export interface SnapshotMeta {
  seq: number;
  deadline: number | null;
  serverNow: number;
  turnTimeMs: number;
  /** Optional avatar URLs per seat (null when the player has no picture). */
  avatars?: [string | null, string | null];
  /** Optional wins totals per seat. */
  wins?: [number, number];
  /** Optional wins-leaderboard placements per seat. */
  winsRank?: [number | null, number | null];
  /** Optional bot-seat flags per seat. */
  isBot?: [boolean, boolean];
  /** Whether a bot match is paused. */
  paused?: boolean;
  /** Turn time left when paused. */
  pausedRemainingMs?: number | null;
}

function toPlayerView(
  p: PlayerState,
  own: boolean,
  avatarUrl: string | null,
  wins: number,
  winsRank: number | null,
  isBot: boolean,
): PlayerView {
  return {
    name: p.name,
    isBot,
    avatarUrl,
    wins,
    winsRank,
    hp: p.hp,
    maxHp: p.maxHp,
    energy: p.energy,
    maxEnergy: p.maxEnergy,
    strength: p.strength,
    vuln: p.vuln,
    weak: p.weak,
    strengthRound: p.strengthRound,
    vulnRound: p.vulnRound,
    weakRound: p.weakRound,
    nextAttackBonus: p.nextAttackBonus,
    bloodPact: p.bloodPact,
    bulwark: p.bulwark,
    ironSkin: p.ironSkin,
    dealtDamageLastTurn: p.dealtDamageLastTurn,
    poison: {
      amount: p.asides.filter(a => a.kind === 'poisonTarget').reduce((sum, a) => sum + a.amount, 0),
      rounds: p.asides.filter(a => a.kind === 'poisonTarget').reduce((max, a) => Math.max(max, a.roundsLeft), 0),
    },
    // The opponent's hand is never sent — only how many cards they hold.
    hand: own ? p.hand.map(c => ({ uid: c.uid, cardId: c.cardId })) : [],
    handCount: p.hand.length,
    // Queued identities are private until they resolve — asides included. The
    // opponent only learns how many cards are queued (backs), never which.
    queued: own ? p.queued.map(c => ({ uid: c.uid, cardId: c.cardId })) : [],
    queuedCount: p.queued.length,
    queuedAsides: own ? p.queued.filter(c => CARDS[c.cardId].type === 'aside').map(c => ({ uid: c.uid, cardId: c.cardId })) : [],
    lastAside: p.lastAside ? { ...p.lastAside } : null,
    asides: p.asides.map(a => ({ ...a })),
    drawCount: p.draw.length,
    discardCount: p.discard.length,
    wards: p.wards.map(w => ({ ...w })),
    mulligansLeft: own ? p.mulligansLeft : 0,
  };
}

/** Build the personalized view of the game for one seat. Never includes draw order or the other hand. */
export function toSnapshot(state: GameState, viewer: PlayerIndex, meta: SnapshotMeta): GameSnapshot {
  const avatars = meta.avatars ?? [null, null];
  const wins = meta.wins ?? [0, 0];
  const winsRank = meta.winsRank ?? [null, null];
  const isBot = meta.isBot ?? [false, false];
  const players: [PlayerView, PlayerView] = [
    toPlayerView(state.players[0], viewer === 0, avatars[0], wins[0], winsRank[0], isBot[0]),
    toPlayerView(state.players[1], viewer === 1, avatars[1], wins[1], winsRank[1], isBot[1]),
  ];
  return {
    seq: meta.seq,
    you: viewer,
    mode: state.mode,
    turn: state.turn,
    active: state.active,
    planning: state.planning,
    ready: [state.ready[0], state.ready[1]],
    status: state.status,
    winner: state.winner,
    reason: state.reason,
    players,
    deadline: meta.deadline,
    paused: meta.paused ?? false,
    pausedRemainingMs: meta.pausedRemainingMs ?? null,
    serverNow: meta.serverNow,
    turnTimeMs: meta.turnTimeMs,
    log: state.log.map(entry => ({ ...entry })),
  };
}

/** Strip private card identities from draw/queue events aimed at the other seat. */
export function redactEventsFor(events: readonly GameEvent[], viewer: PlayerIndex): GameEvent[] {
  return events.map(ev => {
    if (ev.type === 'draw' && ev.player !== viewer) {
      return { type: 'draw', player: ev.player, count: ev.count };
    }
    if (ev.type === 'handMulliganed' && ev.player !== viewer) {
      return { type: 'handMulliganed', player: ev.player, cards: [], drawn: ev.drawn };
    }

    if ((ev.type === 'cardQueued' || ev.type === 'cardUnqueued') && ev.player !== viewer) {
      // The opponent sees a card back fly to/from the mat, never which card it is. The uid is
      // retained (it carries no identity) so the back can be keyed during the animation.
      return { ...ev, hidden: true, card: { uid: ev.card.uid, cardId: 'strike' as const } };
    }
    return ev;
  });
}

/** Which seat's side column a resolved aside is shown on (poison/curseTarget -> foe, else owner). Owner-only while queued. */
export function asideHolderSeat(cardId: CardId, owner: PlayerIndex): PlayerIndex {
  const foeKinds = new Set(['venom', 'venomstrike', 'doomstrike', 'lingeringfog']);
  return foeKinds.has(cardId) ? (owner === 0 ? 1 : 0) : owner;
}

/** Default (amount, rounds) for a queued aside card, for side-column pills before resolution. */
export const ASIDE_DEFAULTS: Record<string, { amount: number; rounds: number }> = {
  venom: { amount: 2, rounds: 2 },
  regrowth: { amount: 2, rounds: 3 },
  venomstrike: { amount: 3, rounds: 2 },
  doomstrike: { amount: 3, rounds: 2 },
  embercurse: { amount: 2, rounds: 3 },
  thornbond: { amount: 1, rounds: 3 },
  warbanner: { amount: 1, rounds: 2 },
  wellspring: { amount: 1, rounds: 2 },
  lingeringfog: { amount: 1, rounds: 3 },
  huntersmark: { amount: 1, rounds: 2 },
  rampartrite: { amount: 3, rounds: 2 },
  sharedpyre: { amount: 2, rounds: 3 },
  timebomb: { amount: 15, rounds: 3 },
  echo: { amount: 0, rounds: 0 },
};

export type EffectiveLastAside = PlayerState['lastAside'];

export interface AsideEffect {
  kind: AsideKind;
  amount: number;
  rounds: number;
  onTarget: boolean;
}

function asideEffectForCard(cardId: CardId): AsideEffect | null {
  switch (cardId) {
    case 'venom': return { kind: 'poisonTarget', amount: 2, rounds: 2, onTarget: true };
    case 'regrowth': return { kind: 'healSelf', amount: 2, rounds: 3, onTarget: false };
    case 'venomstrike': return { kind: 'poisonTarget', amount: 3, rounds: 2, onTarget: true };
    case 'doomstrike': return { kind: 'curseTarget', amount: 3, rounds: 2, onTarget: true };
    case 'embercurse': return { kind: 'curseSelf', amount: 2, rounds: 3, onTarget: false };
    case 'thornbond': return { kind: 'thornsSelf', amount: 1, rounds: 3, onTarget: false };
    case 'warbanner': return { kind: 'strengthSelf', amount: 1, rounds: 2, onTarget: false };
    case 'wellspring': return { kind: 'energySelf', amount: 1, rounds: 2, onTarget: false };
    case 'lingeringfog': return { kind: 'weakHolder', amount: 1, rounds: 3, onTarget: true };
    case 'huntersmark': return { kind: 'vulnTarget', amount: 1, rounds: 2, onTarget: false };
    case 'rampartrite': return { kind: 'wardSelf', amount: 3, rounds: 2, onTarget: false };
    case 'sharedpyre': return { kind: 'pyreBoth', amount: 2, rounds: 3, onTarget: false };
    case 'timebomb': return { kind: 'bombTarget', amount: 15, rounds: 3, onTarget: false };
    default: return null;
  }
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
  }
}

/** Card id whose effect the queued aside at `index` will leave (Echo resolves to its source card). */
export function queuedAsideSourceCardId(
  queued: readonly { cardId: CardId }[],
  index: number,
  lastAside: EffectiveLastAside,
): CardId | null {
  const card = queued[index];
  if (!card) return null;
  if (card.cardId !== 'echo') {
    return asideEffectForCard(card.cardId) ? card.cardId : null;
  }
  let source: CardId | null = lastAside ? (lastAside.cardId ?? asideCardIdForKind(lastAside.kind)) : null;
  for (let i = 0; i <= index; i++) {
    const id = queued[i]!.cardId;
    if (id === 'echo') continue;
    if (asideEffectForCard(id)) source = id;
  }
  return source;
}

/**
 * Effective aside effect the queued card at `index` will leave, simulating the
 * queue left-to-right (Echo repeats the latest effect at its point in the queue).
 */
export function queuedAsideEffect(
  queued: readonly { cardId: CardId }[],
  index: number,
  lastAside: EffectiveLastAside,
): AsideEffect | null {
  const card = queued[index];
  if (!card) return null;
  let effective: AsideEffect | null = lastAside ? { ...lastAside } : null;
  for (let i = 0; i <= index; i++) {
    const id = queued[i]!.cardId;
    if (id === 'echo') continue; // repeats `effective`; leaves it unchanged
    const next = asideEffectForCard(id);
    if (next) effective = next;
  }
  return card.cardId === 'echo' ? effective : asideEffectForCard(card.cardId);
}

/** Holder seat for a queued aside at `index`, resolved from its actual effect (Echo included). */
export function queuedAsideHolderSeat(
  queued: readonly { cardId: CardId }[],
  index: number,
  owner: PlayerIndex,
  lastAside: EffectiveLastAside,
): PlayerIndex {
  const effect = queuedAsideEffect(queued, index, lastAside);
  if (!effect) return asideHolderSeat(queued[index]?.cardId ?? 'venom', owner);
  return effect.onTarget ? (owner === 0 ? 1 : 0) : owner;
}

export function asideKindLabel(kind: AsideKind): string {
  switch (kind) {
    case 'poisonTarget': return 'Poison';
    case 'curseTarget': return 'Curse';
    case 'curseSelf': return 'Ember Curse';
    case 'healSelf': return 'Regrowth';
    case 'thornsSelf': return 'Thornbond';
    case 'strengthSelf': return 'War Banner';
    case 'energySelf': return 'Wellspring';
    case 'weakHolder': return 'Lingering Fog';
    case 'vulnTarget': return 'Hunter\u2019s Mark';
    case 'wardSelf': return 'Rampart Rite';
    case 'pyreBoth': return 'Shared Pyre';
    case 'bombTarget': return 'Time Bomb';
  }
}
