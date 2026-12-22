import type { DatabaseSync } from 'node:sqlite';

import type { RulesetId } from '../shared/types';
import { BOT_EASY_USER_ID, BOT_USER_ID } from './bot';
import { getRuleset } from './db';
import { getUserCount } from './stats';

type SurveyQuestionId = 'q1' | 'q2' | 'q3' | 'q4' | 'q5' | 'q6' | 'q7' | 'q8' | 'q9';

const SURVEY_QUESTIONS: ReadonlyArray<{ id: SurveyQuestionId; label: string; type: 'rating' | 'freehand' }> = [
  { id: 'q1', label: 'How much did you enjoy Cardlash so far?', type: 'rating' },
  {
    id: 'q2',
    label:
      'How interesting and fun is the core game idea — a 1v1 PvP card battler with Slay the Spire-style combat (energy, draw/discard, wards/block, status effects) played against another person instead of an AI?',
    type: 'rating',
  },
  { id: 'q3', label: 'What do you think of the core game idea?', type: 'freehand' },
  { id: 'q4', label: 'Which parts of the game made it more fun?', type: 'freehand' },
  { id: 'q5', label: 'Which parts of the game made it less fun or frustrated you?', type: 'freehand' },
  { id: 'q6', label: 'What would you improve, add, remove or change?', type: 'freehand' },
  { id: 'q7', label: 'How likely would you be to play a full handmade (AI-free) version of Cardlash in the future?', type: 'rating' },
  { id: 'q8', label: 'What would make you more likely to play a handmade version?', type: 'freehand' },
  { id: 'q9', label: 'Anything else you’d like us to know?', type: 'freehand' },
];

const RATING_IDS: ReadonlyArray<'q1' | 'q2' | 'q7'> = ['q1', 'q2', 'q7'];

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  gamesPlayed: number;
  wins: number;
  damageDealt: number;
  damageBlocked: number;
  isAdmin: boolean;
  hasAvatar: boolean;
  avatarUrl: string | null;
}

interface AdminSurveyAnswer {
  userId: string;
  name: string;
  value: number | string;
  completedAt: number;
}

export interface AdminOverview {
  stats: {
    registeredUsers: number;
    completedSurveys: number;
    skippedSurveys: number;
    averageRatings: Record<'q1' | 'q2' | 'q7', number | null>;
    ratingDistributions: Record<'q1' | 'q2' | 'q7', number[]>;
  };
  questions: Array<{
    id: SurveyQuestionId;
    label: string;
    type: 'rating' | 'freehand';
    answers: AdminSurveyAnswer[];
  }>;
  users: AdminUserRow[];
  /** Ruleset new games start under. */
  ruleset: RulesetId;
}

/** If no admin exists, promote the earliest registered non-bot account. */
export function ensureAdmin(db: DatabaseSync): void {
  const existing = db.prepare('SELECT COUNT(*) AS n FROM user_admin').get() as { n: number };
  if (existing.n > 0) return;
  const first = db
    .prepare('SELECT id FROM user WHERE id != ? AND id != ? ORDER BY createdAt ASC, id ASC LIMIT 1')
    .get(BOT_USER_ID, BOT_EASY_USER_ID) as { id: string } | undefined;
  if (!first) return;
  db.prepare('INSERT OR IGNORE INTO user_admin (user_id, created_at) VALUES (?, ?)').run(first.id, Date.now());
}

export function isAdmin(db: DatabaseSync, userId: string): boolean {
  return db.prepare('SELECT 1 AS ok FROM user_admin WHERE user_id = ?').get(userId) !== undefined;
}

export function clearAvatar(db: DatabaseSync, userId: string): boolean {
  const result = db.prepare('DELETE FROM user_avatar WHERE user_id = ?').run(userId);
  return Number(result.changes) > 0;
}

export function getAdminOverview(db: DatabaseSync): AdminOverview {
  ensureAdmin(db);

  const users = (
    db
      .prepare(
        `SELECT u.id AS id, u.name AS name, u.email AS email, u.createdAt AS createdAt,
                COALESCE(s.games_played, 0) AS gamesPlayed, COALESCE(s.wins, 0) AS wins,
                COALESCE(s.damage_dealt, 0) AS damageDealt, COALESCE(s.damage_blocked, 0) AS damageBlocked,
                a.version AS avatarVersion,
                CASE WHEN ad.user_id IS NULL THEN 0 ELSE 1 END AS isAdmin
         FROM user u
         LEFT JOIN (
           SELECT user_id, SUM(games_played) AS games_played, SUM(wins) AS wins,
                  SUM(damage_dealt) AS damage_dealt, SUM(damage_blocked) AS damage_blocked
           FROM user_mode_stats GROUP BY user_id
         ) s ON s.user_id = u.id
         LEFT JOIN user_avatar a ON a.user_id = u.id
         LEFT JOIN user_admin ad ON ad.user_id = u.id
         WHERE u.id != ? AND u.id != ?
         ORDER BY u.createdAt ASC, u.id ASC`,
      )
      .all(BOT_USER_ID, BOT_EASY_USER_ID) as Array<{
      id: string;
      name: string;
      email: string;
      createdAt: string;
      gamesPlayed: number;
      wins: number;
      damageDealt: number;
      damageBlocked: number;
      avatarVersion: number | null;
      isAdmin: number;
    }>
  ).map(row => ({
    id: row.id,
    name: row.name,
    email: row.email,
    createdAt: row.createdAt,
    gamesPlayed: row.gamesPlayed,
    wins: row.wins,
    damageDealt: row.damageDealt,
    damageBlocked: row.damageBlocked,
    isAdmin: row.isAdmin === 1,
    hasAvatar: row.avatarVersion != null,
    avatarUrl: row.avatarVersion == null ? null : `/api/avatar/${encodeURIComponent(row.id)}?v=${row.avatarVersion}`,
  }));

  const surveyRows = db
    .prepare(
      `SELECT s.user_id AS userId, u.name AS name, s.completed_at AS completedAt,
              s.q1, s.q2, s.q3, s.q4, s.q5, s.q6, s.q7, s.q8, s.q9
       FROM user_survey s
       JOIN user u ON u.id = s.user_id
       WHERE s.completed_at IS NOT NULL
       ORDER BY s.completed_at DESC`,
    )
    .all() as Array<{
    userId: string;
    name: string;
    completedAt: number;
    q1: number | null;
    q2: number | null;
    q3: string | null;
    q4: string | null;
    q5: string | null;
    q6: string | null;
    q7: number | null;
    q8: string | null;
    q9: string | null;
  }>;

  const skipped = db
    .prepare('SELECT COUNT(*) AS n FROM user_survey WHERE completed_at IS NULL AND skipped = 1')
    .get() as { n: number };

  const averageRatings = {} as Record<'q1' | 'q2' | 'q7', number | null>;
  const ratingDistributions = {} as Record<'q1' | 'q2' | 'q7', number[]>;
  for (const id of RATING_IDS) {
    const values = surveyRows.map(row => row[id]).filter((value): value is number => typeof value === 'number');
    averageRatings[id] = values.length
      ? Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 100) / 100
      : null;
    const distribution = Array.from({ length: 11 }, () => 0);
    for (const value of values) {
      if (value >= 0 && value <= 10) distribution[value] += 1;
    }
    ratingDistributions[id] = distribution;
  }

  const questions = SURVEY_QUESTIONS.map(question => ({
    ...question,
    answers: surveyRows
      .map(row => {
        const value = row[question.id];
        if (value == null) return null;
        return {
          userId: row.userId,
          name: row.name,
          value,
          completedAt: row.completedAt,
        };
      })
      .filter((answer): answer is AdminSurveyAnswer => answer !== null),
  }));

  return {
    stats: {
      registeredUsers: getUserCount(db),
      completedSurveys: surveyRows.length,
      skippedSurveys: skipped.n,
      averageRatings,
      ratingDistributions,
    },
    questions,
    users,
    ruleset: getRuleset(db),
  };
}
