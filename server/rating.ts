import type { DatabaseSync } from 'node:sqlite';

import type { SeasonBadge, SeasonName, SeasonSummary } from '../shared/competitive';

import { BOT_EASY_USER_ID, BOT_USER_ID } from './bot';

/* ================= SEASONS ================= */

const SEASON_NAMES: readonly SeasonName[] = ['winter', 'spring', 'summer', 'fall'];

export function isSeasonName(value: unknown): value is SeasonName {
  return typeof value === 'string' && (SEASON_NAMES as readonly string[]).includes(value);
}

/** Anime-style quarters: Winter Jan-Mar, Spring Apr-Jun, Summer Jul-Sep, Fall Oct-Dec. */
export function seasonNameForQuarter(quarter: number): SeasonName {
  const name = SEASON_NAMES[quarter - 1];
  if (!name) throw new Error(`Invalid season quarter: ${quarter}`);
  return name;
}

/**
 * The season containing a timestamp. `startsAt` is inclusive and `endsAt` is
 * exclusive (the first instant of the next season).
 */
export function seasonFor(ts: number): SeasonSummary {
  const date = new Date(ts);
  const year = date.getUTCFullYear();
  const quarter = Math.floor(date.getUTCMonth() / 3) + 1;
  const name = seasonNameForQuarter(quarter);
  return {
    id: `${year}-${name}`,
    name,
    year,
    quarter,
    startsAt: Date.UTC(year, (quarter - 1) * 3, 1),
    endsAt: Date.UTC(year, quarter * 3, 1),
  };
}

export function currentSeason(now = Date.now()): SeasonSummary {
  return seasonFor(now);
}

export function parseSeasonKey(key: string): SeasonSummary | null {
  const match = /^(\d{4})-(winter|spring|summer|fall)$/.exec(key);
  if (!match) return null;
  const year = Number(match[1]);
  const name = match[2] as SeasonName;
  const quarter = SEASON_NAMES.indexOf(name) + 1;
  return {
    id: key,
    name,
    year,
    quarter,
    startsAt: Date.UTC(year, (quarter - 1) * 3, 1),
    endsAt: Date.UTC(year, quarter * 3, 1),
  };
}

export function nextSeason(season: SeasonSummary): SeasonSummary {
  return seasonFor(season.endsAt);
}

/** Chronological order for season keys; unparseable keys fall back to string order. */
export function compareSeasons(a: string, b: string): number {
  const left = parseSeasonKey(a);
  const right = parseSeasonKey(b);
  if (!left || !right) return a.localeCompare(b);
  return left.startsAt - right.startsAt;
}

/* ================= ELO ================= */

export const START_RATING = 1000;
export const FLOOR_RATING = 100;
/** Placement games per season use the larger K factor. */
export const PLACEMENT_GAMES = 10;
export const PLACEMENT_K = 100;
export const STANDARD_K = 50;

export function expectedScore(rating: number, opponentRating: number): number {
  return 1 / (1 + 10 ** ((opponentRating - rating) / 400));
}

export function kFactor(gamesPlayed: number): number {
  return gamesPlayed < PLACEMENT_GAMES ? PLACEMENT_K : STANDARD_K;
}

/** Raw Elo delta for one side of a match. */
export function eloDelta(
  rating: number,
  opponentRating: number,
  won: boolean,
  gamesPlayed: number,
): number {
  const expected = expectedScore(rating, opponentRating);
  const k = kFactor(gamesPlayed);
  return won ? Math.round(k * (1 - expected)) : -Math.round(k * expected);
}

/** Elo delta clamped to the rating floor; `delta` is the change actually applied. */
export function applyElo(
  rating: number,
  opponentRating: number,
  won: boolean,
  gamesPlayed: number,
): { rating: number; delta: number } {
  const next = Math.max(FLOOR_RATING, rating + eloDelta(rating, opponentRating, won, gamesPlayed));
  return { rating: next, delta: next - rating };
}

/* ================= SEASON RESETS ================= */

export type ResetKind = 'soft' | 'hard';

/** Jan 1 wipes the ladder; the other three seasons carry half of the distance from 1000. */
export function resetKindFor(season: SeasonSummary): ResetKind {
  return season.quarter === 1 ? 'hard' : 'soft';
}

export function softReset(rating: number): number {
  return Math.round(START_RATING + (rating - START_RATING) * 0.5);
}

export function resetRating(rating: number, kind: ResetKind): number {
  return kind === 'hard' ? START_RATING : softReset(rating);
}

/** Apply every season reset between an old season (exclusive) and the target (inclusive). */
function carryThroughResets(rating: number, fromSeason: string, target: SeasonSummary): number {
  let cursor = parseSeasonKey(fromSeason);
  if (!cursor) return rating;
  let value = rating;
  while (compareSeasons(cursor.id, target.id) < 0) {
    cursor = nextSeason(cursor);
    value = resetRating(value, resetKindFor(cursor));
  }
  return value;
}

/**
 * Latest rating per account from seasons before the target, carried forward
 * through every reset up to it. Accounts are identified by their most recent
 * prior row.
 */
function carriedRatings(db: DatabaseSync, target: SeasonSummary, userId?: string): Map<string, number> {
  const rows = (
    userId === undefined
      ? db.prepare('SELECT user_id, season, rating FROM ratings').all()
      : db.prepare('SELECT user_id, season, rating FROM ratings WHERE user_id = ?').all(userId)
  ) as unknown as Array<{ user_id: string; season: string; rating: number }>;
  const latest = new Map<string, { season: string; rating: number }>();
  for (const row of rows) {
    if (compareSeasons(row.season, target.id) >= 0) continue;
    const current = latest.get(row.user_id);
    if (!current || compareSeasons(current.season, row.season) < 0) {
      latest.set(row.user_id, { season: row.season, rating: row.rating });
    }
  }
  const carried = new Map<string, number>();
  for (const [account, row] of latest) {
    carried.set(account, carryThroughResets(row.rating, row.season, target));
  }
  return carried;
}

/* ================= STORED ROWS ================= */

export interface RatingRow {
  userId: string;
  season: string;
  rating: number;
  peak: number;
  wins: number;
  losses: number;
  games: number;
  updatedAt: number;
}

export interface SeasonMetaRow {
  season: string;
  resetDone: boolean;
  resetKind: ResetKind | null;
  awarded: boolean;
}

interface RatingDbRow {
  user_id: string;
  season: string;
  rating: number;
  peak: number;
  wins: number;
  losses: number;
  games: number;
  updated_at: number;
}

const RATING_COLUMNS = 'user_id, season, rating, peak, wins, losses, games, updated_at';

function toRatingRow(row: RatingDbRow): RatingRow {
  return {
    userId: row.user_id,
    season: row.season,
    rating: row.rating,
    peak: row.peak,
    wins: row.wins,
    losses: row.losses,
    games: row.games,
    updatedAt: row.updated_at,
  };
}

function toSeasonMetaRow(row: {
  season: string;
  reset_done: number;
  reset_kind: string | null;
  awarded: number;
}): SeasonMetaRow {
  return {
    season: row.season,
    resetDone: row.reset_done === 1,
    resetKind: row.reset_kind === 'soft' || row.reset_kind === 'hard' ? row.reset_kind : null,
    awarded: row.awarded === 1,
  };
}

export function getSeasonMeta(db: DatabaseSync, season: string): SeasonMetaRow | null {
  const row = db
    .prepare('SELECT season, reset_done, reset_kind, awarded FROM season_meta WHERE season = ?')
    .get(season) as { season: string; reset_done: number; reset_kind: string | null; awarded: number } | undefined;
  return row ? toSeasonMetaRow(row) : null;
}

/**
 * Idempotently start a season: carry every account's rating forward through
 * the resets up to it (once), then finalize the season that just ended.
 */
export function ensureSeason(db: DatabaseSync, season: SeasonSummary, now = Date.now()): SeasonMetaRow {
  const existing = getSeasonMeta(db, season.id);
  if (!existing?.resetDone) {
    const kind = resetKindFor(season);
    const carried = carriedRatings(db, season);
    db.exec('BEGIN IMMEDIATE');
    try {
      const insert = db.prepare(
        `INSERT OR IGNORE INTO ratings (user_id, season, rating, peak, wins, losses, games, updated_at)
         VALUES (?, ?, ?, ?, 0, 0, 0, ?)`,
      );
      for (const [userId, rating] of carried) insert.run(userId, season.id, rating, rating, now);
      db.prepare(
        `INSERT INTO season_meta (season, reset_done, reset_kind, awarded) VALUES (?, 1, ?, 0)
         ON CONFLICT(season) DO UPDATE SET reset_done = 1, reset_kind = excluded.reset_kind`,
      ).run(season.id, kind);
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }
  const previous = seasonFor(season.startsAt - 1);
  const previousMeta = getSeasonMeta(db, previous.id);
  if (previousMeta && !previousMeta.awarded) awardSeasonBadges(db, previous, now);
  return getSeasonMeta(db, season.id) as SeasonMetaRow;
}

export function getRatingRow(db: DatabaseSync, userId: string, season: string): RatingRow | null {
  const row = db
    .prepare(`SELECT ${RATING_COLUMNS} FROM ratings WHERE user_id = ? AND season = ?`)
    .get(userId, season) as RatingDbRow | undefined;
  return row ? toRatingRow(row) : null;
}

/** The account's row for a season, creating it (at its carried rating or 1000) when missing. */
export function ensureRating(
  db: DatabaseSync,
  userId: string,
  season: SeasonSummary,
  now = Date.now(),
): RatingRow {
  ensureSeason(db, season, now);
  const existing = getRatingRow(db, userId, season.id);
  if (existing) return existing;
  const carried = carriedRatings(db, season, userId).get(userId) ?? START_RATING;
  db.prepare(
    `INSERT INTO ratings (user_id, season, rating, peak, wins, losses, games, updated_at)
     VALUES (?, ?, ?, ?, 0, 0, 0, ?)`,
  ).run(userId, season.id, carried, carried, now);
  return getRatingRow(db, userId, season.id) as RatingRow;
}

export function getCurrentRating(db: DatabaseSync, userId: string, now = Date.now()): RatingRow {
  return ensureRating(db, userId, seasonFor(now), now);
}

/** Best rating ever reached, across every season. */
export function getPeakRating(db: DatabaseSync, userId: string): number {
  const row = db.prepare('SELECT MAX(peak) AS peak FROM ratings WHERE user_id = ?').get(userId) as {
    peak: number | null;
  };
  return row.peak ?? START_RATING;
}

/** Current-season ladder placement (shared by ties), or null when unranked this season. */
export function getLadderRank(db: DatabaseSync, userId: string, season: string): number | null {
  const row = db
    .prepare(
      `SELECT rank FROM (
         SELECT user_id, RANK() OVER (ORDER BY rating DESC) AS rank
         FROM ratings
         WHERE season = ? AND games > 0 AND user_id != ? AND user_id != ?
       ) WHERE user_id = ?`,
    )
    .get(season, BOT_USER_ID, BOT_EASY_USER_ID, userId) as { rank: number } | undefined;
  return row?.rank ?? null;
}

/** Seasons the account actually played, oldest first (career W/L is their sum). */
export function getRatingHistory(db: DatabaseSync, userId: string): RatingRow[] {
  const rows = db
    .prepare(`SELECT ${RATING_COLUMNS} FROM ratings WHERE user_id = ? AND games > 0`)
    .all(userId) as unknown as RatingDbRow[];
  return rows.map(toRatingRow).sort((a, b) => compareSeasons(a.season, b.season));
}

export interface RatingLeaderboardRow {
  rank: number;
  userId: string;
  name: string;
  rating: number;
  peak: number;
  wins: number;
  losses: number;
  games: number;
}

/** Ranked ladder for one season, strongest first (bots never listed). */
export function getRatingLeaderboard(db: DatabaseSync, season: string, limit = 50): RatingLeaderboardRow[] {
  const rows = db
    .prepare(
      `SELECT RANK() OVER (ORDER BY r.rating DESC) AS rank,
              r.user_id AS userId, u.name AS name, r.rating, r.peak,
              r.wins, r.losses, r.games
       FROM ratings r
       JOIN user u ON u.id = r.user_id
       WHERE r.season = ? AND r.games > 0 AND r.user_id != ? AND r.user_id != ?
       ORDER BY r.rating DESC, u.name ASC
       LIMIT ?`,
    )
    .all(season, BOT_USER_ID, BOT_EASY_USER_ID, limit) as unknown as RatingLeaderboardRow[];
  return rows;
}

/* ================= RANKED MATCHES ================= */

export interface RankedMatchInput {
  matchId: string;
  winnerId: string;
  loserId: string;
  now?: number;
}

export interface RatingChange {
  userId: string;
  delta: number;
  rating: number;
  season: string;
}

/**
 * Apply one ranked result to both seats: Elo from their pre-match ratings,
 * per-season W/L/games, peak and rating history. Replaying a match id is a no-op.
 */
export function recordRankedMatch(db: DatabaseSync, input: RankedMatchInput): RatingChange[] {
  const now = input.now ?? Date.now();
  const season = seasonFor(now);
  const winner = ensureRating(db, input.winnerId, season, now);
  const loser = ensureRating(db, input.loserId, season, now);

  const recorded = db
    .prepare('SELECT user_id, season, delta, rating_after FROM rating_history WHERE match_id = ?')
    .all(input.matchId) as unknown as Array<{ user_id: string; season: string; delta: number; rating_after: number }>;
  if (recorded.length > 0) {
    const seatOrder = [input.winnerId, input.loserId];
    return recorded
      .sort((a, b) => seatOrder.indexOf(a.user_id) - seatOrder.indexOf(b.user_id))
      .map(row => ({
        userId: row.user_id,
        delta: row.delta,
        rating: row.rating_after,
        season: row.season,
      }));
  }

  const winnerChange = applyElo(winner.rating, loser.rating, true, winner.games);
  const loserChange = applyElo(loser.rating, winner.rating, false, loser.games);

  const update = db.prepare(
    `UPDATE ratings
     SET rating = ?, peak = MAX(peak, ?), wins = wins + ?, losses = losses + ?, games = games + 1, updated_at = ?
     WHERE user_id = ? AND season = ?`,
  );
  const insertHistory = db.prepare(
    `INSERT INTO rating_history (user_id, match_id, season, delta, rating_after, at_ms)
     VALUES (?, ?, ?, ?, ?, ?)`,
  );

  db.exec('BEGIN IMMEDIATE');
  try {
    update.run(winnerChange.rating, winnerChange.rating, 1, 0, now, input.winnerId, season.id);
    update.run(loserChange.rating, loserChange.rating, 0, 1, now, input.loserId, season.id);
    insertHistory.run(input.winnerId, input.matchId, season.id, winnerChange.delta, winnerChange.rating, now);
    insertHistory.run(input.loserId, input.matchId, season.id, loserChange.delta, loserChange.rating, now);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return [
    { userId: input.winnerId, delta: winnerChange.delta, rating: winnerChange.rating, season: season.id },
    { userId: input.loserId, delta: loserChange.delta, rating: loserChange.rating, season: season.id },
  ];
}

/* ================= SEASON BADGES ================= */

export interface BadgePlacement {
  label: string;
  rank: number | null;
  percentile: number;
}

/**
 * Badge for one final placement: an exact "#N" inside the top 1% (the ladder
 * leader always qualifies), otherwise "TOP N%" up to the top 10%, else nothing.
 */
export function badgePlacement(rank: number, total: number): BadgePlacement | null {
  if (rank < 1 || total < 1) return null;
  const percentile = Math.max(1, Math.ceil((rank / total) * 100));
  const exactCutoff = Math.max(1, Math.floor(total * 0.01));
  if (rank <= exactCutoff) return { label: `#${rank}`, rank, percentile };
  if (percentile <= 10) return { label: `TOP ${percentile}%`, rank: null, percentile };
  return null;
}

export interface SeasonBadgeAward {
  userId: string;
  season: string;
  label: string;
  rank: number | null;
  percentile: number;
  theme: SeasonName;
}

interface SeasonBadgeDbRow {
  user_id: string;
  season: string;
  label: string;
  rank: number | null;
  percentile: number;
  theme: string;
  awarded_at: number;
}

function toSeasonBadge(row: SeasonBadgeDbRow): SeasonBadge | null {
  if (!isSeasonName(row.theme)) return null;
  return {
    season: row.season,
    label: row.label,
    rank: row.rank,
    percentile: row.percentile,
    theme: row.theme,
    awardedAt: row.awarded_at,
  };
}

/** Every badge of an account, newest season first. */
export function getSeasonBadges(db: DatabaseSync, userId: string): SeasonBadge[] {
  const rows = db
    .prepare(
      `SELECT user_id, season, label, rank, percentile, theme, awarded_at
       FROM season_badges WHERE user_id = ?`,
    )
    .all(userId) as unknown as SeasonBadgeDbRow[];
  return rows
    .map(toSeasonBadge)
    .filter((badge): badge is SeasonBadge => badge !== null)
    .sort((a, b) => compareSeasons(b.season, a.season));
}

/**
 * Award a finished season's badges once, from its final standings. Returns the
 * stored awards (existing ones when the season was already awarded).
 */
export function awardSeasonBadges(db: DatabaseSync, season: SeasonSummary, now = Date.now()): SeasonBadgeAward[] {
  const meta = getSeasonMeta(db, season.id);
  if (meta?.awarded) {
    const rows = db
      .prepare('SELECT user_id, season, label, rank, percentile, theme FROM season_badges WHERE season = ?')
      .all(season.id) as unknown as Array<Omit<SeasonBadgeDbRow, 'awarded_at'>>;
    return rows
      .filter(row => isSeasonName(row.theme))
      .map(row => ({
        userId: row.user_id,
        season: row.season,
        label: row.label,
        rank: row.rank,
        percentile: row.percentile,
        theme: row.theme as SeasonName,
      }));
  }

  const standings = db
    .prepare(
      `SELECT user_id, RANK() OVER (ORDER BY rating DESC) AS rank, COUNT(*) OVER () AS total
       FROM ratings WHERE season = ? AND games > 0 AND user_id != ? AND user_id != ?
       ORDER BY rank ASC, user_id ASC`,
    )
    .all(season.id, BOT_USER_ID, BOT_EASY_USER_ID) as unknown as Array<{
    user_id: string;
    rank: number;
    total: number;
  }>;

  const awards: SeasonBadgeAward[] = [];
  for (const row of standings) {
    const placement = badgePlacement(row.rank, row.total);
    if (!placement) continue;
    awards.push({ userId: row.user_id, season: season.id, ...placement, theme: season.name });
  }

  db.exec('BEGIN IMMEDIATE');
  try {
    const insert = db.prepare(
      `INSERT OR IGNORE INTO season_badges (user_id, season, label, rank, percentile, theme, awarded_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const award of awards) {
      insert.run(award.userId, award.season, award.label, award.rank, award.percentile, award.theme, now);
    }
    db.prepare(
      `INSERT INTO season_meta (season, reset_done, reset_kind, awarded) VALUES (?, 0, NULL, 1)
       ON CONFLICT(season) DO UPDATE SET awarded = 1`,
    ).run(season.id);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return awards;
}
