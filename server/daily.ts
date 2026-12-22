import type { DatabaseSync } from 'node:sqlite';

import { CLASS_IDS } from '../shared/classes';
import type { BotDifficulty } from '../shared/protocol';
import type { ClassId, GameMode } from '../shared/types';

/**
 * The daily challenge: one seeded standard match per UTC day against the hard
 * bot, identical for every player. Scores are kept per attempt and the board
 * shows each account's best attempt of the day, so the reset is implicit in the
 * date key (00:00 UTC).
 */

/** Standard full-pool mode the daily match is played in. */
export const DAILY_MODE: GameMode = 'duels';
export const DAILY_BOT_DIFFICULTY: BotDifficulty = 'hard';
export const DAILY_BOARD_SIZE = 10;

const MS_PER_DAY = 86_400_000;
const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export interface DailyConfig {
  /** UTC date key, e.g. "2026-12-22". */
  date: string;
  /** Whole days since the Unix epoch; drives the rotating class pair. */
  dayIndex: number;
  seed: number;
  /** The player's class first, the hard bot's second. */
  classes: [ClassId, ClassId];
  mode: GameMode;
  difficulty: BotDifficulty;
}

/** UTC date key ("YYYY-MM-DD") for a timestamp. */
export function utcDateKey(timestamp: number): string {
  return new Date(timestamp).toISOString().slice(0, 10);
}

/** Epoch milliseconds for a valid UTC date key, or null. */
function dateKeyToMs(date: string): number | null {
  const match = DATE_KEY_PATTERN.exec(date);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const ms = Date.UTC(year, month - 1, day);
  return new Date(ms).toISOString().slice(0, 10) === date ? ms : null;
}

/** FNV-1a of the salted date key: the same 32-bit seed on every server. */
function dailySeed(date: string): number {
  const text = `cardlash-daily:${date}`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * The shared daily configuration for a UTC date key. The player's class
 * rotates through the six classes by day index and the bot takes the next one.
 * Throws on an invalid date.
 */
export function getDailyConfig(date: string): DailyConfig {
  const ms = dateKeyToMs(date);
  if (ms === null) throw new Error(`Invalid UTC date key: ${date}`);
  const dayIndex = Math.floor(ms / MS_PER_DAY);
  return {
    date,
    dayIndex,
    seed: dailySeed(date),
    classes: [CLASS_IDS[dayIndex % CLASS_IDS.length], CLASS_IDS[(dayIndex + 1) % CLASS_IDS.length]],
    mode: DAILY_MODE,
    difficulty: DAILY_BOT_DIFFICULTY,
  };
}

/* ================= scoring ================= */

/** Authoritative result of one daily match attempt. */
export interface DailyMatchResult {
  won: boolean;
  /** Rounds survived (the engine's round counter when the match ended). */
  rounds: number;
  /** Damage the player dealt. */
  damage: number;
  /** The player's HP at match end. */
  hpLeft: number;
}

/** Win +100, +5 per round survived, +1 per damage dealt, +2 per HP left when won. */
export function scoreDailyAttempt(result: DailyMatchResult): number {
  return (
    (result.won ? 100 : 0) +
    result.rounds * 5 +
    result.damage +
    (result.won ? result.hpLeft * 2 : 0)
  );
}

/* ================= persistence and queries ================= */

export interface DailyAttemptInput extends DailyMatchResult {
  userId: string;
  /** UTC date key the attempt belongs to. */
  date: string;
  /** Defaults to the current time. */
  createdAt?: number;
}

export interface DailyAttempt {
  id: number;
  date: string;
  score: number;
  won: boolean;
  rounds: number;
  damage: number;
  hpLeft: number;
  createdAt: number;
}

interface DailyScoreRow {
  id: number;
  date: string;
  score: number;
  won: number;
  rounds: number;
  damage: number;
  hp_left: number;
  created_at: number;
}

function toAttempt(row: DailyScoreRow): DailyAttempt {
  return {
    id: row.id,
    date: row.date,
    score: row.score,
    won: row.won === 1,
    rounds: row.rounds,
    damage: row.damage,
    hpLeft: row.hp_left,
    createdAt: row.created_at,
  };
}

/** Record one finished daily attempt; returns the stored attempt with its score. */
export function recordDailyAttempt(db: DatabaseSync, input: DailyAttemptInput): DailyAttempt {
  const score = scoreDailyAttempt(input);
  const createdAt = input.createdAt ?? Date.now();
  const info = db
    .prepare(
      `INSERT INTO daily_scores (user_id, date, score, won, rounds, damage, hp_left, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(input.userId, input.date, score, input.won ? 1 : 0, input.rounds, input.damage, input.hpLeft, createdAt);
  return {
    id: Number(info.lastInsertRowid),
    date: input.date,
    score,
    won: input.won,
    rounds: input.rounds,
    damage: input.damage,
    hpLeft: input.hpLeft,
    createdAt,
  };
}

/** Best attempt and attempt count for one account on one day. */
export function getDailyBest(db: DatabaseSync, userId: string, date: string): { bestScore: number | null; attempts: number } {
  const row = db
    .prepare('SELECT MAX(score) AS best, COUNT(*) AS attempts FROM daily_scores WHERE user_id = ? AND date = ?')
    .get(userId, date) as { best: number | null; attempts: number };
  return { bestScore: row.best, attempts: row.attempts };
}

/** One account's attempts, newest first: one day when `date` is given, otherwise all days. */
export function listDailyAttempts(
  db: DatabaseSync,
  userId: string,
  opts: { date?: string; limit?: number } = {},
): DailyAttempt[] {
  const rows = db
    .prepare(
      `SELECT id, date, score, won, rounds, damage, hp_left, created_at
       FROM daily_scores
       WHERE user_id = ? AND (? IS NULL OR date = ?)
       ORDER BY date DESC, created_at DESC, id DESC
       LIMIT ?`,
    )
    .all(userId, opts.date ?? null, opts.date ?? null, opts.limit ?? 50) as unknown as DailyScoreRow[];
  return rows.map(toAttempt);
}

export interface DailyBoardEntry {
  rank: number;
  userId: string;
  name: string;
  avatarVersion: number | null;
  score: number;
  won: boolean;
  rounds: number;
  damage: number;
  hpLeft: number;
  createdAt: number;
  /** Attempts the account made that day. */
  attempts: number;
}

interface DailyBoardRow {
  rank: number;
  user_id: string;
  name: string;
  avatar_version: number | null;
  score: number;
  won: number;
  rounds: number;
  damage: number;
  hp_left: number;
  created_at: number;
  attempts: number;
}

/** The day's top-N board: one best attempt per account, highest score first, ties sharing a rank. */
export function getDailyBoard(db: DatabaseSync, date: string, limit = DAILY_BOARD_SIZE): DailyBoardEntry[] {
  const rows = db
    .prepare(
      `WITH ranked AS (
         SELECT id, user_id, score, won, rounds, damage, hp_left, created_at,
                COUNT(*) OVER (PARTITION BY user_id) AS attempts,
                ROW_NUMBER() OVER (
                  PARTITION BY user_id ORDER BY score DESC, created_at ASC, id ASC
                ) AS attempt_rank
         FROM daily_scores
         WHERE date = ?
       )
       SELECT RANK() OVER (ORDER BY r.score DESC) AS rank,
              r.user_id AS user_id, u.name AS name, a.version AS avatar_version,
              r.score AS score, r.won AS won, r.rounds AS rounds, r.damage AS damage,
              r.hp_left AS hp_left, r.created_at AS created_at, r.attempts AS attempts
       FROM ranked r
       JOIN user u ON u.id = r.user_id
       LEFT JOIN user_avatar a ON a.user_id = r.user_id
       WHERE r.attempt_rank = 1
       ORDER BY r.score DESC, r.created_at ASC, u.name ASC
       LIMIT ?`,
    )
    .all(date, limit) as unknown as DailyBoardRow[];
  return rows.map(row => ({
    rank: row.rank,
    userId: row.user_id,
    name: row.name,
    avatarVersion: row.avatar_version,
    score: row.score,
    won: row.won === 1,
    rounds: row.rounds,
    damage: row.damage,
    hpLeft: row.hp_left,
    createdAt: row.created_at,
    attempts: row.attempts,
  }));
}
