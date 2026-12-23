import type { DatabaseSync } from 'node:sqlite';

import type { ClockSeconds } from '../shared/competitive';
import { isGameMode } from '../shared/modes';
import { isGameState } from '../shared/replayRunner';
import type { BotDifficulty } from '../shared/protocol';
import type { CardId, ClassId, GameMode, GameState, PlayerIndex } from '../shared/types';
import type { MatchClock } from './clock';
import type { SavedDeck } from './decks';
import type { MatchStats } from './stats';

/**
 * SQLite persistence for live matches: one row per match, rewritten after
 * every action, plus an append-only action trail for rebuild and audit.
 * Rows are deleted when the match ends, so the table only ever holds the
 * matches that are currently live.
 */

/** Bump when StoredMatch changes shape; older rows are dropped on restart. */
export const MATCH_RECORD_VERSION = 1;

export interface StoredSeat {
  token: string;
  name: string;
  userId: string | null;
  avatarUrl: string | null;
  isBot: boolean;
  classId: ClassId | null;
}

/** The draft phase without its runtime timer. */
export interface StoredDraft {
  seeds: number[];
  rounds: [number, number];
  decks: [CardId[], CardId[]];
  finished: [boolean, boolean];
  classes: [ClassId | null, ClassId | null];
  globalOrder: CardId[];
}

/**
 * Everything needed to resume a room after a restart. Runtime handles
 * (timeouts, intervals, socket connections) are rebuilt, never stored; the
 * clock keeps its epoch `runningSince` so downtime is charged to the active seat.
 */
export interface StoredMatch {
  version: number;
  matchId: string;
  roomCode: string;
  mode: GameMode;
  status: 'waiting' | 'playing' | 'over';
  startedAt: number;
  updatedAt: number;
  seats: [StoredSeat | null, StoredSeat | null];
  state: GameState | null;
  draft: StoredDraft | null;
  clockSeconds: ClockSeconds | null;
  clock: MatchClock | null;
  firstSeat: PlayerIndex;
  rematch: [boolean, boolean];
  botDifficulty: BotDifficulty | null;
  stats: [MatchStats, MatchStats];
  seq: number;
  paused: boolean;
  pausedRemainingMs: number | null;
  /** Turn-timer deadline for non-clocked matches. */
  deadline: number | null;
  /** UTC date key when this match is a daily attempt. */
  dailyDate: string | null;
  /** Saved custom decks for timed/ranked seats. */
  decks: [SavedDeck | null, SavedDeck | null];
  analyticsDraftId: string | null;
}

export interface MatchTrailEntry {
  seq: number;
  atMs: number;
  seat: PlayerIndex | null;
  kind: string;
  payload: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isPair(value: unknown): value is [unknown, unknown] {
  return Array.isArray(value) && value.length === 2;
}

/** Defensive parse of a stored record; rows from another schema version are ignored. */
export function parseStoredMatch(raw: string): StoredMatch | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(parsed)) return null;
  if (parsed.version !== MATCH_RECORD_VERSION) return null;
  if (typeof parsed.matchId !== 'string' || typeof parsed.roomCode !== 'string') return null;
  if (!isGameMode(parsed.mode)) return null;
  if (parsed.status !== 'waiting' && parsed.status !== 'playing' && parsed.status !== 'over') return null;
  if (typeof parsed.startedAt !== 'number' || typeof parsed.updatedAt !== 'number') return null;
  if (!isPair(parsed.seats)) return null;
  if (parsed.state !== null && !isGameState(parsed.state)) return null;
  if (parsed.draft !== null && !isRecord(parsed.draft)) return null;
  if (parsed.clock !== null && !isRecord(parsed.clock)) return null;
  if (!isPair(parsed.rematch) || !isPair(parsed.stats) || !isPair(parsed.decks)) return null;
  if (typeof parsed.seq !== 'number') return null;
  if (typeof parsed.paused !== 'boolean') return null;
  return parsed as unknown as StoredMatch;
}

export class MatchStore {
  private readonly upsert: ReturnType<DatabaseSync['prepare']>;
  private readonly appendTrail: ReturnType<DatabaseSync['prepare']>;
  private readonly deleteMatch: ReturnType<DatabaseSync['prepare']>;
  private readonly deleteTrail: ReturnType<DatabaseSync['prepare']>;
  private readonly deleteUserTrail: ReturnType<DatabaseSync['prepare']>;
  private readonly deleteUserMatches: ReturnType<DatabaseSync['prepare']>;
  private readonly selectAll: ReturnType<DatabaseSync['prepare']>;
  private readonly selectForUser: ReturnType<DatabaseSync['prepare']>;
  private readonly selectTrail: ReturnType<DatabaseSync['prepare']>;
  private readonly selectInitial: ReturnType<DatabaseSync['prepare']>;

  constructor(db: DatabaseSync) {
    this.upsert = db.prepare(
      `INSERT INTO live_matches
         (match_id, room_code, mode, status, seat0_user_id, seat1_user_id, started_at, updated_at, record_json, initial_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(match_id) DO UPDATE SET
         room_code = excluded.room_code,
         mode = excluded.mode,
         status = excluded.status,
         seat0_user_id = excluded.seat0_user_id,
         seat1_user_id = excluded.seat1_user_id,
         started_at = excluded.started_at,
         updated_at = excluded.updated_at,
         record_json = excluded.record_json,
         initial_json = COALESCE(live_matches.initial_json, excluded.initial_json)`,
    );
    this.appendTrail = db.prepare(
      `INSERT OR IGNORE INTO live_match_actions (match_id, seq, at_ms, seat, kind, payload_json)
       SELECT ?, COALESCE(MAX(seq), 0) + 1, ?, ?, ?, ? FROM live_match_actions WHERE match_id = ?`,
    );
    this.deleteMatch = db.prepare('DELETE FROM live_matches WHERE match_id = ?');
    this.deleteTrail = db.prepare('DELETE FROM live_match_actions WHERE match_id = ?');
    this.deleteUserTrail = db.prepare(
      `DELETE FROM live_match_actions
       WHERE match_id IN (SELECT match_id FROM live_matches WHERE seat0_user_id = ? OR seat1_user_id = ?)`,
    );
    this.deleteUserMatches = db.prepare('DELETE FROM live_matches WHERE seat0_user_id = ? OR seat1_user_id = ?');
    this.selectAll = db.prepare(
      "SELECT match_id, record_json, updated_at FROM live_matches WHERE status != 'over' ORDER BY updated_at ASC",
    );
    this.selectForUser = db.prepare(
      `SELECT record_json FROM live_matches WHERE seat0_user_id = ? AND status != 'over'
       UNION
       SELECT record_json FROM live_matches WHERE seat1_user_id = ? AND status != 'over'`,
    );
    this.selectTrail = db.prepare(
      'SELECT seq, at_ms, seat, kind, payload_json FROM live_match_actions WHERE match_id = ? ORDER BY seq ASC',
    );
    this.selectInitial = db.prepare('SELECT initial_json FROM live_matches WHERE match_id = ?');
  }

  /**
   * Rewrite the match row and (optionally) append one action to its trail.
   * `initial` is the state the match started from; only the first non-null
   * value is kept, so a later save (or a restart) never rewrites it.
   */
  save(record: StoredMatch, trail?: Omit<MatchTrailEntry, 'seq'>, initial?: GameState | null): void {
    this.upsert.run(
      record.matchId,
      record.roomCode,
      record.mode,
      record.status,
      record.seats[0]?.userId ?? null,
      record.seats[1]?.userId ?? null,
      record.startedAt,
      record.updatedAt,
      JSON.stringify(record),
      initial ? JSON.stringify(initial) : null,
    );
    if (trail) {
      this.appendTrail.run(
        record.matchId,
        trail.atMs,
        trail.seat,
        trail.kind,
        JSON.stringify(trail.payload),
        record.matchId,
      );
    }
  }

  /** Drop a match and its trail (match over, room closed or unreadable row). */
  delete(matchId: string): void {
    this.deleteTrail.run(matchId);
    this.deleteMatch.run(matchId);
  }

  /** Drop every live match and trail row this account sits in (account deletion). */
  deleteForUser(userId: string): void {
    this.deleteUserTrail.run(userId, userId);
    this.deleteUserMatches.run(userId, userId);
  }

  /** Every resumable match, oldest write first (restart rehydration). */
  loadAll(): StoredMatch[] {
    const rows = this.selectAll.all() as unknown as Array<{ match_id: string; record_json: string; updated_at: number }>;
    const records: StoredMatch[] = [];
    for (const row of rows) {
      const record = parseStoredMatch(row.record_json);
      // The column is written from the record but stays authoritative if they disagree.
      if (record) records.push({ ...record, updatedAt: row.updated_at });
      // Rows from another record version or corrupt writes are unrecoverable.
      else this.delete(row.match_id);
    }
    return records;
  }

  /** Live matches one account sits in, using the per-seat indexes. */
  activeForUser(userId: string): StoredMatch[] {
    const rows = this.selectForUser.all(userId, userId) as unknown as Array<{ record_json: string }>;
    return this.parseRows(rows);
  }

  /** The initial engine state of one match as stored JSON, or null when it was never captured. */
  initialJsonFor(matchId: string): string | null {
    const row = this.selectInitial.get(matchId) as { initial_json: string | null } | undefined;
    return row?.initial_json ?? null;
  }

  /** The append-only trail of one match, oldest first. A corrupt payload is skipped, never thrown. */
  trailFor(matchId: string): MatchTrailEntry[] {
    const rows = this.selectTrail.all(matchId) as unknown as Array<{
      seq: number;
      at_ms: number;
      seat: number | null;
      kind: string;
      payload_json: string;
    }>;
    const trail: MatchTrailEntry[] = [];
    for (const row of rows) {
      let payload: unknown;
      try {
        payload = JSON.parse(row.payload_json) as unknown;
      } catch {
        continue;
      }
      trail.push({
        seq: row.seq,
        atMs: row.at_ms,
        seat: row.seat === 0 || row.seat === 1 ? row.seat : null,
        kind: row.kind,
        payload,
      });
    }
    return trail;
  }

  private parseRows(rows: Array<{ record_json: string }>): StoredMatch[] {
    const records: StoredMatch[] = [];
    for (const row of rows) {
      const record = parseStoredMatch(row.record_json);
      if (record) records.push(record);
    }
    return records;
  }
}
