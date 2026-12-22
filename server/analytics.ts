import type { DatabaseSync } from 'node:sqlite';

import { CARDS } from '../shared/cards';

import type {
  AnalyticsCardRow,
  AnalyticsDraftCardRow,
  AnalyticsFilters,
  AnalyticsMatchDetail,
  AnalyticsMatchRow,
  AnalyticsMatchesPayload,
  AnalyticsRuleset,
  AnalyticsSeatSummary,
  AnalyticsSeatType,
  AnalyticsSummaryPayload,
  StatSummary,
} from '../shared/analytics';

import type { CardId, ClassId, GameMode, GameState, MatchEndReason, PlayerIndex } from '../shared/types';

import type { GameEvent } from '../shared/types';

/* ================= collector ================= */

interface AnalyticsSeatInit {
  type: AnalyticsSeatType;
  classId: ClassId | null;
  deck: readonly CardId[];
}

export interface AnalyticsMatchInit {
  id: string;
  mode: GameMode;
  ruleset: AnalyticsRuleset;
  seats: [AnalyticsSeatInit, AnalyticsSeatInit];
  draft: boolean;
  /** True when the match used the simultaneous first-round planning phase. */
  firstRound: boolean;
  startedAt: number;
}

interface SeatAccum {
  cardsPlayed: number;
  cardsDrawn: number;
  cardsDiscarded: number;
  energySpent: number;
  damageDealt: number;
  damageBlocked: number;
  healing: number;
  mulligansUsed: number;
  wardsPlaced: number;
  wardsDestroyed: number;
  strengthGained: number;
  vulnApplied: number;
  weakApplied: number;
}

function emptySeatAccum(): SeatAccum {
  return {
    cardsPlayed: 0,
    cardsDrawn: 0,
    cardsDiscarded: 0,
    energySpent: 0,
    damageDealt: 0,
    damageBlocked: 0,
    healing: 0,
    mulligansUsed: 0,
    wardsPlaced: 0,
    wardsDestroyed: 0,
    strengthGained: 0,
    vulnApplied: 0,
    weakApplied: 0,
  };
}

interface PlayAccum {
  round: number;
  seat: PlayerIndex;
  cardId: CardId;
  cost: number;
  damage: number;
  absorbed: number;
  selfDamage: number;
  ward: number;
  healed: number;
  drawn: number;
  vuln: number;
  weak: number;
  strength: number;
  aside: { kind: string; amount: number; rounds: number; onTarget: boolean } | null;
  shattered: number;
  stolen: number;
  reinforced: number;
  bot: boolean;
  entry: TimelineEntry;
}

interface TimelineEntry {
  seq: number;
  round: number;
  seat: number;
  kind: string;
  cardId: string | null;
  atMs: number;
  data: Record<string, unknown>;
}

export interface StoredPlay {
  round: number;
  seat: number;
  cardId: string;
  cardType: string;
  cost: number;
  damage: number;
  absorbed: number;
  selfDamage: number;
  ward: number;
  healed: number;
  drawn: number;
  vuln: number;
  weak: number;
  strength: number;
  other: string;
}

export interface AnalyticsMatchRecord {
  id: string;
  startedAt: number;
  endedAt: number;
  mode: GameMode;
  ruleset: AnalyticsRuleset;
  durationMs: number;
  rounds: number;
  turns: number;
  endReason: MatchEndReason;
  winnerSeat: number | null;
  firstRound: boolean;
  draft: boolean;
  seatTypes: AnalyticsSeatType[];
  seats: AnalyticsSeatSummary[];
  summary: { statuses: Record<string, number> };
  plays: StoredPlay[];
  timeline: TimelineEntry[];
  timelineTruncated: boolean;
}

const MAX_TIMELINE = 6000;
/** Schema version for the stored seat summaries and timeline event payloads. */
const ANALYTICS_SCHEMA_VERSION = 2;
const MAX_EXPORT_MATCHES = 2000;
const MAX_EXPORT_PLAYS = 50_000;
const MAX_EXPORT_DRAFT_PICKS = 20_000;
const MAX_EXPORT_TIMELINE = 100_000;

/**
 * Anonymous in-memory collector for one live match. Fed authoritative engine
 * events; never sees user ids, names or IPs.
 */
export class MatchAnalytics {
  private seq = 0;
  private round = 1;
  private hp: [number, number];
  private readonly maxHp: [number, number];
  private readonly accum: [SeatAccum, SeatAccum] = [emptySeatAccum(), emptySeatAccum()];
  private readonly statuses: Record<string, number> = {
    strengthApplied: 0,
    vulnApplied: 0,
    weakApplied: 0,
    strengthTicked: 0,
    vulnTicked: 0,
    weakTicked: 0,
    vulnRemoved: 0,
    weakRemoved: 0,
  };
  private readonly plays: StoredPlay[] = [];
  private readonly timeline: TimelineEntry[] = [];
  private current: PlayAccum | null = null;
  private turns = 0;
  private finished = false;
  private timelineTruncated = false;
  private atMs: number;

  constructor(
    private readonly init: AnalyticsMatchInit,
    state: GameState,
  ) {
    this.maxHp = [state.players[0].maxHp, state.players[1].maxHp];
    this.hp = [state.players[0].hp, state.players[1].hp];
    this.round = state.turn;
    this.atMs = init.startedAt;
    this.push(0, 'start', null, {
      mode: init.mode,
      draft: init.draft,
      seats: init.seats.map(s => ({ type: s.type, deck: s.deck.slice() })),
    });
  }

  private get botSeat(): [boolean, boolean] {
    return [this.init.seats[0].type === 'bot', this.init.seats[1].type === 'bot'];
  }

  private push(seat: number, kind: string, cardId: string | null, data: Record<string, unknown>): TimelineEntry {
    const entry: TimelineEntry = {
      seq: this.seq++,
      round: this.round,
      seat,
      kind,
      cardId,
      atMs: this.atMs,
      data,
    };
    if (this.timeline.length < MAX_TIMELINE) this.timeline.push(entry);
    else this.timelineTruncated = true;
    return entry;
  }

  /** Update HP trackers from any event that reports a post-hit HP value. */
  private syncHp(ev: GameEvent): void {
    switch (ev.type) {
      case 'hpLost':
        this.hp[ev.target] = ev.hpAfter;
        break;
      case 'selfDamaged':
      case 'poisonTicked':
      case 'regrowthTicked':
      case 'asideTicked':
      case 'healed':
        this.hp[ev.player] = ev.hpAfter;
        break;
      default:
        break;
    }
  }

  private finalizePlay(): void {
    const p = this.current;
    if (!p) return;
    this.current = null;
    p.entry.data = {
      ...p.entry.data,
      damage: p.damage,
      absorbed: p.absorbed,
      selfDamage: p.selfDamage,
      ward: p.ward,
      healed: p.healed,
      drawn: p.drawn,
      vuln: p.vuln,
      weak: p.weak,
      strength: p.strength,
      aside: p.aside,
      shattered: p.shattered,
      stolen: p.stolen,
      reinforced: p.reinforced,
      hp: [this.hp[0], this.hp[1]],
    };
    if (p.bot) return;
    this.plays.push({
      round: p.round,
      seat: p.seat,
      cardId: p.cardId,
      cardType: CARDS[p.cardId]?.type ?? 'skill',
      cost: p.cost,
      damage: p.damage,
      absorbed: p.absorbed,
      selfDamage: p.selfDamage,
      ward: p.ward,
      healed: p.healed,
      drawn: p.drawn,
      vuln: p.vuln,
      weak: p.weak,
      strength: p.strength,
      other: JSON.stringify({ aside: p.aside, shattered: p.shattered, stolen: p.stolen, reinforced: p.reinforced }),
    });
  }

  ingest(events: readonly GameEvent[], atMs: number): void {
    if (this.finished) return;
    this.atMs = atMs;
    for (const ev of events) {
      this.syncHp(ev);

      if (ev.type === 'cardPlayed') {
        this.finalizePlay();
        const bot = this.botSeat[ev.player];
        const cost = CARDS[ev.card.cardId]?.cost ?? 0;
        const entry = this.push(ev.player, 'play', ev.card.cardId, {
          cardType: ev.cardType,
          cost,
          bot,
          energyLeft: ev.energyLeft,
          hp: [this.hp[0], this.hp[1]],
        });
        this.current = {
          round: this.round,
          seat: ev.player,
          cardId: ev.card.cardId,
          cost,
          damage: 0,
          absorbed: 0,
          selfDamage: 0,
          ward: 0,
          healed: 0,
          drawn: 0,
          vuln: 0,
          weak: 0,
          strength: 0,
          aside: null,
          shattered: 0,
          stolen: 0,
          reinforced: 0,
          bot,
          entry,
        };
        if (!bot) {
          const a = this.accum[ev.player];
          a.cardsPlayed += 1;
          a.energySpent += cost;
        }
        continue;
      }

      if (ev.type === 'turnStart') {
        this.finalizePlay();
        this.round = ev.turn;
        this.turns += 1;
        this.push(ev.player, 'turn', null, {
          turn: ev.turn,
          bot: this.botSeat[ev.player],
          hp: [this.hp[0], this.hp[1]],
        });
        continue;
      }

      if (
        ev.type === 'handDiscarded' ||
        ev.type === 'cardQueued' ||
        ev.type === 'cardUnqueued' ||
        ev.type === 'queueReordered' ||
        ev.type === 'playerReady' ||
        ev.type === 'matchOver'
      ) {
        this.finalizePlay();
        if (ev.type === 'handDiscarded') {
          this.accum[ev.player].cardsDiscarded += ev.count;
          this.push(ev.player, 'discard', null, { count: ev.count, bot: this.botSeat[ev.player] });
        }
        continue;
      }

      const cur = this.current;
      const recorded = (seat: PlayerIndex): boolean => !this.botSeat[seat];

      switch (ev.type) {
        case 'hpLost': {
          if (ev.source !== ev.target) {
            const a = this.accum[ev.source];
            a.damageDealt += ev.amount + ev.absorbed;
            if (cur && cur.seat === ev.source) {
              cur.damage += ev.amount;
              cur.absorbed += ev.absorbed;
            } else if (cur && cur.seat === ev.target) {
              cur.selfDamage += ev.amount;
            }
            this.push(ev.target, 'hpLost', null, {
              source: ev.source,
              amount: ev.amount,
              absorbed: ev.absorbed,
              hpAfter: ev.hpAfter,
              lethal: ev.lethal,
            });
          } else {
            if (cur && cur.seat === ev.source) cur.selfDamage += ev.amount;
            this.push(ev.target, 'hpLost', null, { source: ev.source, amount: ev.amount, absorbed: ev.absorbed, hpAfter: ev.hpAfter, lethal: ev.lethal });
          }
          break;
        }
        case 'wardHit': {
          this.accum[ev.target].damageBlocked += ev.absorbed;
          if (ev.destroyed) this.accum[ev.target].wardsDestroyed += 1;
          if (cur && cur.seat !== ev.target) cur.absorbed += ev.absorbed;
          this.push(ev.target, 'wardHit', ev.cardId, {
            absorbed: ev.absorbed,
            hpBefore: ev.hpBefore,
            hpAfter: ev.hpAfter,
            destroyed: ev.destroyed,
          });
          break;
        }
        case 'wardPlaced': {
          this.accum[ev.player].wardsPlaced += 1;
          if (cur && cur.seat === ev.player) cur.ward += ev.ward.hp;
          this.push(ev.player, 'ward', ev.ward.cardId, { hp: ev.ward.hp, maxHp: ev.ward.maxHp });
          break;
        }
        case 'wardShattered': {
          if (cur && cur.seat !== ev.target) cur.shattered += ev.ward.hp;
          this.push(ev.target, 'wardShattered', ev.ward.cardId, { hp: ev.ward.hp });
          break;
        }
        case 'wardStolen': {
          if (cur && cur.seat === ev.to) cur.stolen += ev.ward.hp;
          this.push(ev.to, 'wardStolen', ev.ward.cardId, { from: ev.from, hp: ev.ward.hp });
          break;
        }
        case 'wardReinforced': {
          if (cur && cur.seat === ev.player) cur.reinforced += ev.amount;
          this.push(ev.player, 'wardReinforced', ev.cardId, { amount: ev.amount, hpAfter: ev.hpAfter });
          break;
        }
        case 'vulnApplied': {
          if (recorded(ev.source)) {
            this.statuses.vulnApplied += 1;
            this.accum[ev.source].vulnApplied += ev.amount;
          }
          if (cur && cur.seat === ev.source) cur.vuln += ev.amount;
          this.push(ev.target, 'status', null, { effect: 'vuln', source: ev.source, amount: ev.amount, after: ev.vulnAfter });
          break;
        }
        case 'weakApplied': {
          if (recorded(ev.source)) {
            this.statuses.weakApplied += 1;
            this.accum[ev.source].weakApplied += ev.amount;
          }
          if (cur && cur.seat === ev.source) cur.weak += ev.amount;
          this.push(ev.target, 'status', null, { effect: 'weak', source: ev.source, amount: ev.amount, after: ev.weakAfter });
          break;
        }
        case 'strengthGained': {
          if (recorded(ev.player)) {
            this.statuses.strengthApplied += 1;
            this.accum[ev.player].strengthGained += ev.amount;
          }
          if (cur && cur.seat === ev.player) cur.strength += ev.amount;
          this.push(ev.player, 'status', null, { effect: 'strength', amount: ev.amount, after: ev.strengthAfter });
          break;
        }
        case 'vulnTicked':
          if (recorded(ev.player)) this.statuses.vulnTicked += 1;
          this.push(ev.player, 'tick', null, { effect: 'vuln', from: ev.from, to: ev.to });
          break;
        case 'weakTicked':
          if (recorded(ev.player)) this.statuses.weakTicked += 1;
          this.push(ev.player, 'tick', null, { effect: 'weak', from: ev.from, to: ev.to });
          break;
        case 'strengthTicked':
          if (recorded(ev.player)) this.statuses.strengthTicked += 1;
          this.push(ev.player, 'tick', null, { effect: 'strength', from: ev.from, to: ev.to });
          break;
        case 'vulnRemoved':
          if (recorded(ev.player)) this.statuses.vulnRemoved += 1;
          this.push(ev.player, 'status', null, { effect: 'vuln', removed: ev.amount });
          break;
        case 'weakRemoved':
          if (recorded(ev.player)) this.statuses.weakRemoved += 1;
          this.push(ev.player, 'status', null, { effect: 'weak', removed: ev.amount });
          break;
        case 'healed': {
          this.accum[ev.player].healing += ev.amount;
          if (cur && cur.seat === ev.player) cur.healed += ev.amount;
          this.push(ev.player, 'heal', null, { amount: ev.amount, hpAfter: ev.hpAfter });
          break;
        }
        case 'selfDamaged': {
          if (cur && cur.seat === ev.player) cur.selfDamage += ev.amount;
          this.push(ev.player, 'hpLost', null, { amount: ev.amount, hpAfter: ev.hpAfter, lethal: ev.lethal, self: true });
          break;
        }
        case 'poisonTicked': {
          const other: PlayerIndex = ev.player === 0 ? 1 : 0;
          this.accum[other].damageDealt += ev.amount;
          this.push(ev.player, 'poison', null, { amount: ev.amount, roundsLeft: ev.roundsLeft, hpAfter: ev.hpAfter, lethal: ev.lethal });
          break;
        }
        case 'asideTicked': {
          if (ev.kind === 'curseTarget') {
            const other: PlayerIndex = ev.player === 0 ? 1 : 0;
            this.accum[other].damageDealt += ev.amount;
          }
          this.push(ev.player, 'asideTicked', null, { kind: ev.kind, amount: ev.amount, roundsLeft: ev.roundsLeft, hpAfter: ev.hpAfter, lethal: ev.lethal });
          break;
        }
        case 'asidePlaced': {
          this.push(ev.player, 'aside', ev.aside.cardId, {
            source: ev.source,
            kind: ev.aside.kind,
            amount: ev.aside.amount,
            rounds: ev.aside.roundsLeft,
            onTarget: ev.player !== ev.source,
          });
          if (cur && cur.seat === ev.source) {
            cur.aside = { kind: ev.aside.kind, amount: ev.aside.amount, rounds: ev.aside.roundsLeft, onTarget: ev.player !== ev.source };
          }
          break;
        }
        case 'asideExpired':
          this.push(ev.player, 'asideExpired', ev.aside.cardId, { kind: ev.aside.kind });
          break;
        case 'draw': {
          this.accum[ev.player].cardsDrawn += ev.count;
          if (cur && cur.seat === ev.player) cur.drawn += ev.count;
          this.push(ev.player, 'draw', null, {
            count: ev.count,
            cards: ev.cards ? ev.cards.map(c => c.cardId) : [],
            bot: this.botSeat[ev.player],
          });
          break;
        }
        case 'handMulliganed': {
          this.accum[ev.player].mulligansUsed += 1;
          this.push(ev.player, 'mulligan', null, {
            cards: ev.cards.map(c => c.cardId),
            drawn: ev.drawn,
          });
          break;
        }
        default:
          break;
      }
    }
    this.finalizePlay();
  }

  finish(opts: { endedAt: number; endReason: MatchEndReason; winnerSeat: PlayerIndex | null; state: GameState }): AnalyticsMatchRecord {
    this.finished = true;
    this.finalizePlay();
    this.hp = [opts.state.players[0].hp, opts.state.players[1].hp];
    this.atMs = opts.endedAt;
    this.push(opts.state.active, 'end', null, {
      winner: opts.winnerSeat,
      reason: opts.endReason,
      hp: [this.hp[0], this.hp[1]],
    });
    const seats: AnalyticsSeatSummary[] = ([0, 1] as const).map(i => ({
      type: this.init.seats[i].type,
      recorded: this.init.seats[i].type !== 'bot',
      classId: this.init.seats[i].classId,
      maxHp: this.maxHp[i],
      hp: opts.state.players[i].hp,
      cardsPlayed: this.accum[i].cardsPlayed,
      cardsDrawn: this.accum[i].cardsDrawn,
      cardsDiscarded: this.accum[i].cardsDiscarded,
      energySpent: this.accum[i].energySpent,
      damageDealt: this.accum[i].damageDealt,
      damageBlocked: this.accum[i].damageBlocked,
      healing: this.accum[i].healing,
      mulligansUsed: this.accum[i].mulligansUsed,
      wardsPlaced: this.accum[i].wardsPlaced,
      wardsDestroyed: this.accum[i].wardsDestroyed,
      strengthGained: this.accum[i].strengthGained,
      vulnApplied: this.accum[i].vulnApplied,
      weakApplied: this.accum[i].weakApplied,
      deck: this.init.seats[i].deck.slice(),
    }));
    return {
      id: this.init.id,
      startedAt: this.init.startedAt,
      endedAt: opts.endedAt,
      mode: this.init.mode,
      ruleset: this.init.ruleset,
      durationMs: Math.max(0, opts.endedAt - this.init.startedAt),
      rounds: opts.state.turn,
      turns: this.turns,
      endReason: opts.endReason,
      winnerSeat: opts.winnerSeat,
      firstRound: this.init.firstRound,
      draft: this.init.draft,
      seatTypes: [this.init.seats[0].type, this.init.seats[1].type],
      seats,
      summary: { statuses: { ...this.statuses } },
      plays: this.plays,
      timeline: this.timeline,
      timelineTruncated: this.timelineTruncated,
    };
  }
}

/* ================= persistence ================= */

export function insertAnalyticsMatch(db: DatabaseSync, record: AnalyticsMatchRecord, version: string): void {
  const insertMatch = db.prepare(`
    INSERT OR REPLACE INTO analytics_matches
      (id, started_at, ended_at, version, mode, ruleset, duration_ms, rounds, turns, end_reason, winner_seat,
       first_round, draft, seat_types, seats, summary, timeline_truncated, schema_version)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertPlay = db.prepare(`
    INSERT INTO analytics_plays
      (match_id, round, seat, card_id, card_type, cost, damage, absorbed, self_damage, ward, healed, drawn, vuln, weak, strength, other)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertTimeline = db.prepare(`
    INSERT OR REPLACE INTO analytics_timeline (match_id, seq, round, seat, kind, card_id, data, at_ms)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare('DELETE FROM analytics_plays WHERE match_id = ?').run(record.id);
    db.prepare('DELETE FROM analytics_timeline WHERE match_id = ?').run(record.id);
    insertMatch.run(
      record.id,
      record.startedAt,
      record.endedAt,
      version,
      record.mode,
      record.ruleset,
      record.durationMs,
      record.rounds,
      record.turns,
      record.endReason,
      record.winnerSeat ?? -1,
      record.firstRound ? 1 : 0,
      record.draft ? 1 : 0,
      JSON.stringify(record.seatTypes),
      JSON.stringify(record.seats),
      JSON.stringify(record.summary),
      record.timelineTruncated ? 1 : 0,
      ANALYTICS_SCHEMA_VERSION,
    );
    for (const p of record.plays) {
      insertPlay.run(
        record.id,
        p.round,
        p.seat,
        p.cardId,
        p.cardType,
        p.cost,
        p.damage,
        p.absorbed,
        p.selfDamage,
        p.ward,
        p.healed,
        p.drawn,
        p.vuln,
        p.weak,
        p.strength,
        p.other,
      );
    }
    for (const t of record.timeline) {
      insertTimeline.run(record.id, t.seq, t.round, t.seat, t.kind, t.cardId, JSON.stringify(t.data), t.atMs);
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export interface StoredDraftPick {
  draftId: string;
  seat: number;
  round: number;
  offer: CardId[];
  picks: CardId[];
  atMs: number;
}

export function insertAnalyticsDraftPick(db: DatabaseSync, row: StoredDraftPick, version: string): void {
  db.prepare(`
    INSERT INTO analytics_draft_picks (draft_id, seat, round, offer, picks, at_ms, version)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (draft_id, seat, round) DO UPDATE SET
      offer = excluded.offer,
      picks = excluded.picks,
      at_ms = excluded.at_ms,
      version = excluded.version
  `).run(row.draftId, row.seat, row.round, JSON.stringify(row.offer), JSON.stringify(row.picks), row.atMs, version);
}

/* ================= queries ================= */

function parseFilters(raw: { mode?: string | null; version?: string | null; from?: number | null; to?: number | null }): AnalyticsFilters {
  const mode = raw.mode === 'quicks' || raw.mode === 'duels' || raw.mode === 'drafts' ? (raw.mode as GameMode) : null;
  return {
    mode,
    version: typeof raw.version === 'string' && raw.version !== '' ? raw.version : null,
    from: typeof raw.from === 'number' && Number.isFinite(raw.from) ? raw.from : null,
    to: typeof raw.to === 'number' && Number.isFinite(raw.to) ? raw.to : null,
  };
}

export interface RawFilter {
  mode?: string | null;
  version?: string | null;
  from?: number | null;
  to?: number | null;
}

function filterSql(f: AnalyticsFilters): { sql: string; params: Array<string | number> } {
  const clauses: string[] = [];
  const params: Array<string | number> = [];
  if (f.mode) {
    clauses.push('m.mode = ?');
    params.push(f.mode);
  }
  if (f.version) {
    clauses.push('m.version = ?');
    params.push(f.version);
  }
  if (f.from != null) {
    clauses.push('m.ended_at >= ?');
    params.push(f.from);
  }
  if (f.to != null) {
    clauses.push('m.ended_at <= ?');
    params.push(f.to);
  }
  return { sql: clauses.length > 0 ? clauses.join(' AND ') : '1=1', params };
}

function draftFilterSql(f: AnalyticsFilters): { sql: string; params: Array<string | number> } {
  const clauses: string[] = [];
  const params: Array<string | number> = [];
  if (f.version) {
    clauses.push('d.version = ?');
    params.push(f.version);
  }
  if (f.from != null) {
    clauses.push('d.at_ms >= ?');
    params.push(f.from);
  }
  if (f.to != null) {
    clauses.push('d.at_ms <= ?');
    params.push(f.to);
  }
  return { sql: clauses.length > 0 ? clauses.join(' AND ') : '1=1', params };
}

function quantile(sorted: number[], q: number): number | null {
  if (sorted.length === 0) return null;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

function summarize(values: number[]): StatSummary {
  if (values.length === 0) return { avg: null, median: null, p10: null, p90: null, min: null, max: null };
  const sorted = [...values].sort((a, b) => a - b);
  const avg = values.reduce((s, v) => s + v, 0) / values.length;
  return {
    avg,
    median: quantile(sorted, 0.5),
    p10: quantile(sorted, 0.1),
    p90: quantile(sorted, 0.9),
    min: sorted[0],
    max: sorted[sorted.length - 1],
  };
}

function isMatchEndReason(value: string): value is MatchEndReason {
  return value === 'hp' || value === 'surrender' || value === 'forfeit' || value === 'timeout';
}

function emptyReasons(): Record<MatchEndReason, number> {
  return { hp: 0, surrender: 0, forfeit: 0, timeout: 0 };
}

function bucketize(values: number[], edges: number[]): number[] {
  const counts = new Array(edges.length + 1).fill(0) as number[];
  for (const v of values) {
    let i = 0;
    while (i < edges.length && v >= edges[i]) i++;
    counts[i] += 1;
  }
  return counts;
}

interface MatchSqlRow {
  id: string;
  started_at: number;
  ended_at: number;
  version: string;
  mode: GameMode;
  duration_ms: number;
  rounds: number;
  turns: number;
  end_reason: MatchEndReason;
  winner_seat: number;
  first_round: number;
  draft: number;
  seat_types: string;
  seats: string;
  summary: string;
}

interface PlayAggRow {
  card_id: string;
  plays: number;
  matches: number;
  avg_round: number;
  sum_damage: number;
  sum_absorbed: number;
  sum_self: number;
  sum_ward: number;
  sum_heal: number;
  sum_drawn: number;
  sum_vuln: number;
  sum_weak: number;
  sum_strength: number;
}

interface PlayWinRow {
  card_id: string;
  games: number;
  wins: number;
}

interface PlayRoundRow {
  card_id: string;
  round: number;
  n: number;
}

interface DraftRow {
  draft_id: string;
  seat: number;
  round: number;
  offer: string;
  picks: string;
  at_ms: number;
  version: string;
}

const DURATION_BUCKETS: Array<{ from: number; to: number; label: string }> = [
  { from: 0, to: 60_000, label: '<1m' },
  { from: 60_000, to: 120_000, label: '1–2m' },
  { from: 120_000, to: 180_000, label: '2–3m' },
  { from: 180_000, to: 240_000, label: '3–4m' },
  { from: 240_000, to: 360_000, label: '4–6m' },
  { from: 360_000, to: 480_000, label: '6–8m' },
  { from: 480_000, to: 600_000, label: '8–10m' },
  { from: 600_000, to: 900_000, label: '10–15m' },
  { from: 900_000, to: 1_200_000, label: '15–20m' },
  { from: 1_200_000, to: Infinity, label: '20m+' },
];

export function getAnalyticsOptions(db: DatabaseSync): { versions: string[]; earliest: number | null; latest: number | null } {
  const versions = new Set<string>();
  for (const row of db.prepare('SELECT DISTINCT version FROM analytics_matches').all() as Array<{ version: string }>) {
    versions.add(row.version);
  }
  for (const row of db.prepare('SELECT DISTINCT version FROM analytics_draft_picks').all() as Array<{ version: string }>) {
    versions.add(row.version);
  }
  const range = db
    .prepare(
      `SELECT MIN(ts) AS lo, MAX(ts) AS hi FROM (
         SELECT ended_at AS ts FROM analytics_matches
         UNION ALL
         SELECT at_ms AS ts FROM analytics_draft_picks
       )`,
    )
    .get() as { lo: number | null; hi: number | null };
  return {
    versions: [...versions].sort((a, b) => a.localeCompare(b, undefined, { numeric: true })),
    earliest: range.lo,
    latest: range.hi,
  };
}

export function getAnalyticsSummary(db: DatabaseSync, raw: RawFilter): AnalyticsSummaryPayload {
  const filters = parseFilters(raw);
  const options = getAnalyticsOptions(db);
  const where = filterSql(filters);

  const matchRows = db
    .prepare(
      `SELECT m.id, m.started_at, m.ended_at, m.version, m.mode, m.duration_ms, m.rounds, m.turns, m.end_reason,
              m.winner_seat, m.first_round, m.draft, m.seat_types, m.seats, m.summary
       FROM analytics_matches m WHERE ${where.sql} ORDER BY m.ended_at ASC`,
    )
    .all(...where.params) as unknown as MatchSqlRow[];

  const durations: number[] = [];
  const durationsExForfeit: number[] = [];
  const rounds: number[] = [];
  const turns: number[] = [];
  const endReasons = emptyReasons();
  const heuristics = { firstWins: 0, firstGames: 0 };
  const seatGames = { games: 0, wins: 0 };
  let cardsPlayedTotal = 0;
  let energyTotal = 0;
  let damageTotal = 0;
  let mulligansTotal = 0;
  let winnerHpSum = 0;
  let winnerHpN = 0;
  let botMatches = 0;
  let draftMatches = 0;
  let recordedSeatCount = 0;
  let recordedMatchCount = 0;
  let draftSeatGames = 0;
  let draftSeatWins = 0;
  let maxRounds = 1;
  let minEndedAt: number | null = null;
  let maxEndedAt: number | null = null;
  const statusTotals: Record<string, number> = {};
  const hpRemaining: number[] = [];
  const damagePerMatch: number[] = [];
  const surrenderRounds = new Map<number, number>();
  const roundsHistogramMap = new Map<number, number>();
  const byMode = new Map<GameMode, { matches: number; durations: number[]; rounds: number[]; firstWins: number; firstGames: number; reasons: Record<MatchEndReason, number> }>();
  const byVersion = new Map<string, { matches: number; durations: number[]; rounds: number[]; firstWins: number; firstGames: number; reasons: Record<MatchEndReason, number> }>();
  const timePoints: Array<{ endedAt: number; duration: number; rounds: number; firstWon: boolean | null }> = [];
  const seatSummariesById = new Map<string, AnalyticsSeatSummary[]>();
  const seatRecordedById = new Map<string, [boolean, boolean]>();
  const matchWinById = new Map<string, number | null>();

  for (const row of matchRows) {
    const winner = row.winner_seat >= 0 ? row.winner_seat : null;
    matchWinById.set(row.id, winner);
    let seatTypes: AnalyticsSeatType[] = ['human', 'human'];
    try {
      const parsed = JSON.parse(row.seat_types) as unknown;
      if (Array.isArray(parsed) && parsed.length >= 2) seatTypes = [parsed[0] as AnalyticsSeatType, parsed[1] as AnalyticsSeatType];
    } catch {
      // keep default
    }
    let seatSummaries: AnalyticsSeatSummary[] = [];
    try {
      const parsed = JSON.parse(row.seats) as unknown;
      if (Array.isArray(parsed)) seatSummaries = parsed as AnalyticsSeatSummary[];
    } catch {
      // keep default
    }
    seatSummariesById.set(row.id, seatSummaries);
    seatRecordedById.set(row.id, [seatTypes[0] !== 'bot', seatTypes[1] !== 'bot']);
    const recordedSeats = seatSummaries.filter(s => s.recorded);
    let summary: { statuses?: Record<string, number> } = {};
    try {
      const parsed = JSON.parse(row.summary) as unknown;
      if (parsed && typeof parsed === 'object') summary = parsed as { statuses?: Record<string, number> };
    } catch {
      // ignore
    }

    durations.push(row.duration_ms);
    if (row.end_reason !== 'forfeit') durationsExForfeit.push(row.duration_ms);
    rounds.push(row.rounds);
    turns.push(row.turns);
    if (row.rounds > maxRounds) maxRounds = row.rounds;
    if (minEndedAt === null || row.ended_at < minEndedAt) minEndedAt = row.ended_at;
    if (maxEndedAt === null || row.ended_at > maxEndedAt) maxEndedAt = row.ended_at;
    roundsHistogramMap.set(row.rounds, (roundsHistogramMap.get(row.rounds) ?? 0) + 1);
    const reason = isMatchEndReason(row.end_reason) ? row.end_reason : null;
    if (reason) endReasons[reason] += 1;
    if (reason === 'surrender' || reason === 'forfeit') {
      surrenderRounds.set(row.rounds, (surrenderRounds.get(row.rounds) ?? 0) + 1);
    }
    const botMatch = seatTypes.includes('bot');
    if (botMatch) botMatches += 1;
    if (row.draft) {
      draftMatches += 1;
      draftSeatGames += recordedSeats.length;
      if (winner !== null && seatSummaries[winner]?.recorded) draftSeatWins += 1;
    }

    // Seat-0 advantage is only meaningful for recorded human matches.
    const firstWon = !botMatch && winner !== null ? winner === 0 : null;
    if (firstWon !== null) {
      heuristics.firstGames += 1;
      if (firstWon) heuristics.firstWins += 1;
    }
    if (winner !== null && seatSummaries[winner]?.recorded) {
      winnerHpSum += seatSummaries[winner].hp;
      winnerHpN += 1;
    }
    seatSummaries.forEach((s, i) => {
      if (!s.recorded) return;
      recordedSeatCount += 1;
      if (winner === i) seatGames.wins += 1;
      cardsPlayedTotal += s.cardsPlayed;
      energyTotal += s.energySpent;
      damageTotal += s.damageDealt;
      mulligansTotal += s.mulligansUsed;
      hpRemaining.push(s.hp);
    });
    if (recordedSeats.length > 0) {
      recordedMatchCount += 1;
      damagePerMatch.push(recordedSeats.reduce((sum, s) => sum + s.damageDealt, 0));
    }
    if (summary.statuses && typeof summary.statuses === 'object') {
      for (const [k, v] of Object.entries(summary.statuses)) {
        if (typeof v === 'number') statusTotals[k] = (statusTotals[k] ?? 0) + v;
      }
    }

    const modeEntry = byMode.get(row.mode) ?? { matches: 0, durations: [], rounds: [], firstWins: 0, firstGames: 0, reasons: emptyReasons() };
    modeEntry.matches += 1;
    modeEntry.durations.push(row.duration_ms);
    modeEntry.rounds.push(row.rounds);
    if (reason) modeEntry.reasons[reason] += 1;
    if (firstWon !== null) {
      modeEntry.firstGames += 1;
      if (firstWon) modeEntry.firstWins += 1;
    }
    byMode.set(row.mode, modeEntry);

    const verEntry = byVersion.get(row.version) ?? { matches: 0, durations: [], rounds: [], firstWins: 0, firstGames: 0, reasons: emptyReasons() };
    verEntry.matches += 1;
    verEntry.durations.push(row.duration_ms);
    verEntry.rounds.push(row.rounds);
    if (reason) verEntry.reasons[reason] += 1;
    if (firstWon !== null) {
      verEntry.firstGames += 1;
      if (firstWon) verEntry.firstWins += 1;
    }
    byVersion.set(row.version, verEntry);

    timePoints.push({ endedAt: row.ended_at, duration: row.duration_ms, rounds: row.rounds, firstWon });
  }

  /* time series buckets */
  const lo = filters.from ?? minEndedAt;
  const hi = filters.to ?? maxEndedAt;
  let bucketMs = 86_400_000;
  if (lo != null && hi != null) {
    const span = Math.max(1, hi - lo);
    if (span <= 2 * 86_400_000) bucketMs = 3_600_000;
    else if (span <= 14 * 86_400_000) bucketMs = 3_600_000 * 6;
    else if (span <= 120 * 86_400_000) bucketMs = 86_400_000;
    else if (span <= 700 * 86_400_000) bucketMs = 7 * 86_400_000;
    else bucketMs = 30 * 86_400_000;
  }
  const seriesMap = new Map<number, { matches: number; durationSum: number; roundsSum: number; firstGames: number; firstWins: number }>();
  for (const p of timePoints) {
    const bucket = Math.floor(p.endedAt / bucketMs) * bucketMs;
    const e = seriesMap.get(bucket) ?? { matches: 0, durationSum: 0, roundsSum: 0, firstGames: 0, firstWins: 0 };
    e.matches += 1;
    e.durationSum += p.duration;
    e.roundsSum += p.rounds;
    if (p.firstWon !== null) {
      e.firstGames += 1;
      if (p.firstWon) e.firstWins += 1;
    }
    seriesMap.set(bucket, e);
  }
  const timeSeries = [...seriesMap.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([bucket, e]) => ({
      bucket,
      matches: e.matches,
      avgDurationMs: e.durationSum / e.matches,
      avgRounds: e.roundsSum / e.matches,
      firstWinRate: e.firstGames > 0 ? e.firstWins / e.firstGames : null,
    }));

  const durationHistogram = DURATION_BUCKETS.map(bucket => ({
    label: bucket.label,
    from: bucket.from,
    to: Number.isFinite(bucket.to) ? bucket.to : -1,
    count: durations.filter(d => d >= bucket.from && d < bucket.to).length,
  }));
  const roundsHistogram = [...roundsHistogramMap.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([r, count]) => ({ rounds: r, count }));
  const hpEdges = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90];
  const hpCounts = bucketize(hpRemaining, hpEdges);
  const hpRemainingHistogram = hpEdges.map((edge, i) => ({ from: edge, to: hpEdges[i + 1] ?? 999, count: hpCounts[i]! }));
  const dmgEdges = [0, 20, 40, 60, 80, 100, 120, 150, 200];
  const dmgCounts = bucketize(damagePerMatch, dmgEdges);
  const damageHistogram = dmgEdges.map((edge, i) => ({ from: edge, to: dmgEdges[i + 1] ?? 999, count: dmgCounts[i]! }));

  /* plays / cards */
  const playWhere = filterSql(filters);
  const playAgg = db
    .prepare(
      `SELECT p.card_id AS card_id, COUNT(*) AS plays, COUNT(DISTINCT p.match_id) AS matches, AVG(p.round) AS avg_round,
              SUM(p.damage) AS sum_damage, SUM(p.absorbed) AS sum_absorbed, SUM(p.self_damage) AS sum_self,
              SUM(p.ward) AS sum_ward, SUM(p.healed) AS sum_heal, SUM(p.drawn) AS sum_drawn,
              SUM(p.vuln) AS sum_vuln, SUM(p.weak) AS sum_weak, SUM(p.strength) AS sum_strength
       FROM analytics_plays p JOIN analytics_matches m ON m.id = p.match_id
       WHERE ${playWhere.sql} GROUP BY p.card_id`,
    )
    .all(...playWhere.params) as unknown as PlayAggRow[];

  const playWins = db
    .prepare(
      `SELECT card_id, COUNT(*) AS games, SUM(win) AS wins FROM (
         SELECT DISTINCT p.card_id AS card_id, p.match_id AS match_id, p.seat AS seat,
                CASE WHEN m.winner_seat = p.seat THEN 1 ELSE 0 END AS win
         FROM analytics_plays p JOIN analytics_matches m ON m.id = p.match_id
         WHERE ${playWhere.sql}
       ) GROUP BY card_id`,
    )
    .all(...playWhere.params) as unknown as PlayWinRow[];

  const playRounds = db
    .prepare(
      `SELECT p.card_id AS card_id, p.round AS round, COUNT(*) AS n
       FROM analytics_plays p JOIN analytics_matches m ON m.id = p.match_id
       WHERE ${playWhere.sql} GROUP BY p.card_id, p.round`,
    )
    .all(...playWhere.params) as unknown as PlayRoundRow[];

  const playByVersion = db
    .prepare(
      `SELECT m.version AS version, p.card_id AS card_id, COUNT(*) AS n
       FROM analytics_plays p JOIN analytics_matches m ON m.id = p.match_id
       WHERE ${playWhere.sql} GROUP BY m.version, p.card_id`,
    )
    .all(...playWhere.params) as unknown as Array<{ version: string; card_id: string; n: number }>;

  const playPairs = db
    .prepare(
      `SELECT p.match_id, p.seat, p.card_id FROM analytics_plays p JOIN analytics_matches m ON m.id = p.match_id
       WHERE ${playWhere.sql}`,
    )
    .all(...playWhere.params) as unknown as Array<{ match_id: string; seat: number; card_id: string }>;

  /* copies in deck (recorded seats only) */
  const copiesByCard = new Map<string, number>();
  for (const seatSummaries of seatSummariesById.values()) {
    for (const s of seatSummaries) {
      if (!s.recorded) continue;
      for (const cardId of s.deck) {
        copiesByCard.set(cardId, (copiesByCard.get(cardId) ?? 0) + 1);
      }
    }
  }

  /* drafts */
  const dWhere = draftFilterSql(filters);
  const draftRows =
    filters.mode && filters.mode !== 'drafts'
      ? []
      : (db
          .prepare(
            `SELECT d.draft_id, d.seat, d.round, d.offer, d.picks, d.at_ms, d.version
             FROM analytics_draft_picks d WHERE ${dWhere.sql}`,
          )
          .all(...dWhere.params) as unknown as DraftRow[]);

  const draftOffers = new Map<string, number>();
  const draftPicks = new Map<string, number>();
  const draftWins = new Map<string, { games: number; wins: number }>();
  const draftPairs = new Map<string, number>();
  const draftSessionIds = new Set<string>();
  let totalDraftPicks = 0;
  let totalDraftOffers = 0;
  const pickedByDraft = new Map<string, CardId[]>();
  for (const row of draftRows) {
    let offer: CardId[] = [];
    let picks: CardId[] = [];
    try {
      offer = JSON.parse(row.offer) as CardId[];
      picks = JSON.parse(row.picks) as CardId[];
    } catch {
      continue;
    }
    draftSessionIds.add(row.draft_id);
    for (const c of offer) {
      draftOffers.set(c, (draftOffers.get(c) ?? 0) + 1);
      totalDraftOffers += 1;
    }
    for (const c of picks) {
      draftPicks.set(c, (draftPicks.get(c) ?? 0) + 1);
      totalDraftPicks += 1;
    }
    const winSeat = matchWinById.get(row.draft_id);
    const recorded = seatRecordedById.get(row.draft_id);
    if (winSeat !== undefined && winSeat !== null && recorded && recorded[row.seat]) {
      for (const c of picks) {
        const e = draftWins.get(c) ?? { games: 0, wins: 0 };
        e.games += 1;
        if (winSeat === row.seat) e.wins += 1;
        draftWins.set(c, e);
      }
    }
    const key = `${row.draft_id}:${row.seat}`;
    const list = pickedByDraft.get(key) ?? [];
    list.push(...picks);
    pickedByDraft.set(key, list);
  }
  for (const list of pickedByDraft.values()) {
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i]! < list[j]! ? list[i]! : list[j]!;
        const b = list[i]! < list[j]! ? list[j]! : list[i]!;
        const k = `${a}|${b}`;
        draftPairs.set(k, (draftPairs.get(k) ?? 0) + 1);
      }
    }
  }
  const draftBaselineWinRate = draftSeatGames > 0 ? draftSeatWins / draftSeatGames : null;

  const playAggByCard = new Map(playAgg.map(r => [r.card_id, r]));
  const playWinsByCard = new Map(playWins.map(r => [r.card_id, r]));
  const roundsByCard = new Map<string, number[]>();
  for (const r of playRounds) {
    const arr = roundsByCard.get(r.card_id) ?? [];
    arr[r.round - 1] = r.n;
    roundsByCard.set(r.card_id, arr);
  }
  const totalPlays = playAgg.reduce((sum, r) => sum + r.plays, 0);

  const cards: AnalyticsCardRow[] = (Object.keys(CARDS) as CardId[]).map(cardId => {
    const def = CARDS[cardId];
    const agg = playAggByCard.get(cardId);
    const wins = playWinsByCard.get(cardId);
    const plays = agg?.plays ?? 0;
    const gamesWith = wins?.games ?? 0;
    const winsWith = wins?.wins ?? 0;
    const winRateWith = gamesWith > 0 ? winsWith / gamesWith : null;
    const withoutGames = seatGames.games - gamesWith;
    const winRateWithout = withoutGames > 0 ? (seatGames.wins - winsWith) / withoutGames : null;
    const copies = copiesByCard.get(cardId) ?? 0;
    const roundsArr = roundsByCard.get(cardId) ?? [];
    const padded = Array.from({ length: Math.max(roundsArr.length, maxRounds, 1) }, (_, i) => roundsArr[i] ?? 0);
    const offers = draftOffers.get(cardId) ?? 0;
    const picks = draftPicks.get(cardId) ?? 0;
    const dw = draftWins.get(cardId);
    const draftedWinRate = dw && dw.games > 0 ? dw.wins / dw.games : null;
    return {
      cardId,
      name: def.name,
      type: def.type,
      cost: def.cost,
      plays,
      playShare: totalPlays > 0 ? plays / totalPlays : 0,
      matchesPlayed: agg?.matches ?? 0,
      matchesPlayedShare: recordedMatchCount > 0 ? (agg?.matches ?? 0) / recordedMatchCount : 0,
      playsPerMatch: recordedMatchCount > 0 ? plays / recordedMatchCount : 0,
      winRateWith,
      winRateWithout,
      winDelta: winRateWith !== null && winRateWithout !== null ? winRateWith - winRateWithout : null,
      avgDamage: plays > 0 && agg ? (agg.sum_damage + agg.sum_absorbed) / plays : 0,
      avgSelfDamage: plays > 0 && agg ? agg.sum_self / plays : 0,
      avgWard: plays > 0 && agg ? agg.sum_ward / plays : 0,
      avgHeal: plays > 0 && agg ? agg.sum_heal / plays : 0,
      avgDrawn: plays > 0 && agg ? agg.sum_drawn / plays : 0,
      avgRound: plays > 0 && agg ? agg.avg_round : null,
      copiesInDeck: copies,
      playsPerCopy: copies > 0 ? plays / copies : null,
      rounds: padded,
      draftOffers: offers,
      draftPicks: picks,
      pickRate: offers > 0 ? picks / offers : null,
      draftedWinRate,
    };
  });

  const draftCards: AnalyticsDraftCardRow[] = (Object.keys(CARDS) as CardId[]).map(cardId => {
    const def = CARDS[cardId];
    const offers = draftOffers.get(cardId) ?? 0;
    const picks = draftPicks.get(cardId) ?? 0;
    const dw = draftWins.get(cardId);
    const draftedWinRate = dw && dw.games > 0 ? dw.wins / dw.games : null;
    return {
      cardId,
      name: def.name,
      type: def.type,
      cost: def.cost,
      offers,
      picks,
      pickRate: offers > 0 ? picks / offers : null,
      draftedWinRate,
      winDelta: draftedWinRate !== null && draftBaselineWinRate !== null ? draftedWinRate - draftBaselineWinRate : null,
    };
  });

  const pairs = topPairs(draftPairs, 30);
  const cardPairs = topPairsFromPlayed(playPairs, 30);

  const modes = [...byMode.entries()]
    .map(([mode, e]) => ({
      mode,
      matches: e.matches,
      duration: summarize(e.durations),
      rounds: summarize(e.rounds),
      firstWinRate: e.firstGames > 0 ? e.firstWins / e.firstGames : null,
      endReasons: e.reasons,
    }))
    .sort((a, b) => b.matches - a.matches);

  const versionTopCards = new Map<string, Array<{ cardId: CardId; plays: number }>>();
  for (const r of playByVersion) {
    const list = versionTopCards.get(r.version) ?? [];
    list.push({ cardId: r.card_id as CardId, plays: r.n });
    versionTopCards.set(r.version, list);
  }
  const versions = [...byVersion.entries()]
    .map(([version, e]) => ({
      version,
      matches: e.matches,
      duration: summarize(e.durations),
      rounds: summarize(e.rounds),
      firstWinRate: e.firstGames > 0 ? e.firstWins / e.firstGames : null,
      endReasons: e.reasons,
      topCards: (versionTopCards.get(version) ?? []).sort((a, b) => b.plays - a.plays).slice(0, 8),
    }))
    .sort((a, b) => b.version.localeCompare(a.version, undefined, { numeric: true }));

  const statusEffects = (['strength', 'vuln', 'weak'] as const).map(effect => ({
    effect,
    applied: statusTotals[`${effect}Applied`] ?? 0,
    ticked: statusTotals[`${effect}Ticked`] ?? 0,
    removed: statusTotals[`${effect}Removed`] ?? 0,
    perMatch: recordedMatchCount > 0 ? (statusTotals[`${effect}Applied`] ?? 0) / recordedMatchCount : 0,
  }));

  const firstSeatWinRate = heuristics.firstGames > 0 ? heuristics.firstWins / heuristics.firstGames : null;
  const avgDuration = durations.length > 0 ? durations.reduce((s, v) => s + v, 0) / durations.length : null;

  const insights = buildInsights({
    cards,
    draftCards,
    matches: matchRows.length,
    firstSeatWinRate,
    endReasons,
    avgDurationMs: avgDuration,
    draftOffers: totalDraftOffers,
    modes,
    versions,
  });

  return {
    filters,
    options,
    totals: {
      matches: matchRows.length,
      botMatches,
      draftMatches,
      rounds: summarize(rounds),
      duration: summarize(durations),
      durationExcludingForfeit: summarize(durationsExForfeit),
      turns: summarize(turns),
      firstSeatWinRate,
      endReasons,
      avgCardsPlayed: recordedSeatCount > 0 ? cardsPlayedTotal / recordedSeatCount : null,
      avgEnergySpent: recordedSeatCount > 0 ? energyTotal / recordedSeatCount : null,
      avgDamageDealt: recordedSeatCount > 0 ? damageTotal / recordedSeatCount : null,
      avgMulligans: recordedSeatCount > 0 ? mulligansTotal / recordedSeatCount : null,
      avgWinnerHp: winnerHpN > 0 ? winnerHpSum / winnerHpN : null,
      recordedSeatGames: seatGames.games,
      recordedSeatWins: seatGames.wins,
    },
    modes,
    versions,
    timeSeries,
    bucketMs,
    durationHistogram,
    roundsHistogram,
    hpRemainingHistogram,
    damageHistogram,
    endReasonByMode: modes.map(m => ({ mode: m.mode, ...m.endReasons })),
    surrenderRounds: [...surrenderRounds.entries()].sort((a, b) => a[0] - b[0]).map(([round, count]) => ({ round, count })),
    cards,
    drafts: {
      sessions: draftSessionIds.size,
      picks: totalDraftPicks,
      offers: totalDraftOffers,
      cards: draftCards,
      pairs,
    },
    statuses: statusEffects,
    cardPairs,
    insights,
  };
}

function topPairs(map: Map<string, number>, limit: number): Array<{ a: CardId; b: CardId; count: number }> {
  return [...map.entries()]
    .sort((x, y) => y[1] - x[1])
    .slice(0, limit)
    .map(([k, count]) => {
      const [a, b] = k.split('|') as [CardId, CardId];
      return { a, b, count };
    });
}

function topPairsFromPlayed(rows: Array<{ match_id: string; seat: number; card_id: string }>, limit: number): Array<{ a: CardId; b: CardId; count: number }> {
  const bySeat = new Map<string, Set<string>>();
  for (const r of rows) {
    const key = `${r.match_id}:${r.seat}`;
    const set = bySeat.get(key) ?? new Set<string>();
    set.add(r.card_id);
    bySeat.set(key, set);
  }
  const pairMap = new Map<string, number>();
  for (const set of bySeat.values()) {
    const arr = [...set].sort();
    for (let i = 0; i < arr.length; i++) {
      for (let j = i + 1; j < arr.length; j++) {
        const k = `${arr[i]}|${arr[j]}`;
        pairMap.set(k, (pairMap.get(k) ?? 0) + 1);
      }
    }
  }
  return topPairs(pairMap, limit);
}

function buildInsights(input: {
  cards: AnalyticsCardRow[];
  draftCards: AnalyticsDraftCardRow[];
  matches: number;
  firstSeatWinRate: number | null;
  endReasons: Record<MatchEndReason, number>;
  avgDurationMs: number | null;
  draftOffers: number;
  modes: AnalyticsSummaryPayload['modes'];
  versions: AnalyticsSummaryPayload['versions'];
}): AnalyticsSummaryPayload['insights'] {
  const out: AnalyticsSummaryPayload['insights'] = [];
  if (input.matches === 0) return out;
  const fmtPct = (v: number) => `${(v * 100).toFixed(1)}%`;
  const played = input.cards.filter(c => c.plays > 0);
  const unplayed = input.cards.filter(c => c.plays === 0);
  if (unplayed.length > 0) {
    out.push({
      tone: unplayed.length >= 10 ? 'warn' : 'info',
      title: `${unplayed.length} card${unplayed.length === 1 ? '' : 's'} never played`,
      detail: unplayed.slice(0, 8).map(c => c.name).join(', ') + (unplayed.length > 8 ? `, +${unplayed.length - 8} more` : ''),
    });
  }
  const least = [...played].sort((a, b) => a.plays - b.plays).slice(0, 3);
  if (least.length > 0) {
    out.push({
      tone: 'info',
      title: 'Least-played cards',
      detail: least.map(c => `${c.name} (${c.plays} plays, ${fmtPct(c.playShare)} share)`).join(' · '),
    });
  }
  const most = [...played].sort((a, b) => b.plays - a.plays).slice(0, 3);
  if (most.length > 0) {
    out.push({
      tone: 'info',
      title: 'Most-played cards',
      detail: most.map(c => `${c.name} (${c.plays} plays, ${fmtPct(c.playShare)} share)`).join(' · '),
    });
  }
  const sample = played.filter(c => c.winDelta !== null && c.plays >= Math.max(8, Math.floor(input.matches * 0.02)));
  if (sample.length > 0) {
    const best = [...sample].sort((a, b) => (b.winDelta ?? 0) - (a.winDelta ?? 0)).slice(0, 3);
    const worst = [...sample].sort((a, b) => (a.winDelta ?? 0) - (b.winDelta ?? 0)).slice(0, 3);
    out.push({
      tone: 'info',
      title: 'Highest win delta when played',
      detail: best.map(c => `${c.name} (${fmtPct(c.winRateWith ?? 0)} vs ${fmtPct(c.winRateWithout ?? 0)} without, Δ ${fmtPct(c.winDelta ?? 0)})`).join(' · '),
    });
    out.push({
      tone: 'warn',
      title: 'Lowest win delta when played',
      detail: worst.map(c => `${c.name} (${fmtPct(c.winRateWith ?? 0)} vs ${fmtPct(c.winRateWithout ?? 0)} without, Δ ${fmtPct(c.winDelta ?? 0)})`).join(' · '),
    });
  }
  const drafted = input.draftCards.filter(c => c.offers >= Math.max(5, Math.floor(input.draftOffers * 0.02)));
  if (drafted.length > 0) {
    const contested = [...drafted].sort((a, b) => (b.pickRate ?? 0) - (a.pickRate ?? 0)).slice(0, 3);
    const ignored = [...drafted].sort((a, b) => (a.pickRate ?? 0) - (b.pickRate ?? 0)).slice(0, 3);
    out.push({
      tone: 'info',
      title: 'Most-picked draft cards',
      detail: contested.map(c => `${c.name} (${fmtPct(c.pickRate ?? 0)} of offers)`).join(' · '),
    });
    out.push({
      tone: 'warn',
      title: 'Least-picked draft cards',
      detail: ignored.map(c => `${c.name} (${fmtPct(c.pickRate ?? 0)} of offers)`).join(' · '),
    });
  }
  if (input.firstSeatWinRate !== null && Math.abs(input.firstSeatWinRate - 0.5) > 0.05) {
    out.push({
      tone: input.firstSeatWinRate > 0.5 ? 'warn' : 'info',
      title: `Seat 0 wins ${fmtPct(input.firstSeatWinRate)} of matches`,
      detail: input.firstSeatWinRate > 0.5 ? 'Seat 0 (the first player) is winning above 50%.' : 'Seat 1 is winning above 50%.',
    });
  }
  const totalReasons = input.endReasons.hp + input.endReasons.surrender + input.endReasons.forfeit + input.endReasons.timeout;
  if (totalReasons > 0) {
    const nonHp = (input.endReasons.surrender + input.endReasons.forfeit + input.endReasons.timeout) / totalReasons;
    if (nonHp > 0.1) {
      out.push({
        tone: 'warn',
        title: `${fmtPct(nonHp)} of matches end without a lethal`,
        detail: `${input.endReasons.surrender} surrenders, ${input.endReasons.forfeit} forfeits, ${input.endReasons.timeout} timeouts, ${input.endReasons.hp} HP kills.`,
      });
    }
  }
  if (input.modes.length >= 2) {
    const sorted = [...input.modes].filter(m => m.matches >= 3).sort((a, b) => (b.duration.avg ?? 0) - (a.duration.avg ?? 0));
    if (sorted.length >= 2) {
      const longest = sorted[0]!;
      const shortest = sorted[sorted.length - 1]!;
      const diff = (longest.duration.avg ?? 0) - (shortest.duration.avg ?? 0);
      if (diff > 0 && longest.matches >= 5 && shortest.matches >= 5 && (shortest.duration.avg ?? 0) > 0 && diff / (shortest.duration.avg ?? 1) > 0.25) {
        out.push({
          tone: 'info',
          title: 'Match length differs by mode',
          detail: `${longest.mode} averages ${Math.round((longest.duration.avg ?? 0) / 1000)}s vs ${shortest.mode} ${Math.round((shortest.duration.avg ?? 0) / 1000)}s.`,
        });
      }
    }
  }
  return out;
}

/* ================= matches list / detail ================= */

export interface MatchListOptions {
  sort?: 'ended' | 'duration' | 'rounds';
  dir?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
  endReason?: string | null;
  seat?: 'bot' | 'human' | null;
}

interface MatchRowSql {
  id: string;
  started_at: number;
  ended_at: number;
  version: string;
  mode: GameMode;
  ruleset: AnalyticsRuleset;
  duration_ms: number;
  rounds: number;
  turns: number;
  end_reason: MatchEndReason;
  winner_seat: number;
  first_round: number;
  draft: number;
  seat_types: string;
  seats: string;
}

function rowToMatchRow(r: MatchRowSql): AnalyticsMatchRow {
  let seatTypes: AnalyticsSeatType[] = ['human', 'human'];
  let seats: AnalyticsSeatSummary[] = [];
  try {
    seatTypes = JSON.parse(r.seat_types) as AnalyticsSeatType[];
    seats = JSON.parse(r.seats) as AnalyticsSeatSummary[];
  } catch {
    // defaults
  }
  const recorded = seats.filter(s => s.recorded);
  return {
    id: r.id,
    startedAt: r.started_at,
    endedAt: r.ended_at,
    version: r.version,
    mode: r.mode,
    ruleset: r.ruleset,
    durationMs: r.duration_ms,
    rounds: r.rounds,
    turns: r.turns,
    endReason: r.end_reason,
    winnerSeat: r.winner_seat >= 0 ? r.winner_seat : null,
    seatTypes,
    draft: r.draft === 1,
    hp: [seats[0]?.hp ?? 0, seats[1]?.hp ?? 0],
    cardsPlayed: recorded.reduce((s, x) => s + x.cardsPlayed, 0),
    damageDealt: recorded.reduce((s, x) => s + x.damageDealt, 0),
  };
}

export function listAnalyticsMatches(db: DatabaseSync, raw: RawFilter, opts: MatchListOptions = {}): AnalyticsMatchesPayload {
  const filters = parseFilters(raw);
  const where = filterSql(filters);
  const clauses = [where.sql];
  const params = [...where.params];
  if (opts.endReason === 'hp' || opts.endReason === 'surrender' || opts.endReason === 'forfeit' || opts.endReason === 'timeout') {
    clauses.push('m.end_reason = ?');
    params.push(opts.endReason);
  }
  if (opts.seat === 'bot' || opts.seat === 'human') {
    const seatType = opts.seat === 'bot' ? 'bot' : 'human';
    clauses.push("(json_extract(m.seat_types, '$[0]') = ? OR json_extract(m.seat_types, '$[1]') = ?)");
    params.push(seatType, seatType);
  }
  const sortCol = opts.sort === 'rounds' ? 'm.rounds' : opts.sort === 'duration' ? 'm.duration_ms' : 'm.ended_at';
  const dir = opts.dir === 'asc' ? 'ASC' : 'DESC';
  const pageSize = Math.max(1, Math.min(100, opts.pageSize ?? 25));
  const requestedPage = Math.max(1, Math.floor(opts.page ?? 1));
  const totalRow = db
    .prepare(`SELECT COUNT(*) AS n FROM analytics_matches m WHERE ${clauses.join(' AND ')}`)
    .get(...params) as { n: number };
  const maxPage = Math.max(1, Math.ceil(totalRow.n / pageSize));
  const page = Math.min(requestedPage, maxPage);
  const rows = db
    .prepare(
      `SELECT m.id, m.started_at, m.ended_at, m.version, m.mode, m.ruleset, m.duration_ms, m.rounds, m.turns, m.end_reason,
              m.winner_seat, m.first_round, m.draft, m.seat_types, m.seats
       FROM analytics_matches m WHERE ${clauses.join(' AND ')}
       ORDER BY ${sortCol} ${dir}, m.id ASC LIMIT ? OFFSET ?`,
    )
    .all(...params, pageSize, (page - 1) * pageSize) as unknown as MatchRowSql[];
  return { total: totalRow.n, page, pageSize, matches: rows.map(rowToMatchRow) };
}

export interface AnalyticsExportPayload {
  exportedAt: string;
  filters: AnalyticsFilters & { timeline: boolean };
  counts: { matches: number; plays: number; draftPicks: number; timeline?: number };
  truncated: { matches: boolean; plays: boolean; draftPicks: boolean; timeline?: boolean };
  matches: Array<Record<string, unknown>>;
  plays: Array<Record<string, unknown>>;
  draftPicks: Array<Record<string, unknown>>;
  timeline?: Array<Record<string, unknown>>;
}

function parseStoredJson(value: unknown, fallback: unknown): unknown {
  if (typeof value !== 'string') return fallback;
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return value;
  }
}

/** Full filtered analytics dump for the admin JSON download. */
export function getAnalyticsExport(db: DatabaseSync, raw: RawFilter, includeTimeline = false): AnalyticsExportPayload {
  const filters = parseFilters(raw);
  const where = filterSql(filters);
  const matchRows = db
    .prepare(
      `SELECT m.id, m.started_at AS startedAt, m.ended_at AS endedAt, m.version, m.mode, m.ruleset,
              m.duration_ms AS durationMs, m.rounds, m.turns, m.end_reason AS endReason,
              m.winner_seat AS winnerSeat, m.first_round AS firstRound, m.draft,
              m.seat_types AS seatTypes, m.seats, m.summary, m.timeline_truncated AS timelineTruncated,
              m.schema_version AS schemaVersion
       FROM analytics_matches m WHERE ${where.sql} ORDER BY m.ended_at ASC LIMIT ?`,
    )
    .all(...where.params, MAX_EXPORT_MATCHES + 1) as unknown as Array<Record<string, unknown>>;
  const matchesTruncated = matchRows.length > MAX_EXPORT_MATCHES;
  const matches = matchRows.slice(0, MAX_EXPORT_MATCHES).map(row => ({
    ...row,
    seatTypes: parseStoredJson(row.seatTypes, row.seatTypes),
    seats: parseStoredJson(row.seats, row.seats),
    summary: parseStoredJson(row.summary, row.summary),
  }));

  const playRows = db
    .prepare(
      `SELECT p.match_id AS matchId, p.round, p.seat, p.card_id AS cardId, p.card_type AS cardType,
              p.cost, p.damage, p.absorbed, p.self_damage AS selfDamage, p.ward, p.healed, p.drawn,
              p.vuln, p.weak, p.strength, p.other
       FROM analytics_plays p JOIN analytics_matches m ON m.id = p.match_id
       WHERE ${where.sql} ORDER BY p.match_id, p.id LIMIT ?`,
    )
    .all(...where.params, MAX_EXPORT_PLAYS + 1) as unknown as Array<Record<string, unknown>>;
  const playsTruncated = playRows.length > MAX_EXPORT_PLAYS;
  const plays = playRows.slice(0, MAX_EXPORT_PLAYS).map(row => ({ ...row, other: parseStoredJson(row.other, row.other) }));

  let draftPicks: Array<Record<string, unknown>> = [];
  let draftPicksTruncated = false;
  if (!filters.mode || filters.mode === 'drafts') {
    const dWhere = draftFilterSql(filters);
    const draftRows = db
      .prepare(
        `SELECT d.draft_id AS draftId, d.seat, d.round, d.offer, d.picks, d.at_ms AS atMs, d.version
         FROM analytics_draft_picks d WHERE ${dWhere.sql} ORDER BY d.at_ms ASC, d.id ASC LIMIT ?`,
      )
      .all(...dWhere.params, MAX_EXPORT_DRAFT_PICKS + 1) as unknown as Array<Record<string, unknown>>;
    draftPicksTruncated = draftRows.length > MAX_EXPORT_DRAFT_PICKS;
    draftPicks = draftRows.slice(0, MAX_EXPORT_DRAFT_PICKS).map(row => ({
      ...row,
      offer: parseStoredJson(row.offer, row.offer),
      picks: parseStoredJson(row.picks, row.picks),
    }));
  }

  const payload: AnalyticsExportPayload = {
    exportedAt: new Date().toISOString(),
    filters: { ...filters, timeline: includeTimeline },
    counts: { matches: matches.length, plays: plays.length, draftPicks: draftPicks.length },
    truncated: { matches: matchesTruncated, plays: playsTruncated, draftPicks: draftPicksTruncated },
    matches,
    plays,
    draftPicks,
  };

  if (includeTimeline) {
    const timelineRows = db
      .prepare(
        `SELECT t.match_id AS matchId, t.seq, t.round, t.seat, t.kind, t.card_id AS cardId, t.data, t.at_ms AS atMs
         FROM analytics_timeline t JOIN analytics_matches m ON m.id = t.match_id
         WHERE ${where.sql} ORDER BY t.match_id, t.seq LIMIT ?`,
      )
      .all(...where.params, MAX_EXPORT_TIMELINE + 1) as unknown as Array<Record<string, unknown>>;
    const timelineTruncated = timelineRows.length > MAX_EXPORT_TIMELINE;
    const timeline = timelineRows.slice(0, MAX_EXPORT_TIMELINE).map(row => ({ ...row, data: parseStoredJson(row.data, row.data) }));
    payload.counts.timeline = timeline.length;
    payload.truncated.timeline = timelineTruncated;
    payload.timeline = timeline;
  }

  return payload;
}

export function getAnalyticsMatchDetail(db: DatabaseSync, id: string): AnalyticsMatchDetail | null {
  const row = db
    .prepare(
      `SELECT id, started_at, ended_at, version, mode, ruleset, duration_ms, rounds, turns, end_reason, winner_seat,
              first_round, draft, seat_types, seats, summary, timeline_truncated, schema_version
       FROM analytics_matches WHERE id = ?`,
    )
    .get(id) as (MatchRowSql & { summary: string; timeline_truncated: number; schema_version: number }) | undefined;
  if (!row) return null;
  const base = rowToMatchRow(row);
  let seats: AnalyticsSeatSummary[] = [];
  let statuses: Record<string, number> = {};
  try {
    seats = JSON.parse(row.seats) as AnalyticsSeatSummary[];
  } catch {
    // ignore
  }
  try {
    statuses = (JSON.parse(row.summary) as { statuses?: Record<string, number> }).statuses ?? {};
  } catch {
    // ignore
  }
  const timeline = db
    .prepare(
      `SELECT seq, round, seat, kind, card_id, data, at_ms FROM analytics_timeline WHERE match_id = ? ORDER BY seq ASC`,
    )
    .all(id) as unknown as Array<{ seq: number; round: number; seat: number; kind: string; card_id: string | null; data: string; at_ms: number }>;
  const plays = db
    .prepare(
      `SELECT round, seat, card_id, cost, damage, absorbed, self_damage, ward, healed, drawn, vuln, weak, strength, other
       FROM analytics_plays WHERE match_id = ? ORDER BY id ASC`,
    )
    .all(id) as unknown as Array<{
    round: number;
    seat: number;
    card_id: string;
    cost: number;
    damage: number;
    absorbed: number;
    self_damage: number;
    ward: number;
    healed: number;
    drawn: number;
    vuln: number;
    weak: number;
    strength: number;
    other: string;
  }>;
  return {
    match: {
      ...base,
      seats,
      statuses,
      timelineTruncated: row.timeline_truncated === 1,
      schemaVersion: row.schema_version,
    },
    timeline: timeline.map(t => {
      const parsed = parseStoredJson(t.data, {});
      return {
        seq: t.seq,
        round: t.round,
        seat: t.seat,
        kind: t.kind,
        cardId: t.card_id,
        atMs: t.at_ms,
        data: parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {},
      };
    }),
    plays: plays.map(p => ({
      round: p.round,
      seat: p.seat,
      cardId: p.card_id,
      cost: p.cost,
      damage: p.damage,
      absorbed: p.absorbed,
      selfDamage: p.self_damage,
      ward: p.ward,
      healed: p.healed,
      drawn: p.drawn,
      vuln: p.vuln,
      weak: p.weak,
      strength: p.strength,
      bot: false,
    })),
  };
}
