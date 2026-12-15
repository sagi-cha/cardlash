import { CARDS } from './cards';
import type { CardId, GameEvent, GameSnapshot, GameState, PlayerIndex, PlayerState, PlayerView } from './types';

export interface SnapshotMeta {
  seq: number;
  deadline: number | null;
  serverNow: number;
  turnTimeMs: number;
}

function toPlayerView(p: PlayerState, own: boolean): PlayerView {
  return {
    name: p.name,
    hp: p.hp,
    maxHp: p.maxHp,
    energy: p.energy,
    maxEnergy: p.maxEnergy,
    strength: p.strength,
    vuln: p.vuln,
    weak: p.weak,
    poison: {
      amount: p.asides.filter(a => a.kind === 'poisonTarget').reduce((sum, a) => sum + a.amount, 0),
      rounds: p.asides.filter(a => a.kind === 'poisonTarget').reduce((max, a) => Math.max(max, a.roundsLeft), 0),
    },
    // The opponent's hand is never sent — only how many cards they hold.
    hand: own ? p.hand.map(c => ({ uid: c.uid, cardId: c.cardId })) : [],
    handCount: p.hand.length,
    // Queued attack/skill/power identities are private until they resolve; aside cards lie
    // face-up on the side of the mat from placement, so queued asides are public.
    queued: own ? p.queued.map(c => ({ uid: c.uid, cardId: c.cardId })) : [],
    queuedCount: p.queued.filter(c => CARDS[c.cardId].type !== 'aside').length,
    queuedAsides: p.queued.filter(c => CARDS[c.cardId].type === 'aside').map(c => ({ uid: c.uid, cardId: c.cardId })),
    asides: p.asides.map(a => ({ ...a })),
    drawCount: p.draw.length,
    discardCount: p.discard.length,
    wards: p.wards.map(w => ({ ...w })),
  };
}

/** Build the personalized view of the game for one seat. Never includes draw order or the other hand. */
export function toSnapshot(state: GameState, viewer: PlayerIndex, meta: SnapshotMeta): GameSnapshot {
  const players: [PlayerView, PlayerView] = [
    toPlayerView(state.players[0], viewer === 0),
    toPlayerView(state.players[1], viewer === 1),
  ];
  return {
    seq: meta.seq,
    you: viewer,
    turn: state.turn,
    active: state.active,
    status: state.status,
    winner: state.winner,
    reason: state.reason,
    players,
    deadline: meta.deadline,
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
    if (
      (ev.type === 'cardQueued' || ev.type === 'cardUnqueued') &&
      ev.player !== viewer &&
      CARDS[ev.card.cardId].type !== 'aside'
    ) {
      // The opponent sees a card back fly to/from the mat, never which card it is. The uid is
      // retained (it carries no identity) so the back can be keyed during the animation.
      return { ...ev, hidden: true, card: { uid: ev.card.uid, cardId: 'strike' as const } };
    }
    return ev;
  });
}

/** Which seat's side column a queued aside is shown on (poison/curseTarget -> foe, else owner). */
export function asideHolderSeat(cardId: CardId, owner: PlayerIndex): PlayerIndex {
  const foeKinds = new Set(['venom', 'venomstrike', 'doomstrike']);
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
  echo: { amount: 0, rounds: 0 },
};
