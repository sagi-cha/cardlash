import type { DatabaseSync } from 'node:sqlite';

import type { AnalyticsTimelineEntry } from '../shared/analytics';
import { isClassId } from '../shared/classes';
import type { MatchHistoryEntry, ReplayActionEntry, ReplayPayload, ReplaySeat } from '../shared/competitive';
import { isGameMode } from '../shared/modes';
import { anonymizeReplayState, isGameState, isReplayActionEntry, parseReplayInitial } from '../shared/replayRunner';
import type { ClassId, GameMode, GameState, MatchEndReason, PlayerIndex } from '../shared/types';

/**
 * Anonymous match replays: the game log is stored without user ids or names.
 * Ownership lives in replay_owners, so deleting an account drops the mapping
 * and leaves the anonymous replay intact. Share links resolve a replay by
 * match id for anyone; seat names are filled in from ownership when present.
 */

/** What a replay stores about one seat: class and bot flag, never identity. */
export interface ReplaySeatDescriptor {
  classId: ClassId | null;
  isBot: boolean;
}

interface ReplayOwnerInput {
  userId: string;
  seat: PlayerIndex;
}

export interface ReplayRecordInput {
  matchId: string;
  mode: GameMode;
  version: string;
  startedAt: number;
  endedAt: number;
  seed: number;
  firstSeat: PlayerIndex;
  seats: [ReplaySeatDescriptor, ReplaySeatDescriptor];
  /** The analytics timeline format, used for event labels. */
  timeline: AnalyticsTimelineEntry[];
  /** Exact replay: the match's initial engine state. Stored only when valid. */
  initialState?: GameState | null;
  /** Exact replay: the engine action log, stored only together with an initial state. */
  actions?: readonly ReplayActionEntry[] | null;
  winner: PlayerIndex | null;
  reason: MatchEndReason;
  /** Accounts that played this match; the only place user ids are written. */
  owners?: readonly ReplayOwnerInput[];
}

/* ================= recording ================= */

/**
 * Store a finished match as an anonymous replay plus its ownership rows.
 * Replays are immutable: recording the same match id again keeps the first log.
 */
export function recordReplay(db: DatabaseSync, input: ReplayRecordInput): void {
  // Never store a half-usable exact replay: actions only count with a valid initial
  // state. Display names are stripped so the log stays anonymous.
  const validInitial = input.initialState && isGameState(input.initialState) ? input.initialState : null;
  const initialState = validInitial ? anonymizeReplayState(validInitial) : null;
  const actions = initialState && input.actions ? input.actions.filter(isReplayActionEntry) : null;
  let inTransaction = false;
  try {
    db.exec('BEGIN IMMEDIATE');
    inTransaction = true;
    db.prepare(
      `INSERT OR IGNORE INTO replays
         (match_id, mode, version, started_at, ended_at, seed, first_seat, seats_json, timeline_json,
          initial_state_json, actions_json, winner, reason)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      input.matchId,
      input.mode,
      input.version,
      input.startedAt,
      input.endedAt,
      input.seed >>> 0,
      input.firstSeat,
      JSON.stringify(input.seats),
      JSON.stringify(input.timeline),
      initialState ? JSON.stringify(initialState) : null,
      actions ? JSON.stringify(actions) : null,
      input.winner,
      input.reason,
    );
    for (const owner of input.owners ?? []) {
      addReplayOwner(db, owner.userId, input.matchId, owner.seat, input.endedAt);
    }
    db.exec('COMMIT');
    inTransaction = false;
  } catch (err) {
    if (inTransaction) db.exec('ROLLBACK');
    throw err;
  }
}

/** Map an account to a replay seat. Never touches the replay log itself. */
export function addReplayOwner(
  db: DatabaseSync,
  userId: string,
  matchId: string,
  seat: PlayerIndex,
  createdAt = Date.now(),
): void {
  db.prepare('INSERT OR IGNORE INTO replay_owners (user_id, match_id, seat, created_at) VALUES (?, ?, ?, ?)').run(
    userId,
    matchId,
    seat,
    createdAt,
  );
}

/** Drop every replay owned by an account (account deletion). The replays stay anonymous. */
export function deleteReplayOwners(db: DatabaseSync, userId: string): number {
  const info = db.prepare('DELETE FROM replay_owners WHERE user_id = ?').run(userId);
  return Number(info.changes);
}

/* ================= queries ================= */

interface ReplayRow {
  match_id: string;
  mode: string;
  version: string;
  started_at: number;
  ended_at: number;
  seed: number;
  first_seat: number;
  seats_json: string;
  timeline_json: string;
  initial_state_json: string | null;
  actions_json: string | null;
  winner: number | null;
  reason: string;
}

function seatIndex(value: number | null): PlayerIndex | null {
  return value === 0 || value === 1 ? value : null;
}

function emptySeat(): ReplaySeatDescriptor {
  return { classId: null, isBot: false };
}

function parseSeat(value: unknown): ReplaySeatDescriptor {
  if (!value || typeof value !== 'object') return emptySeat();
  const record = value as Record<string, unknown>;
  return {
    classId: isClassId(record.classId) ? record.classId : null,
    isBot: record.isBot === true,
  };
}

function parseSeats(raw: string): [ReplaySeatDescriptor, ReplaySeatDescriptor] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [emptySeat(), emptySeat()];
  }
  if (!Array.isArray(parsed)) return [emptySeat(), emptySeat()];
  return [parseSeat(parsed[0]), parseSeat(parsed[1])];
}

function parseTimeline(raw: string): AnalyticsTimelineEntry[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((entry): entry is AnalyticsTimelineEntry => {
    if (!entry || typeof entry !== 'object') return false;
    const e = entry as Record<string, unknown>;
    return (
      typeof e.seq === 'number' &&
      typeof e.round === 'number' &&
      typeof e.seat === 'number' &&
      typeof e.kind === 'string' &&
      (e.cardId === null || typeof e.cardId === 'string') &&
      typeof e.atMs === 'number' &&
      !!e.data &&
      typeof e.data === 'object'
    );
  });
}

function parseActions(raw: string | null): ReplayActionEntry[] | null {
  if (raw === null) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(parsed)) return null;
  return parsed.filter(isReplayActionEntry);
}

/** One replay by match id for any viewer (share links need no ownership). */
export function getReplay(db: DatabaseSync, matchId: string): ReplayPayload | null {
  const row = db
    .prepare(
      `SELECT match_id, mode, version, started_at, ended_at, seed, first_seat, seats_json, timeline_json,
              initial_state_json, actions_json, winner, reason
       FROM replays WHERE match_id = ?`,
    )
    .get(matchId) as ReplayRow | undefined;
  if (!row) return null;
  // A row with an unknown mode cannot be rendered; treat it as unavailable.
  if (!isGameMode(row.mode)) return null;
  const initialState = parseReplayInitial(row.initial_state_json);
  // The exact log is only meaningful together with its initial state.
  const actions = initialState ? parseActions(row.actions_json) : null;

  const descriptors = parseSeats(row.seats_json);
  const names = new Map<number, string>();
  const owners = db
    .prepare(
      `SELECT o.seat AS seat, u.name AS name
       FROM replay_owners o
       LEFT JOIN user u ON u.id = o.user_id
       WHERE o.match_id = ?`,
    )
    .all(matchId) as unknown as Array<{ seat: number; name: string | null }>;
  for (const owner of owners) {
    if (owner.name) names.set(owner.seat, owner.name);
  }

  const seatPayload = (seat: PlayerIndex): ReplaySeat => ({
    name: names.get(seat) ?? `Player ${seat + 1}`,
    classId: descriptors[seat].classId,
    isBot: descriptors[seat].isBot,
  });

  return {
    matchId: row.match_id,
    mode: row.mode,
    version: typeof row.version === 'string' && row.version !== '' ? row.version : 'unknown',
    startedAt: row.started_at,
    endedAt: row.ended_at,
    seed: row.seed,
    firstSeat: seatIndex(row.first_seat) ?? 0,
    seats: [seatPayload(0), seatPayload(1)],
    timeline: parseTimeline(row.timeline_json),
    initialState,
    actions,
    result: {
      winner: seatIndex(row.winner),
      reason: row.reason as MatchEndReason,
    },
  };
}

interface HistoryRow {
  matchId: string;
  mode: string;
  endedAt: number;
  winner: number | null;
  seat: number;
  opponent: string | null;
  seatsJson: string;
  ratingDelta: number | null;
}

/** Match-history entries for the replays an account owns, newest first. */
export function listMatchHistory(db: DatabaseSync, userId: string, limit = 50): MatchHistoryEntry[] {
  const rows = db
    .prepare(
      `SELECT r.match_id AS matchId, r.mode AS mode, r.ended_at AS endedAt, r.winner AS winner,
              o.seat AS seat, opp.name AS opponent, r.seats_json AS seatsJson,
              rh.delta AS ratingDelta
       FROM replay_owners o
       JOIN replays r ON r.match_id = o.match_id
       LEFT JOIN replay_owners oo ON oo.match_id = o.match_id AND oo.seat <> o.seat
       LEFT JOIN user opp ON opp.id = oo.user_id
       LEFT JOIN rating_history rh ON rh.match_id = o.match_id AND rh.user_id = o.user_id
       WHERE o.user_id = ?
       ORDER BY r.ended_at DESC, r.match_id DESC
       LIMIT ?`,
    )
    .all(userId, limit) as unknown as HistoryRow[];

  return rows.map((row): MatchHistoryEntry => {
    const seat = seatIndex(row.seat) ?? 0;
    const opponentSeat: PlayerIndex = seat === 0 ? 1 : 0;
    const descriptors = parseSeats(row.seatsJson);
    const opponent = row.opponent ?? (descriptors[opponentSeat].isBot ? 'Bot' : `Player ${opponentSeat + 1}`);
    const winner = seatIndex(row.winner);
    return {
      matchId: row.matchId,
      mode: row.mode as GameMode,
      opponent,
      result: winner === null ? 'draw' : winner === seat ? 'win' : 'loss',
      endedAt: row.endedAt,
      ratingDelta: row.ratingDelta,
      replayId: row.matchId,
    };
  });
}
