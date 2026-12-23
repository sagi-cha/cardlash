import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { CARDS } from '../shared/cards';
import { CLASSES } from '../shared/classes';
import { MODE_INFO, isGameMode } from '../shared/modes';
import type { AnalyticsTimelineEntry } from '../shared/analytics';
import type { ReplayActionEntry, ReplayPayload, ReplaySeat } from '../shared/competitive';
import { applyReplayEntry, isGameAction, isGameState } from '../shared/replayRunner';
import type { CardId, CardInstance, GameAction, GameState, PlayerIndex } from '../shared/types';
import { cardDescHtmlFor } from './cardArt';
import { CardView } from './cards';
import { formatDuration } from './time';
import './replay.css';

interface ReplayProps {
  matchId: string;
  onExit: () => void;
}

const SPEEDS = [0.5, 1, 2, 4] as const;
type ReplaySpeed = (typeof SPEEDS)[number];

/** Autoplay dwell per step at 1x; the speed buttons scale it. */
const BASE_STEP_MS = 900;
/** Hand cards shown beside the played card before collapsing into a counter. */
const MAX_HAND_SHOWN = 8;

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================= timeline helpers ================= */

const num = (value: unknown): number | null => (typeof value === 'number' && Number.isFinite(value) ? value : null);

const seatOf = (value: unknown): PlayerIndex | null => (value === 0 || value === 1 ? value : null);

const hpPair = (value: unknown): [number, number] | null => {
  if (!Array.isArray(value)) return null;
  const [a, b] = value as unknown[];
  return typeof a === 'number' && typeof b === 'number' ? [a, b] : null;
};

const cardIdOf = (value: string | null): CardId | null =>
  value != null && Object.prototype.hasOwnProperty.call(CARDS, value) ? (value as CardId) : null;

function seatName(seats: [ReplaySeat, ReplaySeat], seat: number): string {
  return seat === 1 ? seats[1].name : seats[0].name;
}

function reasonLabel(reason: unknown): string {
  switch (reason) {
    case 'hp':
      return 'victory by HP';
    case 'surrender':
      return 'surrender';
    case 'forfeit':
      return 'forfeit';
    case 'timeout':
      return 'clock expired';
    default:
      return 'match over';
  }
}

function statusName(value: unknown): string | null {
  switch (value) {
    case 'vuln':
      return 'Vulnerable';
    case 'weak':
      return 'Weak';
    case 'strength':
      return 'Strength';
    default:
      return null;
  }
}

type StatusKey = 'vuln' | 'weak' | 'strength';

function statusKey(value: unknown): StatusKey | null {
  switch (value) {
    case 'vuln':
    case 'weak':
    case 'strength':
      return value;
    default:
      return null;
  }
}

function describeEntry(entry: AnalyticsTimelineEntry, seats: [ReplaySeat, ReplaySeat]): string {
  const data = entry.data;
  const who = seatName(seats, entry.seat);
  const cardId = cardIdOf(entry.cardId);
  const cardName = cardId ? CARDS[cardId].name : null;
  switch (entry.kind) {
    case 'start':
      return 'Match started';
    case 'turn': {
      const turn = num(data.turn);
      return `${who} starts ${turn != null ? `turn ${turn}` : 'their turn'}`;
    }
    case 'play':
      return cardName ? `${who} plays ${cardName}` : `${who} plays a card`;
    case 'ward': {
      const hp = num(data.hp);
      return `${who} raises ${cardName ?? 'a ward'}${hp != null ? ` (${hp} block)` : ''}`;
    }
    case 'wardHit': {
      const absorbed = num(data.absorbed);
      const left = num(data.hpAfter);
      const tail = data.destroyed === true ? ' and shatters' : left != null ? ` (${left} left)` : '';
      return `${cardName ?? 'A ward'} takes ${absorbed ?? '?'}${tail}`;
    }
    case 'wardShattered':
      return `${who}'s ${cardName ?? 'ward'} shatters`;
    case 'wardStolen': {
      const hp = num(data.hp);
      return `${who} steals ${cardName ?? 'a ward'}${hp != null ? ` (${hp} block)` : ''}`;
    }
    case 'wardReinforced': {
      const amount = num(data.amount);
      return `${who}'s ${cardName ?? 'ward'} gains ${amount ?? '?'} block`;
    }
    case 'hpLost': {
      const amount = num(data.amount);
      const after = num(data.hpAfter);
      return `${who} loses ${amount ?? '?'} HP${after != null ? ` (${after} left)` : ''}${data.lethal === true ? ' - lethal' : ''}`;
    }
    case 'heal': {
      const amount = num(data.amount);
      return `${who} heals ${amount ?? '?'}`;
    }
    case 'status': {
      const effect = statusName(data.effect);
      if (!effect) return `${who}'s status changes`;
      const after = num(data.after);
      const removed = num(data.removed);
      if (removed != null) return `${who} loses ${removed} ${effect}`;
      return `${who} gains ${after != null ? `${after} ` : ''}${effect}`;
    }
    case 'tick': {
      const effect = statusName(data.effect);
      if (!effect) return `${who}'s status fades`;
      return `${who}'s ${effect} ${num(data.from) ?? '?'} -> ${num(data.to) ?? '?'}`;
    }
    case 'poison': {
      const amount = num(data.amount);
      const left = num(data.roundsLeft);
      return `${who} takes ${amount ?? '?'} poison${left != null ? ` (${left} rounds left)` : ''}`;
    }
    case 'asideTicked': {
      const amount = num(data.amount);
      const left = num(data.roundsLeft);
      return `${who}'s aside ticks ${amount ?? '?'}${left != null ? ` (${left} rounds left)` : ''}`;
    }
    case 'aside': {
      const amount = num(data.amount);
      const rounds = num(data.rounds);
      return `${cardName ?? 'An aside'} beside ${who}${amount != null ? ` (${amount} for ${rounds ?? '?'} rounds)` : ''}`;
    }
    case 'asideExpired':
      return `${cardName ?? 'An aside'} expires`;
    case 'draw': {
      const count = num(data.count);
      return `${who} draws ${count ?? '?'}`;
    }
    case 'discard': {
      const count = num(data.count);
      return `${who} discards ${count ?? '?'}`;
    }
    case 'mulligan': {
      const cards = Array.isArray(data.cards) ? data.cards.length : null;
      return `${who} mulligans ${cards ?? '?'}`;
    }
    case 'end': {
      const winner = seatOf(data.winner);
      return winner != null ? `${seatName(seats, winner)} wins - ${reasonLabel(data.reason)}` : `Match ends - ${reasonLabel(data.reason)}`;
    }
    default:
      return `${who}: ${entry.kind}`;
  }
}

/* ================= board views ================= */

interface ReplayWard {
  key: string;
  cardId: CardId;
  hp: number;
  maxHp: number;
}

interface ReplayAside {
  key: string;
  cardId: CardId;
  kind: string;
  amount: number;
  rounds: number;
}

interface ReplaySeatView {
  hp: number;
  maxHp: number;
  wards: ReplayWard[];
  asides: ReplayAside[];
  strength: number;
  vuln: number;
  weak: number;
}

/** One card as it entered the table, used by the mat and the round strip. */
interface PlayedCard {
  key: string;
  seat: PlayerIndex;
  cardId: CardId;
  uid: string | null;
}

type StepPlayKind = 'place' | 'unplace' | 'mulligan' | 'resolve';

/** What one replay step did, resolved from the engine action it recorded. */
interface StepPlay {
  kind: StepPlayKind;
  seat: PlayerIndex;
  cards: PlayedCard[];
  /** The seat's hand around the play, or null when the step has no hand view. */
  hand: CardInstance[] | null;
}

interface ReplayBoard {
  seats: [ReplaySeatView, ReplaySeatView];
  /** Cards played in the current round, in order. */
  roundPlays: PlayedCard[];
  round: number;
  active: PlayerIndex | null;
  lastPlay: PlayedCard | null;
  finished: boolean;
}

/* ---- legacy: fold the analytics timeline (no engine log stored) ---- */

function emptySeat(maxHp: number): ReplaySeatView {
  return { hp: maxHp, maxHp, wards: [], asides: [], strength: 0, vuln: 0, weak: 0 };
}

function foldReplay(payload: ReplayPayload, upTo: number): ReplayBoard {
  const baseHp = MODE_INFO[payload.mode].maxHp;
  const seats: [ReplaySeatView, ReplaySeatView] = [emptySeat(baseHp), emptySeat(baseHp)];
  let round = 1;
  let roundPlays: PlayedCard[] = [];
  let active: PlayerIndex | null = payload.firstSeat;
  let lastPlay: PlayedCard | null = null;
  let finished = false;

  const applyHp = (pair: [number, number] | null) => {
    if (!pair) return;
    seats[0].hp = pair[0];
    seats[1].hp = pair[1];
    seats[0].maxHp = Math.max(seats[0].maxHp, pair[0]);
    seats[1].maxHp = Math.max(seats[1].maxHp, pair[1]);
  };

  const findWard = (seat: PlayerIndex, cardId: CardId, hp: number | null): ReplayWard | null => {
    const list = seats[seat].wards;
    if (hp != null) {
      const exact = list.find(w => w.cardId === cardId && w.hp === hp);
      if (exact) return exact;
    }
    return list.find(w => w.cardId === cardId) ?? null;
  };

  for (const entry of payload.timeline.slice(0, upTo)) {
    if (entry.round !== round) {
      round = entry.round;
      roundPlays = [];
      lastPlay = null;
    }
    const seat = seatOf(entry.seat);
    const cardId = cardIdOf(entry.cardId);
    const data = entry.data;
    switch (entry.kind) {
      case 'turn':
        applyHp(hpPair(data.hp));
        active = seat;
        break;
      case 'play':
        applyHp(hpPair(data.hp));
        active = seat;
        if (seat != null && cardId) {
          lastPlay = { key: `t-${entry.seq}`, seat, cardId, uid: null };
          roundPlays.push(lastPlay);
        }
        break;
      case 'hpLost':
      case 'heal':
      case 'poison': {
        const after = num(data.hpAfter);
        if (seat != null && after != null) seats[seat].hp = after;
        break;
      }
      case 'asideTicked': {
        if (seat == null) break;
        const after = num(data.hpAfter);
        if (after != null) seats[seat].hp = after;
        const kind = typeof data.kind === 'string' ? data.kind : null;
        const left = num(data.roundsLeft);
        if (kind == null || left == null) break;
        const aside = [...seats[seat].asides].reverse().find(a => a.kind === kind);
        if (aside) aside.rounds = left;
        break;
      }
      case 'ward':
        if (seat != null && cardId) {
          const hp = num(data.hp) ?? 0;
          seats[seat].wards.push({ key: `w-${entry.seq}`, cardId, hp, maxHp: num(data.maxHp) ?? hp });
        }
        break;
      case 'wardHit':
        if (seat != null && cardId) {
          const ward = findWard(seat, cardId, num(data.hpBefore));
          if (ward) {
            ward.hp = num(data.hpAfter) ?? ward.hp;
            if (data.destroyed === true || ward.hp <= 0) seats[seat].wards = seats[seat].wards.filter(w => w !== ward);
          }
        }
        break;
      case 'wardShattered':
        if (seat != null && cardId) {
          const ward = findWard(seat, cardId, num(data.hp));
          if (ward) seats[seat].wards = seats[seat].wards.filter(w => w !== ward);
        }
        break;
      case 'wardStolen': {
        const from = seatOf(data.from);
        if (from != null && seat != null && cardId) {
          const ward = findWard(from, cardId, num(data.hp));
          if (ward) {
            seats[from].wards = seats[from].wards.filter(w => w !== ward);
            seats[seat].wards.push({ ...ward, key: `w-${entry.seq}` });
          }
        }
        break;
      }
      case 'wardReinforced':
        if (seat != null && cardId) {
          const ward = findWard(seat, cardId, null);
          const after = num(data.hpAfter);
          if (ward && after != null) {
            ward.hp = after;
            ward.maxHp = Math.max(ward.maxHp, after);
          }
        }
        break;
      case 'status': {
        if (seat == null) break;
        const effect = statusKey(data.effect);
        if (effect == null) break;
        const after = num(data.after);
        const removed = num(data.removed);
        if (after != null) seats[seat][effect] = after;
        else if (removed != null) seats[seat][effect] = Math.max(0, seats[seat][effect] - removed);
        break;
      }
      case 'tick': {
        if (seat == null) break;
        const effect = statusKey(data.effect);
        const to = num(data.to);
        if (effect != null && to != null) seats[seat][effect] = to;
        break;
      }
      case 'aside':
        if (seat != null && cardId) {
          seats[seat].asides.push({
            key: `a-${entry.seq}`,
            cardId,
            kind: typeof data.kind === 'string' ? data.kind : 'mark',
            amount: num(data.amount) ?? 0,
            rounds: num(data.rounds) ?? 0,
          });
        }
        break;
      case 'asideExpired': {
        if (seat == null) break;
        const kind = typeof data.kind === 'string' ? data.kind : null;
        const list = seats[seat].asides;
        const index = kind ? list.map(a => a.kind).lastIndexOf(kind) : list.length - 1;
        if (index >= 0) seats[seat].asides = list.filter((_, i) => i !== index);
        break;
      }
      case 'end':
        applyHp(hpPair(data.hp));
        finished = true;
        break;
      default:
        break;
    }
  }

  return {
    seats,
    roundPlays,
    round,
    active,
    lastPlay,
    finished,
  };
}

/* ---- exact: fold the engine action log over the stored initial state ---- */

function boardFromState(state: GameState, lastPlay: PlayedCard | null, roundPlays: PlayedCard[]): ReplayBoard {
  const seatView = (seat: PlayerIndex): ReplaySeatView => {
    const player = state.players[seat];
    return {
      hp: player.hp,
      maxHp: player.maxHp,
      wards: player.wards.map(ward => ({ key: ward.uid, cardId: ward.cardId, hp: ward.hp, maxHp: ward.maxHp })),
      asides: player.asides.map(aside => ({
        key: aside.uid,
        cardId: aside.cardId,
        kind: aside.kind,
        amount: aside.amount,
        rounds: aside.roundsLeft,
      })),
      strength: player.strength,
      vuln: player.vuln,
      weak: player.weak,
    };
  };
  return {
    seats: [seatView(0), seatView(1)],
    roundPlays,
    round: state.turn,
    active: state.planning || state.status !== 'playing' ? null : state.active,
    lastPlay,
    finished: state.status === 'over',
  };
}

type PlaceAction = Extract<GameAction, { type: 'placeCard' }>;
type UnplaceAction = Extract<GameAction, { type: 'unplaceCard' }>;
type MulliganAction = Extract<GameAction, { type: 'mulliganHand' }>;
type EndTurnAction = Extract<GameAction, { type: 'endTurn' }>;

/** What the recorded engine entry did, read from the state before (and around) it. */
function stepPlayFromEntry(entry: ReplayActionEntry, before: GameState, after: GameState): StepPlay | null {
  if (entry.kind !== 'action') return null;
  // The runner keeps the same state object when nothing in the entry applied.
  if (after === before) return null;
  const list = Array.isArray(entry.payload) ? entry.payload : [entry.payload];
  const actions: GameAction[] = list.filter(isGameAction);

  const places = actions.filter((action): action is PlaceAction => action.type === 'placeCard');
  if (places.length > 0) {
    const seat = places[0]!.side;
    const cards = places.flatMap((action, index) => {
      const card = before.players[action.side].hand.find(c => c.uid === action.cardUid);
      return card ? [{ key: `${entry.seq}-place-${index}`, seat: action.side, cardId: card.cardId, uid: card.uid }] : [];
    });
    if (cards.length > 0) return { kind: 'place', seat, cards, hand: before.players[seat].hand };
  }

  const unplaces = actions.filter((action): action is UnplaceAction => action.type === 'unplaceCard');
  if (unplaces.length > 0) {
    const seat = unplaces[0]!.side;
    const cards = unplaces.flatMap((action, index) => {
      const card = before.players[action.side].queued.find(c => c.uid === action.cardUid);
      return card ? [{ key: `${entry.seq}-unplace-${index}`, seat: action.side, cardId: card.cardId, uid: card.uid }] : [];
    });
    if (cards.length > 0) return { kind: 'unplace', seat, cards, hand: after.players[seat].hand };
  }

  const mulligan = actions.find((action): action is MulliganAction => action.type === 'mulliganHand');
  if (mulligan) {
    const seat = mulligan.side;
    const cards = mulligan.cardUids.flatMap((uid, index) => {
      const card = before.players[seat].hand.find(c => c.uid === uid);
      return card ? [{ key: `${entry.seq}-mulligan-${index}`, seat, cardId: card.cardId, uid: card.uid }] : [];
    });
    return { kind: 'mulligan', seat, cards, hand: before.players[seat].hand };
  }

  const end = actions.find((action): action is EndTurnAction => action.type === 'endTurn');
  if (end) {
    const cards = before.players[end.side].queued.map((card, index) => ({
      key: `${entry.seq}-resolve-${index}`,
      seat: end.side,
      cardId: card.cardId,
      uid: card.uid,
    }));
    return { kind: 'resolve', seat: end.side, cards, hand: null };
  }

  return null;
}

/** Mat presentation for a timeline-only replay step. */
function legacyStepPlay(payload: ReplayPayload, step: number): StepPlay | null {
  const entry = payload.timeline[step - 1];
  if (!entry) return null;
  const cardId = cardIdOf(entry.cardId);
  const seat = seatOf(entry.seat);
  if (!cardId || seat == null) return null;
  if (entry.kind !== 'play' && entry.kind !== 'ward' && entry.kind !== 'aside') return null;
  return { kind: 'place', seat, cards: [{ key: `t-${entry.seq}`, seat, cardId, uid: null }], hand: null };
}

interface ExactReplay {
  actions: ReplayActionEntry[];
  boards: ReplayBoard[];
  /** What each step did (index 0 is the opening state). */
  stepPlays: Array<StepPlay | null>;
  /** Actions completed at each timeline entry (timeline index -> step). */
  timelineSteps: number[];
  /** Timeline entry shown at each step (step -> timeline index, -1 before the first). */
  stepTimeline: number[];
}

function buildExact(initial: GameState, actions: ReplayActionEntry[], timeline: AnalyticsTimelineEntry[]): ExactReplay {
  const boards: ReplayBoard[] = [boardFromState(initial, null, [])];
  const stepPlays: Array<StepPlay | null> = [null];
  let state = initial;
  let lastPlay: PlayedCard | null = null;
  let round = state.turn;
  let roundPlays: PlayedCard[] = [];

  for (const entry of actions) {
    const before = state;
    const after = applyReplayEntry(before, entry);
    const play = stepPlayFromEntry(entry, before, after);
    state = after;

    if (play) {
      if (play.kind === 'place') {
        for (const card of play.cards) roundPlays.push(card);
        lastPlay = play.cards[play.cards.length - 1] ?? lastPlay;
      } else if (play.kind === 'unplace') {
        for (const card of play.cards) {
          const index = roundPlays.findIndex(c => c.uid !== null && c.uid === card.uid);
          if (index >= 0) roundPlays.splice(index, 1);
        }
        if (play.cards.some(card => card.uid !== null && card.uid === lastPlay?.uid)) lastPlay = null;
      }
    }

    if (state.turn !== round) {
      round = state.turn;
      roundPlays = [];
      lastPlay = null;
    }
    boards.push(boardFromState(state, lastPlay, roundPlays));
    stepPlays.push(play);
  }

  const timelineSteps: number[] = [];
  let done = 0;
  for (const timelineEntry of timeline) {
    while (done < actions.length && actions[done]!.atMs <= timelineEntry.atMs) done++;
    timelineSteps.push(done);
  }
  const stepTimeline: number[] = [];
  let t = 0;
  for (let step = 0; step <= actions.length; step++) {
    while (t < timelineSteps.length && timelineSteps[t]! <= step) t++;
    stepTimeline.push(t - 1);
  }
  return { actions, boards, stepPlays, timelineSteps, stepTimeline };
}

/* ================= timeline grouping ================= */

interface ReplayGroup {
  round: number;
  items: Array<{ entry: AnalyticsTimelineEntry; index: number }>;
  seats: number[];
}

function groupTimeline(timeline: AnalyticsTimelineEntry[]): ReplayGroup[] {
  const groups: ReplayGroup[] = [];
  timeline.forEach((entry, index) => {
    const last = groups[groups.length - 1];
    if (!last || last.round !== entry.round) {
      groups.push({ round: entry.round, items: [{ entry, index }], seats: [entry.seat] });
      return;
    }
    last.items.push({ entry, index });
    if (!last.seats.includes(entry.seat)) last.seats.push(entry.seat);
  });
  return groups;
}

function roundMarksFor(timeline: AnalyticsTimelineEntry[]): Array<{ round: number; pct: number; seat: number }> {
  if (timeline.length === 0) return [];
  const marks: Array<{ round: number; pct: number; seat: number }> = [];
  timeline.forEach((entry, index) => {
    if (marks.length === 0 || marks[marks.length - 1]!.round !== entry.round) {
      marks.push({ round: entry.round, pct: (index / timeline.length) * 100, seat: entry.seat === 1 ? 1 : 0 });
    }
  });
  return marks;
}

/* ================= display-only effect deltas ================= */

type EffectTone = 'dmg' | 'heal' | 'block' | 'buff' | 'aside';
type EffectKind = 'float' | 'hit' | 'shatter' | 'aside-tick' | 'aside-expire';

interface ReplayEffect {
  key: string;
  seat: PlayerIndex;
  kind: EffectKind;
  tone: EffectTone;
  text: string;
  cardId: CardId | null;
  /** Ward uid or aside uid the effect belongs to, when it has one. */
  refKey: string | null;
  hp: number;
  maxHp: number;
}

function diffBoards(prev: ReplayBoard, next: ReplayBoard, step: number): ReplayEffect[] {
  const out: ReplayEffect[] = [];
  const seats: PlayerIndex[] = [0, 1];
  for (const seat of seats) {
    const a = prev.seats[seat];
    const b = next.seats[seat];
    const hpDelta = b.hp - a.hp;
    if (hpDelta < 0) {
      out.push({ key: `hp-${step}-${seat}`, seat, kind: 'float', tone: 'dmg', text: `-${-hpDelta}`, cardId: null, refKey: null, hp: 0, maxHp: 0 });
      out.push({ key: `hit-${step}-${seat}`, seat, kind: 'hit', tone: 'dmg', text: '', cardId: null, refKey: null, hp: 0, maxHp: 0 });
    } else if (hpDelta > 0) {
      out.push({ key: `hp-${step}-${seat}`, seat, kind: 'float', tone: 'heal', text: `+${hpDelta}`, cardId: null, refKey: null, hp: 0, maxHp: 0 });
    }

    const wardBefore = a.wards.reduce((sum, ward) => sum + ward.hp, 0);
    const wardAfter = b.wards.reduce((sum, ward) => sum + ward.hp, 0);
    if (wardAfter < wardBefore) {
      out.push({ key: `ward-${step}-${seat}`, seat, kind: 'float', tone: 'block', text: `-${wardBefore - wardAfter}`, cardId: null, refKey: null, hp: 0, maxHp: 0 });
    } else if (wardAfter > wardBefore) {
      out.push({ key: `ward-${step}-${seat}`, seat, kind: 'float', tone: 'buff', text: `+${wardAfter - wardBefore} block`, cardId: null, refKey: null, hp: 0, maxHp: 0 });
    }
    for (const ward of a.wards) {
      if (!b.wards.some(current => current.key === ward.key)) {
        out.push({ key: `shatter-${step}-${seat}-${ward.key}`, seat, kind: 'shatter', tone: 'block', text: '', cardId: ward.cardId, refKey: ward.key, hp: ward.hp, maxHp: ward.maxHp });
      }
    }

    for (const aside of a.asides) {
      const now = b.asides.find(current => current.key === aside.key);
      if (!now) {
        out.push({ key: `aside-out-${step}-${seat}-${aside.key}`, seat, kind: 'aside-expire', tone: 'aside', text: '', cardId: aside.cardId, refKey: aside.key, hp: 0, maxHp: 0 });
      } else if (now.rounds < aside.rounds) {
        out.push({ key: `aside-tick-${step}-${seat}-${aside.key}-${now.rounds}`, seat, kind: 'aside-tick', tone: 'aside', text: '', cardId: aside.cardId, refKey: aside.key, hp: 0, maxHp: 0 });
      }
    }
  }
  return out;
}

/* ================= card inspector ================= */

interface Fact {
  label: string;
  value: string;
}

const FACT_LABELS: Record<string, string> = {
  damage: 'Damage dealt',
  absorbed: 'Blocked',
  selfDamage: 'Self damage',
  ward: 'Ward raised',
  healed: 'Healed',
  drawn: 'Cards drawn',
  vuln: 'Vulnerable applied',
  weak: 'Weak applied',
  strength: 'Strength gained',
  shattered: 'Wards shattered',
  stolen: 'Wards stolen',
  reinforced: 'Wards reinforced',
  amount: 'Amount',
  hpAfter: 'HP after',
  rounds: 'Rounds',
  roundsLeft: 'Rounds left',
  count: 'Cards',
  maxHp: 'Max block',
  energyLeft: 'Energy left',
  destroyed: 'Destroyed',
  lethal: 'Lethal',
};

function entryFacts(entry: AnalyticsTimelineEntry, seats: [ReplaySeat, ReplaySeat]): Fact[] {
  const facts: Fact[] = [];
  const effect = statusName(entry.data.effect);
  if (effect) facts.push({ label: 'Status', value: effect });
  for (const [key, value] of Object.entries(entry.data)) {
    if (key === 'effect') continue;
    if (key === 'source' || key === 'from') {
      const seat = seatOf(value);
      if (seat != null) facts.push({ label: key === 'from' ? 'From' : 'Source', value: seatName(seats, seat) });
      continue;
    }
    if (key === 'winner') {
      const seat = seatOf(value);
      facts.push({ label: 'Winner', value: seat != null ? seatName(seats, seat) : 'draw' });
      continue;
    }
    if (key === 'reason' && typeof value === 'string') {
      facts.push({ label: 'Reason', value: reasonLabel(value) });
      continue;
    }
    if (key === 'hp') {
      if (Array.isArray(value)) facts.push({ label: 'HP', value: value.join(' / ') });
      else if (typeof value === 'number') facts.push({ label: 'Ward HP', value: String(value) });
      continue;
    }
    const label = FACT_LABELS[key];
    if (!label) continue;
    if (typeof value === 'number' && Number.isFinite(value)) {
      if (value === 0 && key !== 'hpAfter') continue;
      facts.push({ label, value: String(value) });
    } else if (typeof value === 'boolean' && value) {
      facts.push({ label, value: 'yes' });
    }
  }
  return facts;
}

function CardInspector({
  entry,
  seats,
  startedAt,
  onClose,
}: {
  entry: AnalyticsTimelineEntry;
  seats: [ReplaySeat, ReplaySeat];
  startedAt: number;
  onClose: () => void;
}) {
  const cardId = cardIdOf(entry.cardId);
  if (!cardId) return null;
  const def = CARDS[cardId];
  const seat = seatOf(entry.seat);
  const facts = entryFacts(entry, seats);
  return (
    <section className="replay-inspect" aria-label="Card detail">
      <header className="replay-inspect__head">
        <span>Card detail</span>
        <button className="replay-inspect__close" type="button" onClick={onClose} aria-label="Close card detail">
          ×
        </button>
      </header>
      <div className="replay-inspect__body">
        <div className="replay-inspect__card">
          <CardView cardId={cardId} label={def.name} />
        </div>
        <div className="replay-inspect__info">
          <h3 className="replay-inspect__name">{def.name}</h3>
          <p className="replay-inspect__meta">
            {def.type} · {def.cost} energy
          </p>
          <p className="replay-inspect__text" dangerouslySetInnerHTML={{ __html: cardDescHtmlFor(cardId) }} />
          <p className="replay-inspect__who">
            {seat != null ? seatName(seats, seat) : 'Unknown seat'} · round {entry.round} · {formatDuration(entry.atMs - startedAt)}
          </p>
          {facts.length > 0 && (
            <dl className="replay-inspect__facts">
              {facts.map((fact, index) => (
                <div className="replay-inspect__fact" key={`${fact.label}-${index}`}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}

/* ================= board components ================= */

interface StatusChip {
  kind: string;
  cls: string;
  value: number;
  label: string;
  title: string;
}

function SeatStrip({
  seat,
  view,
  info,
  active,
  effects,
  animate,
}: {
  seat: PlayerIndex;
  view: ReplaySeatView;
  info: ReplaySeat;
  active: boolean;
  effects: ReplayEffect[];
  animate: boolean;
}) {
  const wardTotal = view.wards.reduce((sum, ward) => sum + ward.hp, 0);
  const barMax = Math.max(1, view.maxHp, view.hp + wardTotal);
  const hpPct = Math.max(0, (view.hp / barMax) * 100);
  const wardPct = (wardTotal / barMax) * 100;
  const mine = effects.filter(effect => effect.seat === seat);
  const floats = mine.filter(effect => effect.kind === 'float');
  const hits = mine.filter(effect => effect.kind === 'hit');
  const shatters = mine.filter(effect => effect.kind === 'shatter');
  const expired = mine.filter(effect => effect.kind === 'aside-expire');
  const ticking = new Set(mine.filter(effect => effect.kind === 'aside-tick').map(effect => effect.refKey));
  const chips: StatusChip[] = [];
  if (view.strength > 0) chips.push({ kind: 'str', cls: 'str', value: view.strength, label: `+${view.strength} Str`, title: 'Strength' });
  if (view.vuln > 0) chips.push({ kind: 'vuln', cls: 'vuln', value: view.vuln, label: `${view.vuln} Vulnerable`, title: 'Vulnerable' });
  if (view.weak > 0) chips.push({ kind: 'weak', cls: 'weak', value: view.weak, label: `${view.weak} Weak`, title: 'Weak' });
  return (
    <section className={`replay-seat replay-seat--${seat}${active ? ' is-active' : ''}`}>
      {animate && hits.map(effect => <span key={effect.key} className="replay-seat__hit" aria-hidden="true" />)}
      {animate && floats.length > 0 && (
        <span className="replay-seat__floats" aria-hidden="true">
          {floats.map(effect => (
            <span key={effect.key} className={`replay-float replay-float--${effect.tone}`}>
              {effect.text}
            </span>
          ))}
        </span>
      )}
      <div className="replay-seat__head">
        <span className="replay-seat__dot" aria-hidden="true" />
        <span className="replay-seat__name">{info.name}</span>
        {info.classId && <span className="replay-seat__class">{CLASSES[info.classId].name}</span>}
        {info.isBot && <span className="replay-seat__bot">BOT</span>}
        {active && <span className="replay-seat__turn">to act</span>}
      </div>
      <div className="hp-track replay-hp">
        <div className="hp-fill" style={{ width: `${hpPct}%` }} />
        <div className={`hp-shield-fill${wardTotal > 0 ? '' : ' is-empty'}`} style={{ left: `${hpPct}%`, width: `${wardPct}%` }} />
        <span className="hp-text">
          {view.hp} / {view.maxHp}
          {wardTotal > 0 ? ` +${wardTotal}` : ''}
        </span>
      </div>
      {chips.length > 0 && (
        <div className="replay-seat__chips">
          {chips.map(chip => (
            <span key={`${chip.kind}-${chip.value}`} className={`status-chip status-chip--${chip.cls} replay-chip`} title={chip.title}>
              {chip.label}
            </span>
          ))}
        </div>
      )}
      <div className="replay-cards" style={{ '--card-w': '52px' } as CSSProperties}>
        {view.wards.map(ward => (
          <div className={`replay-ward${ward.hp < ward.maxHp ? ' is-damaged' : ''}`} key={`${ward.key}-${ward.hp}`}>
            <CardView
              cardId={ward.cardId}
              className="ward-card"
              wardUid={ward.key}
              pillValue={ward.hp}
              cracks={ward.hp >= ward.maxHp ? 0 : 0.45 + 0.55 * (1 - ward.hp / ward.maxHp)}
              label={`${CARDS[ward.cardId].name} ward, ${ward.hp} block`}
            />
          </div>
        ))}
        {animate &&
          shatters.map(effect =>
            effect.cardId ? (
              <div className="replay-ward replay-shatter" key={effect.key} aria-hidden="true">
                <CardView cardId={effect.cardId} className="ward-card" pillValue={effect.hp} cracks={1} />
              </div>
            ) : null,
          )}
        {view.asides.map(aside => (
          <div className={`replay-aside${ticking.has(aside.key) ? ' is-ticking' : ''}`} key={`${aside.key}-${aside.rounds}`}>
            <CardView cardId={aside.cardId} className="aside-card" pillValue={aside.amount} label={`${CARDS[aside.cardId].name} aside, ${aside.rounds} rounds left`} />
          </div>
        ))}
        {animate &&
          expired.map(effect =>
            effect.cardId ? (
              <div className="replay-aside replay-aside--expired" key={effect.key} aria-hidden="true">
                <CardView cardId={effect.cardId} className="aside-card" />
              </div>
            ) : null,
          )}
      </div>
    </section>
  );
}

const STEP_VERBS: Record<StepPlayKind, string> = {
  place: 'plays',
  unplace: 'takes back',
  mulligan: 'mulligans',
  resolve: 'resolves',
};

function PlayStage({
  seats,
  lastPlay,
  stepPlay,
  step,
  round,
  roundPlays,
  timelineOnly,
}: {
  seats: [ReplaySeat, ReplaySeat];
  lastPlay: PlayedCard | null;
  stepPlay: StepPlay | null;
  step: number;
  round: number;
  roundPlays: PlayedCard[];
  timelineOnly: boolean;
}) {
  const cards = stepPlay && stepPlay.cards.length > 0 ? stepPlay.cards : lastPlay ? [lastPlay] : [];
  const primary = cards[0] ?? null;
  const echoes = cards.slice(1, 4);
  const hand = stepPlay?.hand ?? null;
  const touched = new Set(
    stepPlay ? stepPlay.cards.map(card => card.uid).filter((uid): uid is string => uid !== null) : [],
  );
  const returning = stepPlay?.kind === 'unplace';
  const verb = stepPlay ? STEP_VERBS[stepPlay.kind] : 'played';
  const matKey = primary ? (stepPlay ? `${step}-${primary.key}` : primary.key) : '';
  return (
    <div className="replay-center__play">
      {primary ? (
        <>
          <span className="replay-center__play-label">
            <span className={`replay-seat-dot replay-seat-dot--${primary.seat}`} aria-hidden="true" />
            {seatName(seats, primary.seat)} {verb}
            {stepPlay?.kind === 'resolve' && cards.length > 1 ? ` ${cards.length} cards` : ''}
          </span>
          <div className={`replay-mat replay-mat--${stepPlay?.kind ?? 'last'}`}>
            {echoes.map((card, index) => (
              <div className="replay-mat__echo" key={card.key} style={{ '--i': index } as CSSProperties}>
                <CardView cardId={card.cardId} label={CARDS[card.cardId].name} />
              </div>
            ))}
            <div className="replay-mat__card" key={matKey}>
              <CardView cardId={primary.cardId} label={CARDS[primary.cardId].name} />
            </div>
          </div>
        </>
      ) : (
        <span className="replay-center__hint">
          {timelineOnly ? 'Timeline-only replay: the exact board was not recorded for this match.' : 'Step through the match to see plays.'}
        </span>
      )}
      {hand && hand.length > 0 && (
        <div className="replay-hand">
          <span className="replay-hand__label">from hand</span>
          <div className="replay-hand__cards">
            {hand.slice(0, MAX_HAND_SHOWN).map(card => (
              <div
                className={`replay-hand__card${touched.has(card.uid) ? (returning ? ' is-returning' : ' is-leaving') : ''}`}
                key={card.uid}
              >
                <CardView cardId={card.cardId} label={CARDS[card.cardId].name} />
              </div>
            ))}
            {hand.length > MAX_HAND_SHOWN && <span className="replay-hand__more">+{hand.length - MAX_HAND_SHOWN}</span>}
          </div>
        </div>
      )}
      <div className="replay-round-plays">
        <span className="replay-round-plays__label">Round {round}</span>
        <div className="replay-round-plays__list">
          {roundPlays.length === 0 ? (
            <span className="replay-round-plays__empty">{timelineOnly ? 'No cards recorded' : 'No cards yet'}</span>
          ) : (
            roundPlays.map((card, index) => (
              <span
                className={`replay-round-play replay-round-play--${card.seat}`}
                key={`${card.key}-${index}`}
                title={`${CARDS[card.cardId].name} - ${seatName(seats, card.seat)}`}
              >
                <span className="replay-round-play__n">{index + 1}</span>
                {CARDS[card.cardId].name}
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

/* ================= transport ================= */

const transportIcons = {
  start: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6 5h2v14H6zM20 5 9 12l11 7z" />
    </svg>
  ),
  back: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 5 8 12l7 7" />
    </svg>
  ),
  play: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7 4.5 20 12 7 19.5z" />
    </svg>
  ),
  pause: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="6" y="4" width="4.2" height="16" rx="1.2" />
      <rect x="13.8" y="4" width="4.2" height="16" rx="1.2" />
    </svg>
  ),
  forward: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 5l7 7-7 7" />
    </svg>
  ),
  end: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18 5h-2v14h2zM4 5l11 7L4 19z" />
    </svg>
  ),
};

const inspectIcon = (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="4" y="3" width="13" height="18" rx="2" />
    <path d="M20 7v12a2 2 0 0 1-2 2" />
  </svg>
);

function replayUrl(matchId: string): string {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('replay', matchId);
    return url.toString();
  } catch {
    return matchId;
  }
}

/* ================= viewer ================= */

export function Replay({ matchId, onExit }: ReplayProps) {
  const [payload, setPayload] = useState<ReplayPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<ReplaySpeed>(1);
  const [copied, setCopied] = useState(false);
  const [motion, setMotion] = useState<'animate' | 'instant'>('instant');
  const [detailIndex, setDetailIndex] = useState<number | null>(null);
  const currentRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    setPayload(null);
    setError(null);
    setStep(0);
    setPlaying(false);
    setCopied(false);
    setDetailIndex(null);
    setMotion('instant');
    fetch(`/api/replays/${encodeURIComponent(matchId)}`)
      .then(async res => {
        if (!res.ok) throw new Error(res.status === 404 ? 'This replay no longer exists.' : 'Could not load this replay.');
        return (await res.json()) as ReplayPayload;
      })
      .then(data => {
        if (!isGameMode(data.mode)) throw new Error('This replay is not readable.');
        if (!cancelled) setPayload(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load this replay.');
      });
    return () => {
      cancelled = true;
    };
  }, [matchId]);

  // Exact replay when the server stored an initial state and action log; otherwise
  // this is a legacy timeline-only replay. The engine fold runs once per payload.
  const exact = useMemo<ExactReplay | null>(() => {
    if (!payload?.initialState || !payload.actions || !isGameState(payload.initialState)) return null;
    return buildExact(payload.initialState, payload.actions, payload.timeline);
  }, [payload]);

  const total = exact ? exact.actions.length : payload?.timeline.length ?? 0;
  const clamped = Math.min(step, total);
  const legacyBoard = useMemo(() => (payload && !exact ? foldReplay(payload, clamped) : null), [payload, exact, clamped]);
  const legacyPrev = useMemo(
    () => (payload && !exact && clamped > 0 ? foldReplay(payload, clamped - 1) : null),
    [payload, exact, clamped],
  );
  const board = exact ? exact.boards[clamped] ?? null : legacyBoard;
  const prevBoard = exact ? (clamped > 0 ? exact.boards[clamped - 1] ?? null : null) : legacyPrev;
  const stepPlay = exact ? exact.stepPlays[clamped] ?? null : payload ? legacyStepPlay(payload, clamped) : null;
  const currentEvent = exact ? exact.stepTimeline[clamped] ?? -1 : clamped - 1;
  const groups = useMemo(() => (payload ? groupTimeline(payload.timeline) : []), [payload]);
  const roundMarks = useMemo(() => (payload ? roundMarksFor(payload.timeline) : []), [payload]);
  const detailEntry = detailIndex != null && payload ? payload.timeline[detailIndex] ?? null : null;
  const animate = motion === 'animate' && !prefersReducedMotion();
  const effects = useMemo(
    () => (animate && prevBoard && board ? diffBoards(prevBoard, board, clamped) : []),
    [animate, prevBoard, board, clamped],
  );

  const stepRef = useRef(step);
  const playingRef = useRef(playing);
  const totalRef = useRef(total);
  stepRef.current = step;
  playingRef.current = playing;
  totalRef.current = total;

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(id);
  }, [copied]);

  useEffect(() => {
    if (!playing || !payload) return;
    if (step >= total) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => setStep(value => Math.min(total, value + 1)), BASE_STEP_MS / speed);
    return () => window.clearTimeout(id);
  }, [playing, step, speed, payload, total]);

  useEffect(() => {
    if (!playing) return;
    currentRef.current?.scrollIntoView({ block: 'nearest' });
  }, [playing, step]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const tag = event.target instanceof HTMLElement ? event.target.tagName : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault();
          setPlaying(false);
          setMotion('instant');
          setStep(value => Math.max(0, value - 1));
          break;
        case 'ArrowRight':
          event.preventDefault();
          setPlaying(false);
          setMotion('animate');
          setStep(value => Math.min(totalRef.current, value + 1));
          break;
        case ' ':
          event.preventDefault();
          setMotion('animate');
          if (!playingRef.current && stepRef.current >= totalRef.current) setStep(0);
          setPlaying(value => !value);
          break;
        case 'Home':
          setMotion('instant');
          setStep(0);
          break;
        case 'End':
          setMotion('instant');
          setStep(totalRef.current);
          break;
        case 'Escape':
          setDetailIndex(null);
          break;
        default:
          break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(replayUrl(matchId));
      setCopied(true);
    } catch {
      window.prompt('Copy this replay link:', replayUrl(matchId));
    }
  };

  const jumpTo = (next: number) => {
    setPlaying(false);
    setMotion('instant');
    setStep(Math.max(0, Math.min(total, next)));
  };

  const stepTo = (next: number) => {
    setPlaying(false);
    setMotion('animate');
    setStep(Math.max(0, Math.min(total, next)));
  };

  const togglePlay = () => {
    if (!payload) return;
    setMotion('animate');
    if (!playing && step >= total) setStep(0);
    setPlaying(value => !value);
  };

  const seekTimeline = (index: number) => {
    jumpTo(exact ? exact.timelineSteps[index] ?? 0 : index + 1);
  };

  const selectEvent = (index: number) => {
    seekTimeline(index);
    const entry = payload?.timeline[index];
    if (entry && cardIdOf(entry.cardId)) setDetailIndex(index);
  };

  return (
    <div className="replay-page">
      <header className="replay-header">
        <button className="replay-back" type="button" onClick={onExit} aria-label="Back">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5 8 12l7 7" />
          </svg>
          Back
        </button>
        <div className="replay-title">
          <h1>Replay</h1>
          <p>
            {payload
              ? `${MODE_INFO[payload.mode].name} · ${new Date(payload.startedAt).toLocaleString()} · ${formatDuration(payload.endedAt - payload.startedAt)} · v${payload.version}${exact ? '' : ' · timeline only'}`
              : `Match ${matchId}`}
          </p>
        </div>
        <button className="replay-share" type="button" onClick={() => void copyLink()}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.7 1.7" />
            <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.7-1.7" />
          </svg>
          {copied ? 'Link copied' : 'Share replay'}
        </button>
      </header>

      {!payload || !board ? (
        <div className="replay-state" role="status">
          {error ?? 'Loading replay…'}
        </div>
      ) : (
        <>
          <div className={`replay-layout${animate ? '' : ' is-instant'}`}>
            <section className="replay-board" aria-label="Replay board">
              <SeatStrip seat={0} view={board.seats[0]} info={payload.seats[0]} active={!board.finished && board.active === 0} effects={effects} animate={animate} />

              <div className="replay-center">
                <div className="replay-center__meta">
                  <span className="replay-center__round" key={`round-${board.round}`}>
                    Round {board.round}
                  </span>
                  <span className="replay-center__first">First seat: {payload.seats[payload.firstSeat].name}</span>
                </div>
                <PlayStage
                  seats={payload.seats}
                  lastPlay={board.lastPlay}
                  stepPlay={stepPlay}
                  step={clamped}
                  round={board.round}
                  roundPlays={board.roundPlays}
                  timelineOnly={!exact}
                />
                {board.finished && (
                  <div className={`replay-result${payload.result.winner == null ? '' : ` replay-result--seat${payload.result.winner}`}`}>
                    <span className="replay-result__title">
                      {payload.result.winner == null ? 'Draw' : `${payload.seats[payload.result.winner].name} wins`}
                    </span>
                    <span className="replay-result__reason">{reasonLabel(payload.result.reason)}</span>
                  </div>
                )}
              </div>

              <SeatStrip seat={1} view={board.seats[1]} info={payload.seats[1]} active={!board.finished && board.active === 1} effects={effects} animate={animate} />
            </section>

            <aside className="replay-log" aria-label="Event timeline">
              <div className="replay-log__head">
                <span>Timeline</span>
                <span className="replay-log__count">{payload.timeline.length} events</span>
              </div>
              <div className="replay-log__items">
                {groups.map(group => (
                  <div className="replay-round-group" key={group.round}>
                    <div className="replay-round-label">
                      Round {group.round}
                      <span className="replay-round-seats" aria-hidden="true">
                        {group.seats.map(seat => (
                          <span key={seat} className={`replay-seat-dot replay-seat-dot--${seat === 1 ? 1 : 0}`} title={seatName(payload.seats, seat)} />
                        ))}
                      </span>
                    </div>
                    {group.items.map(({ entry, index }) => {
                      const hasCard = cardIdOf(entry.cardId) != null;
                      return (
                        <button
                          key={entry.seq}
                          type="button"
                          className={`replay-event replay-event--seat${entry.seat === 1 ? 1 : 0}${index === currentEvent ? ' is-current' : ''}${index > currentEvent ? ' is-future' : ''}${hasCard ? ' has-card' : ''}${index === detailIndex ? ' is-inspected' : ''}`}
                          onClick={() => selectEvent(index)}
                          ref={index === currentEvent ? currentRef : undefined}
                        >
                          <span className="replay-event__dot" aria-hidden="true" />
                          <span className="replay-event__text">{describeEntry(entry, payload.seats)}</span>
                          {hasCard && <span className="replay-event__peek">{inspectIcon}</span>}
                          <span className="replay-event__time">{formatDuration(entry.atMs - payload.startedAt)}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
              {detailEntry && (
                <CardInspector entry={detailEntry} seats={payload.seats} startedAt={payload.startedAt} onClose={() => setDetailIndex(null)} />
              )}
            </aside>
          </div>

          <footer className="replay-controls">
            <div className="replay-transport">
              <button className="replay-btn" type="button" title="Jump to start" aria-label="Jump to start" disabled={clamped === 0} onClick={() => jumpTo(0)}>
                {transportIcons.start}
              </button>
              <button className="replay-btn" type="button" title="Previous event" aria-label="Previous event" disabled={clamped === 0} onClick={() => jumpTo(clamped - 1)}>
                {transportIcons.back}
              </button>
              <button className="replay-btn replay-btn--play" type="button" title={playing ? 'Pause' : 'Play'} aria-label={playing ? 'Pause' : 'Play'} onClick={togglePlay}>
                {playing ? transportIcons.pause : transportIcons.play}
              </button>
              <button className="replay-btn" type="button" title="Next event" aria-label="Next event" disabled={clamped >= total} onClick={() => stepTo(clamped + 1)}>
                {transportIcons.forward}
              </button>
              <button className="replay-btn" type="button" title="Jump to end" aria-label="Jump to end" disabled={clamped >= total} onClick={() => jumpTo(total)}>
                {transportIcons.end}
              </button>
            </div>

            <div className="replay-rail">
              <div className="replay-rail__marks" aria-hidden="true">
                {roundMarks.map(mark => (
                  <span key={mark.round} className={`replay-rail__mark replay-rail__mark--seat${mark.seat}`} style={{ left: `${mark.pct}%` }} title={`Round ${mark.round}`} />
                ))}
              </div>
              <input
                className="replay-rail__input"
                type="range"
                min={0}
                max={total}
                step={1}
                value={clamped}
                aria-label="Replay position"
                onChange={event => jumpTo(Number(event.target.value))}
              />
            </div>

            <span className="replay-step-count" aria-live="off">
              {clamped} / {total}
            </span>

            <div className="replay-speeds" role="group" aria-label="Playback speed">
              {SPEEDS.map(value => (
                <button key={value} className={`replay-speed${speed === value ? ' is-active' : ''}`} type="button" aria-pressed={speed === value} onClick={() => setSpeed(value)}>
                  {value}x
                </button>
              ))}
            </div>
          </footer>
        </>
      )}
    </div>
  );
}
