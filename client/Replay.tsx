import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { CARDS } from '../shared/cards';
import { CLASSES } from '../shared/classes';
import { MODE_INFO, isGameMode } from '../shared/modes';
import type { AnalyticsTimelineEntry } from '../shared/analytics';
import type { ReplayActionEntry, ReplayPayload, ReplaySeat } from '../shared/competitive';
import { applyReplayEntry, isGameAction, isGameState } from '../shared/replayRunner';
import type { CardId, GameState, PlayerIndex } from '../shared/types';
import { CardView } from './cards';
import { formatDuration } from './time';
import './replay.css';

export interface ReplayProps {
  matchId: string;
  onExit: () => void;
}

const SPEEDS = [0.5, 1, 2, 4] as const;
type ReplaySpeed = (typeof SPEEDS)[number];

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

interface ReplayBoard {
  seats: [ReplaySeatView, ReplaySeatView];
  round: number;
  active: PlayerIndex | null;
  lastPlay: { seat: PlayerIndex; cardId: CardId } | null;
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
  let active: PlayerIndex | null = payload.firstSeat;
  let lastPlay: ReplayBoard['lastPlay'] = null;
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
    round = entry.round;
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
        if (seat != null && cardId) lastPlay = { seat, cardId };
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

  return { seats, round, active, lastPlay, finished };
}

/* ---- exact: fold the engine action log over the stored initial state ---- */

function boardFromState(state: GameState, lastPlay: ReplayBoard['lastPlay']): ReplayBoard {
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
    round: state.turn,
    active: state.planning || state.status !== 'playing' ? null : state.active,
    lastPlay,
    finished: state.status === 'over',
  };
}

/** The card the entry last queued, resolved from the hand it was played from. */
function lastPlacedCard(entry: ReplayActionEntry, before: GameState): ReplayBoard['lastPlay'] {
  if (entry.kind !== 'action') return null;
  const list = Array.isArray(entry.payload) ? entry.payload : [entry.payload];
  for (let i = list.length - 1; i >= 0; i--) {
    const raw = list[i];
    if (!isGameAction(raw) || raw.type !== 'placeCard') continue;
    const card = before.players[raw.side].hand.find(c => c.uid === raw.cardUid);
    if (card) return { seat: raw.side, cardId: card.cardId };
  }
  return null;
}

interface ExactReplay {
  actions: ReplayActionEntry[];
  boards: ReplayBoard[];
  /** Actions completed at each timeline entry (timeline index -> step). */
  timelineSteps: number[];
  /** Timeline entry shown at each step (step -> timeline index, -1 before the first). */
  stepTimeline: number[];
}

function buildExact(initial: GameState, actions: ReplayActionEntry[], timeline: AnalyticsTimelineEntry[]): ExactReplay {
  const boards: ReplayBoard[] = [boardFromState(initial, null)];
  let state = initial;
  let lastPlay: ReplayBoard['lastPlay'] = null;
  for (const entry of actions) {
    const placed = lastPlacedCard(entry, state);
    state = applyReplayEntry(state, entry);
    if (placed) lastPlay = placed;
    boards.push(boardFromState(state, lastPlay));
  }

  const timelineSteps: number[] = [];
  let done = 0;
  for (const timelineEntry of timeline) {
    while (done < actions.length && actions[done].atMs <= timelineEntry.atMs) done++;
    timelineSteps.push(done);
  }
  const stepTimeline: number[] = [];
  let t = 0;
  for (let step = 0; step <= actions.length; step++) {
    while (t < timelineSteps.length && timelineSteps[t] <= step) t++;
    stepTimeline.push(t - 1);
  }
  return { actions, boards, timelineSteps, stepTimeline };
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
    if (marks.length === 0 || marks[marks.length - 1].round !== entry.round) {
      marks.push({ round: entry.round, pct: (index / timeline.length) * 100, seat: entry.seat === 1 ? 1 : 0 });
    }
  });
  return marks;
}

/* ================= components ================= */

function SeatStrip({
  seat,
  view,
  info,
  active,
}: {
  seat: PlayerIndex;
  view: ReplaySeatView;
  info: ReplaySeat;
  active: boolean;
}) {
  const wardTotal = view.wards.reduce((sum, ward) => sum + ward.hp, 0);
  const barMax = Math.max(1, view.maxHp, view.hp + wardTotal);
  const hpPct = Math.max(0, (view.hp / barMax) * 100);
  const wardPct = (wardTotal / barMax) * 100;
  return (
    <section className={`replay-seat replay-seat--${seat}${active ? ' is-active' : ''}`}>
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
      {(view.strength > 0 || view.vuln > 0 || view.weak > 0) && (
        <div className="replay-seat__chips">
          {view.strength > 0 && (
            <span className="status-chip status-chip--str" title="Strength">
              +{view.strength} Str
            </span>
          )}
          {view.vuln > 0 && (
            <span className="status-chip status-chip--vuln" title="Vulnerable">
              {view.vuln} Vulnerable
            </span>
          )}
          {view.weak > 0 && (
            <span className="status-chip status-chip--weak" title="Weak">
              {view.weak} Weak
            </span>
          )}
        </div>
      )}
      <div className="replay-cards" style={{ '--card-w': '52px' } as CSSProperties}>
        {view.wards.map(ward => (
          <CardView
            key={ward.key}
            cardId={ward.cardId}
            className="ward-card"
            wardUid={ward.key}
            pillValue={ward.hp}
            cracks={ward.hp >= ward.maxHp ? 0 : 0.45 + 0.55 * (1 - ward.hp / ward.maxHp)}
            label={`${CARDS[ward.cardId].name} ward, ${ward.hp} block`}
          />
        ))}
        {view.asides.map(aside => (
          <CardView
            key={aside.key}
            cardId={aside.cardId}
            className="aside-card"
            pillValue={aside.amount}
            label={`${CARDS[aside.cardId].name} aside, ${aside.rounds} rounds left`}
          />
        ))}
      </div>
    </section>
  );
}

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

function replayUrl(matchId: string): string {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('replay', matchId);
    return url.toString();
  } catch {
    return matchId;
  }
}

export function Replay({ matchId, onExit }: ReplayProps) {
  const [payload, setPayload] = useState<ReplayPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<ReplaySpeed>(1);
  const [copied, setCopied] = useState(false);
  const currentRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    setPayload(null);
    setError(null);
    setStep(0);
    setPlaying(false);
    setCopied(false);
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
  const board = exact
    ? exact.boards[clamped] ?? null
    : payload
      ? foldReplay(payload, clamped)
      : null;
  const currentEvent = exact
    ? exact.stepTimeline[clamped] ?? -1
    : clamped - 1;
  const groups = useMemo(() => (payload ? groupTimeline(payload.timeline) : []), [payload]);
  const roundMarks = useMemo(() => (payload ? roundMarksFor(payload.timeline) : []), [payload]);
  const stepRef = useRef(step);
  const playingRef = useRef(playing);
  const totalRef = useRef(total);
  stepRef.current = step;
  playingRef.current = playing;
  totalRef.current = total;

  const atMsFor = (index: number): number | null =>
    exact ? exact.actions[index]?.atMs ?? null : payload?.timeline[index]?.atMs ?? null;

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
    const previous = step > 0 ? atMsFor(step - 1) : null;
    const next = atMsFor(step);
    const gap = previous != null && next != null ? Math.max(0, next - previous) : 400;
    const delay = Math.min(2400, Math.max(120, gap / speed));
    const id = window.setTimeout(() => setStep(value => Math.min(total, value + 1)), delay);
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
          setStep(value => Math.max(0, value - 1));
          break;
        case 'ArrowRight':
          event.preventDefault();
          setPlaying(false);
          setStep(value => Math.min(totalRef.current, value + 1));
          break;
        case ' ':
          event.preventDefault();
          if (!playingRef.current && stepRef.current >= totalRef.current) setStep(0);
          setPlaying(value => !value);
          break;
        case 'Home':
          setStep(0);
          break;
        case 'End':
          setStep(totalRef.current);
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

  const togglePlay = () => {
    if (!payload) return;
    if (!playing && step >= total) setStep(0);
    setPlaying(value => !value);
  };

  const seekTimeline = (index: number) => {
    setPlaying(false);
    setStep(exact ? exact.timelineSteps[index] ?? 0 : index + 1);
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
          <div className="replay-layout">
            <section className="replay-board" aria-label="Replay board">
              <SeatStrip seat={0} view={board.seats[0]} info={payload.seats[0]} active={!board.finished && board.active === 0} />

              <div className="replay-center">
                <div className="replay-center__meta">
                  <span className="replay-center__round">Round {board.round}</span>
                  <span className="replay-center__first">First seat: {payload.seats[payload.firstSeat].name}</span>
                </div>
                {board.lastPlay ? (
                  <div className="replay-center__play">
                    <span className="replay-center__play-label">{payload.seats[board.lastPlay.seat].name} played</span>
                    <div style={{ '--card-w': '88px' } as CSSProperties}>
                      <CardView cardId={board.lastPlay.cardId} label={CARDS[board.lastPlay.cardId].name} />
                    </div>
                  </div>
                ) : (
                  <span className="replay-center__hint">
                    {exact ? 'Step through the match to see plays.' : 'Timeline-only replay: the exact board was not recorded for this match.'}
                  </span>
                )}
                {board.finished && (
                  <div className={`replay-result${payload.result.winner == null ? '' : ` replay-result--seat${payload.result.winner}`}`}>
                    <span className="replay-result__title">
                      {payload.result.winner == null ? 'Draw' : `${payload.seats[payload.result.winner].name} wins`}
                    </span>
                    <span className="replay-result__reason">{reasonLabel(payload.result.reason)}</span>
                  </div>
                )}
              </div>

              <SeatStrip seat={1} view={board.seats[1]} info={payload.seats[1]} active={!board.finished && board.active === 1} />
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
                    {group.items.map(({ entry, index }) => (
                      <button
                        key={entry.seq}
                        type="button"
                        className={`replay-event replay-event--seat${entry.seat === 1 ? 1 : 0}${index === currentEvent ? ' is-current' : ''}${index > currentEvent ? ' is-future' : ''}`}
                        onClick={() => seekTimeline(index)}
                        ref={index === currentEvent ? currentRef : undefined}
                      >
                        <span className="replay-event__dot" aria-hidden="true" />
                        <span className="replay-event__text">{describeEntry(entry, payload.seats)}</span>
                        <span className="replay-event__time">{formatDuration(entry.atMs - payload.startedAt)}</span>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </aside>
          </div>

          <footer className="replay-controls">
            <div className="replay-transport">
              <button className="replay-btn" type="button" title="Jump to start" aria-label="Jump to start" disabled={step === 0} onClick={() => { setPlaying(false); setStep(0); }}>
                {transportIcons.start}
              </button>
              <button className="replay-btn" type="button" title="Previous event" aria-label="Previous event" disabled={step === 0} onClick={() => { setPlaying(false); setStep(value => Math.max(0, value - 1)); }}>
                {transportIcons.back}
              </button>
              <button className="replay-btn replay-btn--play" type="button" title={playing ? 'Pause' : 'Play'} aria-label={playing ? 'Pause' : 'Play'} onClick={togglePlay}>
                {playing ? transportIcons.pause : transportIcons.play}
              </button>
              <button className="replay-btn" type="button" title="Next event" aria-label="Next event" disabled={step >= total} onClick={() => { setPlaying(false); setStep(value => Math.min(total, value + 1)); }}>
                {transportIcons.forward}
              </button>
              <button className="replay-btn" type="button" title="Jump to end" aria-label="Jump to end" disabled={step >= total} onClick={() => { setPlaying(false); setStep(total); }}>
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
                onChange={event => {
                  setPlaying(false);
                  setStep(Number(event.target.value));
                }}
              />
            </div>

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
