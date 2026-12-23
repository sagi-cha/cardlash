import type { DatabaseSync } from 'node:sqlite';

import type { MatchHistoryEntry } from '../shared/competitive';
import type { GameMode } from '../shared/types';
import { deleteUserDecks, getActiveDeckId, listDecks, type SavedDeck } from './decks';
import { deleteReplayOwners, listMatchHistory } from './replays';
import { listUserBugReports, type BugReportView } from './reports';
import {
  getActiveClass,
  getAvatar,
  getUserClassStats,
  getUserModeStats,
  getUserStats,
  type ClassStats,
  type ModeStats,
  type PlayerStats,
} from './stats';

interface SurveyExport {
  skipped: boolean;
  completedAt: number | null;
  q1: number | null;
  q2: number | null;
  q3: string | null;
  q4: string | null;
  q5: string | null;
  q6: string | null;
  q7: number | null;
  q8: string | null;
  q9: string | null;
  updatedAt: number;
}

interface CardIdeaExport {
  id: number;
  name: string | null;
  type: string | null;
  cost: number | null;
  description: string | null;
  functionality: string;
  icon: string | null;
  status: string;
  createdAt: number;
}

interface CardIdeaVoteExport {
  ideaId: number;
  value: number;
  createdAt: number;
}

interface RatingExport {
  season: string;
  rating: number;
  peak: number;
  wins: number;
  losses: number;
  games: number;
  updatedAt: number;
}

interface RatingHistoryExport {
  matchId: string;
  season: string;
  delta: number;
  ratingAfter: number;
  at: number;
}

interface SeasonBadgeExport {
  season: string;
  label: string;
  rank: number | null;
  percentile: number;
  theme: string;
  awardedAt: number;
}

interface DeckExport {
  id: string;
  name: string;
  classId: string;
  cards: SavedDeck['cards'];
  power: number;
  isPublic: boolean;
  createdAt: number;
  updatedAt: number;
}

interface DailyScoreExport {
  date: string;
  score: number;
  won: boolean;
  rounds: number;
  damage: number;
  hpLeft: number;
  createdAt: number;
}

interface ReplayOwnershipExport {
  matchId: string;
  seat: number;
  createdAt: number;
}

/** Browser session metadata, never the session token itself. */
interface SessionExport {
  createdAt: string;
  expiresAt: string;
  updatedAt: string;
  ipAddress: string | null;
  userAgent: string | null;
}

interface AccountExport {
  modeStats: ModeStats;
  exportedAt: string;
  account: {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    createdAt: string;
    updatedAt: string;
  };
  isAdmin: boolean;
  stats: PlayerStats;
  classStats: ClassStats[];
  activeClass: string | null;
  ratings: RatingExport[];
  ratingHistory: RatingHistoryExport[];
  seasonBadges: SeasonBadgeExport[];
  decks: DeckExport[];
  activeDeckId: string | null;
  dailyScores: DailyScoreExport[];
  replayOwnership: ReplayOwnershipExport[];
  matchHistory: MatchHistoryEntry[];
  sessions: SessionExport[];
  activeMatches: Array<{
    matchId: string;
    mode: GameMode;
    opponent: string;
    startedAt: number;
    clock: { yourMs: number; oppMs: number } | null;
  }>;
  seatHistory: { pairings: number; opened: number };
  seatHistoryRows: Array<{ userA: string; userB: string; firstUserId: string }>;
  survey: SurveyExport | null;
  avatar: string | null;
  cardIdeas: CardIdeaExport[];
  cardIdeaVotes: CardIdeaVoteExport[];
  bugReports: BugReportView[];
}

export function exportAccount(
  db: DatabaseSync,
  userId: string,
  activeMatches: AccountExport['activeMatches'] = [],
): AccountExport | null {
  const user = db
    .prepare('SELECT id, name, email, emailVerified, createdAt, updatedAt FROM user WHERE id = ?')
    .get(userId) as
    | { id: string; name: string; email: string; emailVerified: number | boolean; createdAt: string; updatedAt: string }
    | undefined;
  if (!user) return null;

  const survey = db
    .prepare(
      `SELECT skipped, completed_at AS completedAt, q1, q2, q3, q4, q5, q6, q7, q8, q9, updated_at AS updatedAt
       FROM user_survey WHERE user_id = ?`,
    )
    .get(userId) as
    | {
        skipped: number;
        completedAt: number | null;
        q1: number | null;
        q2: number | null;
        q3: string | null;
        q4: string | null;
        q5: string | null;
        q6: string | null;
        q7: number | null;
        q8: string | null;
        q9: string | null;
        updatedAt: number;
      }
    | undefined;

  const cardIdeas = db
    .prepare(
      `SELECT id, name, type, cost, description, functionality, icon, status, created_at AS createdAt
       FROM card_ideas WHERE user_id = ? ORDER BY id`,
    )
    .all(userId) as unknown as CardIdeaExport[];
  const cardIdeaVotes = db
    .prepare(
      `SELECT idea_id AS ideaId, value, created_at AS createdAt
       FROM card_idea_votes WHERE voter_key = ? ORDER BY idea_id`,
    )
    .all(`user:${userId}`) as unknown as CardIdeaVoteExport[];
  const avatar = getAvatar(db, userId);
  const bugReports = listUserBugReports(db, userId);
  const seatHistory = db
    .prepare(
      `SELECT COUNT(*) AS pairings,
              COALESCE(SUM(CASE WHEN first_user_id = ? THEN 1 ELSE 0 END), 0) AS opened
       FROM seat_history WHERE user_a = ? OR user_b = ?`,
    )
    .get(userId, userId, userId) as { pairings: number; opened: number };
  const seatHistoryRows = db
    .prepare(
      `SELECT user_a AS userA, user_b AS userB, first_user_id AS firstUserId
       FROM seat_history WHERE user_a = ? OR user_b = ? ORDER BY user_a, user_b`,
    )
    .all(userId, userId) as unknown as AccountExport['seatHistoryRows'];
  const isAdmin = db.prepare('SELECT 1 AS ok FROM user_admin WHERE user_id = ?').get(userId) !== undefined;
  const ratings = db
    .prepare(
      `SELECT season, rating, peak, wins, losses, games, updated_at AS updatedAt
       FROM ratings WHERE user_id = ? ORDER BY season ASC`,
    )
    .all(userId) as unknown as RatingExport[];
  const ratingHistory = db
    .prepare(
      `SELECT match_id AS matchId, season, delta, rating_after AS ratingAfter, at_ms AS at
       FROM rating_history WHERE user_id = ? ORDER BY at_ms ASC, match_id ASC`,
    )
    .all(userId) as unknown as RatingHistoryExport[];
  const seasonBadges = db
    .prepare(
      `SELECT season, label, rank, percentile, theme, awarded_at AS awardedAt
       FROM season_badges WHERE user_id = ? ORDER BY awarded_at ASC, season ASC`,
    )
    .all(userId) as unknown as SeasonBadgeExport[];
  const decks: DeckExport[] = listDecks(db, userId).map(deck => ({
    id: deck.id,
    name: deck.name,
    classId: deck.classId,
    cards: deck.cards,
    power: deck.power,
    isPublic: deck.isPublic,
    createdAt: deck.createdAt,
    updatedAt: deck.updatedAt,
  }));
  const activeDeckId = getActiveDeckId(db, userId);
  const dailyScores = (
    db
      .prepare(
        `SELECT date, score, won, rounds, damage, hp_left AS hpLeft, created_at AS createdAt
         FROM daily_scores WHERE user_id = ? ORDER BY date ASC, created_at ASC, id ASC`,
      )
      .all(userId) as unknown as Array<Omit<DailyScoreExport, 'won'> & { won: number }>
  ).map(row => ({ ...row, won: row.won === 1 }));
  const replayOwnership = db
    .prepare(
      `SELECT match_id AS matchId, seat, created_at AS createdAt
       FROM replay_owners WHERE user_id = ? ORDER BY created_at ASC, match_id ASC`,
    )
    .all(userId) as unknown as ReplayOwnershipExport[];
  const matchHistory = replayOwnership.length > 0 ? listMatchHistory(db, userId, replayOwnership.length) : [];
  const sessions = db
    .prepare(
      `SELECT createdAt, expiresAt, updatedAt, ipAddress, userAgent
       FROM session WHERE userId = ? ORDER BY createdAt ASC`,
    )
    .all(userId) as unknown as SessionExport[];

  return {
    exportedAt: new Date().toISOString(),
    account: {
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerified: Boolean(user.emailVerified),
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
    stats: getUserStats(db, userId),
    modeStats: getUserModeStats(db, userId).modes,
    classStats: getUserClassStats(db, userId),
    activeClass: getActiveClass(db, userId),
    isAdmin,
    ratings,
    ratingHistory,
    seasonBadges,
    decks,
    activeDeckId,
    dailyScores,
    replayOwnership,
    matchHistory,
    sessions,
    activeMatches,
    seatHistory,
    seatHistoryRows,
    survey: survey ? { ...survey, skipped: survey.skipped === 1 } : null,
    avatar: avatar ? `data:image/webp;base64,${Buffer.from(avatar.data).toString('base64')}` : null,
    cardIdeas,
    cardIdeaVotes,
    bugReports,
  };
}

export function deleteAccount(db: DatabaseSync, userId: string): boolean {
  const user = db.prepare('SELECT email FROM user WHERE id = ?').get(userId) as { email: string } | undefined;
  if (!user) return false;

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare('DELETE FROM session WHERE userId = ?').run(userId);
    db.prepare('DELETE FROM account WHERE userId = ?').run(userId);
    db.prepare('DELETE FROM verification WHERE identifier = ? OR value = ?').run(user.email, userId);
    db.prepare('DELETE FROM user_mode_stats WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM user_class_stats WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM user_avatar WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM user_active_class WHERE user_id = ?').run(userId);
    deleteUserDecks(db, userId);
    deleteReplayOwners(db, userId);
    db.prepare('DELETE FROM ratings WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM rating_history WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM season_badges WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM daily_scores WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM seat_history WHERE user_a = ? OR user_b = ?').run(userId, userId);
    db.prepare('DELETE FROM user_survey WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM card_idea_votes WHERE voter_key = ?').run(`user:${userId}`);
    db.prepare('DELETE FROM card_idea_votes WHERE idea_id IN (SELECT id FROM card_ideas WHERE user_id = ?)').run(userId);
    db.prepare('DELETE FROM card_ideas WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM bug_reports WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM user_admin WHERE user_id = ?').run(userId);
    // purgeUser already drops live matches; repeat inside the transaction so a late write cannot resurrect them.
    db.prepare(
      `DELETE FROM live_match_actions
       WHERE match_id IN (SELECT match_id FROM live_matches WHERE seat0_user_id = ? OR seat1_user_id = ?)`,
    ).run(userId, userId);
    db.prepare('DELETE FROM live_matches WHERE seat0_user_id = ? OR seat1_user_id = ?').run(userId, userId);
    db.prepare('DELETE FROM user WHERE id = ?').run(userId);
    db.exec('COMMIT');
    return true;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
