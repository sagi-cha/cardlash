import type { DatabaseSync } from 'node:sqlite';

import { GAME_MODES, isGameMode } from '../shared/modes';
import type { GameEvent, GameMode } from '../shared/types';

import { BOT_EASY_USER_ID, BOT_USER_ID } from './bot';

/** Only wins are ranked; damage/games leaderboards were removed. */
export const LEADERBOARD_METRICS = ['wins'] as const;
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

export function emptyStats(): PlayerStats {
  return { gamesPlayed: 0, wins: 0, damageDealt: 0, damageBlocked: 0 };
}

export function emptyModeStats(): ModeStats {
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
  won: boolean;
  damageDealt: number;
  damageBlocked: number;
}

export function recordMatch(db: DatabaseSync, records: readonly MatchRecord[]): void {
  if (records.length === 0) return;
  const stmt = db.prepare(`
    INSERT INTO user_mode_stats (user_id, mode, games_played, wins, damage_dealt, damage_blocked)
    VALUES (?, ?, 1, ?, ?, ?)
    ON CONFLICT(user_id, mode) DO UPDATE SET
      games_played = games_played + 1,
      wins = wins + excluded.wins,
      damage_dealt = damage_dealt + excluded.damage_dealt,
      damage_blocked = damage_blocked + excluded.damage_blocked
  `);
  db.exec('BEGIN IMMEDIATE');
  try {
    for (const r of records) {
      stmt.run(r.userId, r.mode, r.won ? 1 : 0, r.damageDealt, r.damageBlocked);
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

/** Stats for one mode, or summed across all modes when `mode` is omitted. */
export function getUserStats(db: DatabaseSync, userId: string, mode?: GameMode): PlayerStats {
  if (mode) {
    const row = db
      .prepare(
        'SELECT games_played, wins, damage_dealt, damage_blocked FROM user_mode_stats WHERE user_id = ? AND mode = ?',
      )
      .get(userId, mode) as
      | { games_played: number; wins: number; damage_dealt: number; damage_blocked: number }
      | undefined;
    return {
      gamesPlayed: row?.games_played ?? 0,
      wins: row?.wins ?? 0,
      damageDealt: row?.damage_dealt ?? 0,
      damageBlocked: row?.damage_blocked ?? 0,
    };
  }
  const row = db
    .prepare(
      `SELECT COALESCE(SUM(games_played), 0) AS games_played, COALESCE(SUM(wins), 0) AS wins,
              COALESCE(SUM(damage_dealt), 0) AS damage_dealt, COALESCE(SUM(damage_blocked), 0) AS damage_blocked
       FROM user_mode_stats WHERE user_id = ?`,
    )
    .get(userId) as { games_played: number; wins: number; damage_dealt: number; damage_blocked: number };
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
    modes[row.mode] = stats;
    overall.gamesPlayed += stats.gamesPlayed;
    overall.wins += stats.wins;
    overall.damageDealt += stats.damageDealt;
    overall.damageBlocked += stats.damageBlocked;
  }
  return { overall, modes };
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

/** Wins-only leaderboard for one game mode. Ties share the same rank. */
export function getLeaderboard(db: DatabaseSync, mode: GameMode, limit = 50): LeaderboardRow[] {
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
       WHERE s.mode = ? AND s.games_played > 0
       ORDER BY s.wins DESC, s.games_played DESC, u.name ASC
       LIMIT ?`,
    )
    .all(mode, limit) as unknown as LeaderboardRow[];
  return rows;
}

export function getAvatarVersion(db: DatabaseSync, userId: string): number | null {
  const row = db.prepare('SELECT version FROM user_avatar WHERE user_id = ?').get(userId) as
    | { version: number }
    | undefined;
  return row?.version ?? null;
}

export function avatarUrlFor(db: DatabaseSync, userId: string): string | null {
  const version = getAvatarVersion(db, userId);
  return version == null ? null : `/api/avatar/${encodeURIComponent(userId)}?v=${version}`;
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

/** Wins total and wins-leaderboard placement in one mode (1 + players with more wins). */
export function getWinsRank(db: DatabaseSync, userId: string, mode: GameMode): { rank: number; wins: number } {
  const row = db
    .prepare('SELECT wins FROM user_mode_stats WHERE user_id = ? AND mode = ?')
    .get(userId, mode) as { wins: number } | undefined;
  const wins = row?.wins ?? 0;
  const better = db
    .prepare(
      `SELECT COUNT(*) AS n
       FROM user_mode_stats s
       JOIN user u ON u.id = s.user_id
       WHERE s.mode = ? AND s.games_played > 0 AND s.wins > ?`,
    )
    .get(mode, wins) as { n: number };
  return { rank: better.n + 1, wins };
}
