import type { DatabaseSync } from 'node:sqlite';

import type { RulesetId } from '../shared/types';
import { listUserBugReports, type BugReportView } from './reports';
import {
  getActiveClass,
  getAvatar,
  getUserClassStats,
  getUserModeStats,
  getUserRulesetStats,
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

export interface AccountExport {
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
  stats: PlayerStats;
  rulesetStats: Record<RulesetId, PlayerStats>;
  classStats: ClassStats[];
  activeClass: string | null;
  seatHistory: { pairings: number; opened: number };
  survey: SurveyExport | null;
  avatar: string | null;
  cardIdeas: CardIdeaExport[];
  cardIdeaVotes: CardIdeaVoteExport[];
  bugReports: BugReportView[];
}

export function exportAccount(db: DatabaseSync, userId: string): AccountExport | null {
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
    rulesetStats: getUserRulesetStats(db, userId),
    classStats: getUserClassStats(db, userId),
    activeClass: getActiveClass(db, userId),
    seatHistory,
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
    db.prepare('DELETE FROM verification WHERE identifier = ? OR identifier LIKE ?').run(user.email, `%${user.email}%`);
    db.prepare('DELETE FROM user_mode_stats WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM user_class_stats WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM user_avatar WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM user_active_class WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM seat_history WHERE user_a = ? OR user_b = ?').run(userId, userId);
    db.prepare('DELETE FROM user_survey WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM card_idea_votes WHERE voter_key = ?').run(`user:${userId}`);
    db.prepare('DELETE FROM card_idea_votes WHERE idea_id IN (SELECT id FROM card_ideas WHERE user_id = ?)').run(userId);
    db.prepare('DELETE FROM card_ideas WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM bug_reports WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM user_admin WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM user WHERE id = ?').run(userId);
    db.exec('COMMIT');
    return true;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
