import type { DatabaseSync } from 'node:sqlite';

import { isClassId } from '../shared/classes';
import { GAME_MODES, isGameMode } from '../shared/modes';
import type { ClassId, GameEvent, GameMode, RulesetId } from '../shared/types';

import { BOT_EASY_USER_ID, BOT_USER_ID } from './bot';

/** Only wins are ranked; damage/games leaderboards were removed. */
const LEADERBOARD_METRICS = ['wins'] as const;
export type LeaderboardMetric = (typeof LEADERBOARD_METRICS)[number];

export function isLeaderboardMetric(value: unknown): value is LeaderboardMetric {
  return typeof value === 'string' && (LEADERBOARD_METRICS as readonly string[]).includes(value);
}

export { GAME_MODES, isGameMode };

export interface MatchStats {
  damageDealt: number;
  damageBlocked: number;
}

export interface PlayerStats {
  gamesPlayed: number;
  wins: number;
  damageDealt: number;
  damageBlocked: number;
}

/** Per-mode stats for a player, keyed by game mode. */
export type ModeStats = Record<GameMode, PlayerStats>;

function emptyStats(): PlayerStats {
  return { gamesPlayed: 0, wins: 0, damageDealt: 0, damageBlocked: 0 };
}

function emptyModeStats(): ModeStats {
  return {
    quicks: emptyStats(),
    duels: emptyStats(),
    drafts: emptyStats(),
  };
}

/** Fold authoritative match events into per-seat damage totals. */
export function accumulateEvents(stats: [MatchStats, MatchStats], events: readonly GameEvent[]): void {
  for (const ev of events) {
    switch (ev.type) {
      case 'hpLost':
        if (ev.source !== ev.target) stats[ev.source].damageDealt += ev.amount + ev.absorbed;
        break;
      case 'wardHit':
        stats[ev.target].damageBlocked += ev.absorbed;
        break;
      case 'poisonTicked':
        stats[ev.player === 0 ? 1 : 0].damageDealt += ev.amount;
        break;
      case 'asideTicked':
        if (ev.kind === 'curseTarget') stats[ev.player === 0 ? 1 : 0].damageDealt += ev.amount;
        break;
    }
  }
}

export interface MatchRecord {
  userId: string;
  /** Game mode the match was played in; stats and leaderboards are kept per mode. */
  mode: GameMode;
  /** Rules version the match was played under; stats are kept separate per ruleset. */
  ruleset: RulesetId;
  /** Class the player used, when the match had classes. */
  classId: ClassId | null;
  won: boolean;
  damageDealt: number;
  damageBlocked: number;
}

export function recordMatch(db: DatabaseSync, records: readonly MatchRecord[]): void {
  if (records.length === 0) return;
  const modeStmt = db.prepare(`
    INSERT INTO user_mode_stats (user_id, mode, ruleset, games_played, wins, damage_dealt, damage_blocked)
    VALUES (?, ?, ?, 1, ?, ?, ?)
    ON CONFLICT(user_id, mode, ruleset) DO UPDATE SET
      games_played = games_played + 1,
      wins = wins + excluded.wins,
      damage_dealt = damage_dealt + excluded.damage_dealt,
      damage_blocked = damage_blocked + excluded.damage_blocked
  `);
  const classStmt = db.prepare(`
    INSERT INTO user_class_stats (user_id, class_id, games_played, wins, damage_dealt, damage_blocked)
    VALUES (?, ?, 1, ?, ?, ?)
    ON CONFLICT(user_id, class_id) DO UPDATE SET
      games_played = games_played + 1,
      wins = wins + excluded.wins,
      damage_dealt = damage_dealt + excluded.damage_dealt,
      damage_blocked = damage_blocked + excluded.damage_blocked
  `);
  db.exec('BEGIN IMMEDIATE');
  try {
    for (const r of records) {
      const ruleset = r.ruleset ?? 'classic';
      modeStmt.run(r.userId, r.mode, ruleset, r.won ? 1 : 0, r.damageDealt, r.damageBlocked);
      if (r.classId) classStmt.run(r.userId, r.classId, r.won ? 1 : 0, r.damageDealt, r.damageBlocked);
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

/** Stats for one mode and/or ruleset, summed across everything omitted. */
export function getUserStats(db: DatabaseSync, userId: string, mode?: GameMode, ruleset?: RulesetId): PlayerStats {
  const row = db
    .prepare(
      `SELECT COALESCE(SUM(games_played), 0) AS games_played, COALESCE(SUM(wins), 0) AS wins,
              COALESCE(SUM(damage_dealt), 0) AS damage_dealt, COALESCE(SUM(damage_blocked), 0) AS damage_blocked
       FROM user_mode_stats
       WHERE user_id = ? AND (? IS NULL OR mode = ?) AND (? IS NULL OR ruleset = ?)`,
    )
    .get(userId, mode ?? null, mode ?? null, ruleset ?? null, ruleset ?? null) as {
    games_played: number;
    wins: number;
    damage_dealt: number;
    damage_blocked: number;
  };
  return {
    gamesPlayed: row.games_played,
    wins: row.wins,
    damageDealt: row.damage_dealt,
    damageBlocked: row.damage_blocked,
  };
}

/** Per-mode breakdown plus all-mode totals for a player (profile / account export). */
export function getUserModeStats(db: DatabaseSync, userId: string): { overall: PlayerStats; modes: ModeStats } {
  const modes = emptyModeStats();
  const rows = db
    .prepare('SELECT mode, games_played, wins, damage_dealt, damage_blocked FROM user_mode_stats WHERE user_id = ?')
    .all(userId) as unknown as Array<{
    mode: string;
    games_played: number;
    wins: number;
    damage_dealt: number;
    damage_blocked: number;
  }>;
  const overall = emptyStats();
  for (const row of rows) {
    if (!isGameMode(row.mode)) continue;
    const stats = {
      gamesPlayed: row.games_played,
      wins: row.wins,
      damageDealt: row.damage_dealt,
      damageBlocked: row.damage_blocked,
    };
    const mode = modes[row.mode];
    mode.gamesPlayed += stats.gamesPlayed;
    mode.wins += stats.wins;
    mode.damageDealt += stats.damageDealt;
    mode.damageBlocked += stats.damageBlocked;
    overall.gamesPlayed += stats.gamesPlayed;
    overall.wins += stats.wins;
    overall.damageDealt += stats.damageDealt;
    overall.damageBlocked += stats.damageBlocked;
  }
  return { overall, modes };
}

/** Totals per ruleset for the profile's side-by-side career cards. */
export function getUserRulesetStats(db: DatabaseSync, userId: string): Record<RulesetId, PlayerStats> {
  const out: Record<RulesetId, PlayerStats> = { classic: emptyStats(), experimental: emptyStats() };
  const rows = db
    .prepare(
      `SELECT ruleset, SUM(games_played) AS games_played, SUM(wins) AS wins,
              SUM(damage_dealt) AS damage_dealt, SUM(damage_blocked) AS damage_blocked
       FROM user_mode_stats WHERE user_id = ? GROUP BY ruleset`,
    )
    .all(userId) as unknown as Array<{
    ruleset: string;
    games_played: number;
    wins: number;
    damage_dealt: number;
    damage_blocked: number;
  }>;
  for (const row of rows) {
    if (row.ruleset !== 'classic' && row.ruleset !== 'experimental') continue;
    out[row.ruleset] = {
      gamesPlayed: row.games_played,
      wins: row.wins,
      damageDealt: row.damage_dealt,
      damageBlocked: row.damage_blocked,
    };
  }
  return out;
}

export interface ClassStats {
  classId: ClassId;
  gamesPlayed: number;
  wins: number;
  damageDealt: number;
  damageBlocked: number;
}

/** Per-class record for the profile widget, strongest record first. */
export function getUserClassStats(db: DatabaseSync, userId: string): ClassStats[] {
  const rows = db
    .prepare(
      `SELECT class_id, games_played, wins, damage_dealt, damage_blocked
       FROM user_class_stats WHERE user_id = ? ORDER BY wins DESC, games_played DESC, class_id ASC`,
    )
    .all(userId) as unknown as Array<{
    class_id: string;
    games_played: number;
    wins: number;
    damage_dealt: number;
    damage_blocked: number;
  }>;
  return rows
    .filter(row => isClassId(row.class_id))
    .map(row => ({
      classId: row.class_id as ClassId,
      gamesPlayed: row.games_played,
      wins: row.wins,
      damageDealt: row.damage_dealt,
      damageBlocked: row.damage_blocked,
    }));
}

export interface LeaderboardRow {
  userId: string;
  name: string;
  value: number;
  gamesPlayed: number;
  wins: number;
  damageDealt: number;
  damageBlocked: number;
  avatarVersion: number | null;
  rank: number;
}

/** Wins-only leaderboard for one game mode and ruleset. Ties share the same rank. */
export function getLeaderboard(db: DatabaseSync, mode: GameMode, ruleset: RulesetId, limit = 50): LeaderboardRow[] {
  const rows = db
    .prepare(
      `SELECT s.user_id AS userId, u.name AS name, s.wins AS value,
              s.games_played AS gamesPlayed, s.wins AS wins,
              s.damage_dealt AS damageDealt, s.damage_blocked AS damageBlocked,
              a.version AS avatarVersion,
              RANK() OVER (ORDER BY s.wins DESC) AS rank
       FROM user_mode_stats s
       JOIN user u ON u.id = s.user_id
       LEFT JOIN user_avatar a ON a.user_id = s.user_id
       WHERE s.mode = ? AND s.ruleset = ? AND s.games_played > 0
       ORDER BY s.wins DESC, s.games_played DESC, u.name ASC
       LIMIT ?`,
    )
    .all(mode, ruleset, limit) as unknown as LeaderboardRow[];
  return rows;
}

function getAvatarVersion(db: DatabaseSync, userId: string): number | null {
  const row = db.prepare('SELECT version FROM user_avatar WHERE user_id = ?').get(userId) as
    | { version: number }
    | undefined;
  return row?.version ?? null;
}

export function avatarUrlFor(db: DatabaseSync, userId: string): string | null {
  const version = getAvatarVersion(db, userId);
  return version == null ? null : `/api/avatar/${encodeURIComponent(userId)}?v=${version}`;
}

/** The class this account last chose, or null before it ever picked one. */
export function getActiveClass(db: DatabaseSync, userId: string): ClassId | null {
  const row = db.prepare('SELECT class_id FROM user_active_class WHERE user_id = ?').get(userId) as
    | { class_id: string }
    | undefined;
  return row && isClassId(row.class_id) ? row.class_id : null;
}

export function setActiveClass(db: DatabaseSync, userId: string, classId: ClassId): void {
  db.prepare(
    `INSERT INTO user_active_class (user_id, class_id) VALUES (?, ?)
     ON CONFLICT(user_id) DO UPDATE SET class_id = excluded.class_id`,
  ).run(userId, classId);
}

/** Account that opened the last match between this pair, or null for a first meeting. */
export function getSeatHistory(db: DatabaseSync, userA: string, userB: string): string | null {
  const row = db.prepare('SELECT first_user_id FROM seat_history WHERE user_a = ? AND user_b = ?').get(userA, userB) as
    | { first_user_id: string }
    | undefined;
  return row?.first_user_id ?? null;
}

export function recordSeatHistory(db: DatabaseSync, userA: string, userB: string, firstUserId: string): void {
  db.prepare(
    `INSERT INTO seat_history (user_a, user_b, first_user_id) VALUES (?, ?, ?)
     ON CONFLICT(user_a, user_b) DO UPDATE SET first_user_id = excluded.first_user_id`,
  ).run(userA, userB, firstUserId);
}

export function getAvatar(db: DatabaseSync, userId: string): { data: Uint8Array; version: number } | null {
  const row = db.prepare('SELECT data, version FROM user_avatar WHERE user_id = ?').get(userId) as
    | { data: Uint8Array; version: number }
    | undefined;
  return row ?? null;
}

export function saveAvatar(db: DatabaseSync, userId: string, data: Uint8Array): number {
  const next = (getAvatarVersion(db, userId) ?? 0) + 1;
  db.prepare(
    `INSERT INTO user_avatar (user_id, data, version, updated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, version = excluded.version, updated_at = excluded.updated_at`,
  ).run(userId, data, next, Date.now());
  return next;
}

export function getUserCount(db: DatabaseSync): number {
  const row = db
    .prepare('SELECT COUNT(*) AS n FROM user WHERE id != ? AND id != ?')
    .get(BOT_USER_ID, BOT_EASY_USER_ID) as { n: number };
  return row.n;
}

/** Wins total and wins-leaderboard placement in one mode and ruleset (1 + players with more wins). */
export function getWinsRank(
  db: DatabaseSync,
  userId: string,
  mode: GameMode,
  ruleset: RulesetId,
): { rank: number; wins: number } {
  const row = db
    .prepare('SELECT wins FROM user_mode_stats WHERE user_id = ? AND mode = ? AND ruleset = ?')
    .get(userId, mode, ruleset) as { wins: number } | undefined;
  const wins = row?.wins ?? 0;
  const better = db
    .prepare(
      `SELECT COUNT(*) AS n
       FROM user_mode_stats s
       JOIN user u ON u.id = s.user_id
       WHERE s.mode = ? AND s.ruleset = ? AND s.games_played > 0 AND s.wins > ?`,
    )
    .get(mode, ruleset, wins) as { n: number };
  return { rank: better.n + 1, wins };
}
