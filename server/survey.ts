import type { DatabaseSync } from 'node:sqlite';

import { getUserStats } from './stats';

export const SURVEY_MIN_GAMES = 2;
export const SURVEY_MANDATORY_GAMES = 4;
export const SURVEY_MAX_FREEHAND = 2000;

export interface SurveyAnswers {
  q1: number | null;
  q2: number | null;
  q3: string | null;
  q4: string | null;
  q5: string | null;
  q6: string | null;
  q7: number | null;
  q8: string | null;
  q9: string | null;
}

export interface SurveyStatus {
  completed: boolean;
  skipped: boolean;
  gamesPlayed: number;
  shouldPrompt: boolean;
  mandatory: boolean;
}

const RATING_KEYS = ['q1', 'q2', 'q7'] as const;
const TEXT_KEYS = ['q3', 'q4', 'q5', 'q6', 'q8', 'q9'] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function getSurveyStatus(db: DatabaseSync, userId: string): SurveyStatus {
  const gamesPlayed = getUserStats(db, userId).gamesPlayed;
  const row = db.prepare('SELECT skipped, completed_at FROM user_survey WHERE user_id = ?').get(userId) as
    | { skipped: number; completed_at: number | null }
    | undefined;
  const completed = row?.completed_at != null;
  const skipped = row?.skipped === 1;
  const shouldPrompt =
    !completed && ((gamesPlayed >= SURVEY_MIN_GAMES && gamesPlayed < SURVEY_MANDATORY_GAMES && !skipped) || gamesPlayed >= SURVEY_MANDATORY_GAMES);
  const mandatory = !completed && gamesPlayed >= SURVEY_MANDATORY_GAMES;
  return { completed, skipped, gamesPlayed, shouldPrompt, mandatory };
}

export function skipSurvey(db: DatabaseSync, userId: string): { ok: true } | { ok: false; error: string } {
  const status = getSurveyStatus(db, userId);
  if (status.completed) return { ok: true };
  if (status.gamesPlayed < SURVEY_MIN_GAMES) return { ok: false, error: 'Survey is available after 2 games.' };
  if (status.gamesPlayed >= SURVEY_MANDATORY_GAMES) {
    return { ok: false, error: 'Answer questions 1 and 7 to submit.' };
  }
  db.prepare(
    `INSERT INTO user_survey (user_id, skipped, updated_at)
     VALUES (?, 1, ?)
     ON CONFLICT(user_id) DO UPDATE SET skipped = 1, updated_at = excluded.updated_at`,
  ).run(userId, Date.now());
  return { ok: true };
}

export function parseSurveyAnswers(raw: unknown): { ok: true; answers: SurveyAnswers } | { ok: false; error: string } {
  if (!isRecord(raw)) return { ok: false, error: 'Invalid survey payload.' };
  const answers: SurveyAnswers = {
    q1: null,
    q2: null,
    q3: null,
    q4: null,
    q5: null,
    q6: null,
    q7: null,
    q8: null,
    q9: null,
  };
  for (const key of RATING_KEYS) {
    const value = raw[key];
    if (value === undefined || value === null) continue;
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > 10) {
      return { ok: false, error: `${key} must be an integer from 0 to 10.` };
    }
    answers[key] = value;
  }
  for (const key of TEXT_KEYS) {
    const value = raw[key];
    if (value === undefined || value === null) continue;
    if (typeof value !== 'string') return { ok: false, error: `${key} must be text.` };
    const trimmed = value.trim();
    if (trimmed.length > SURVEY_MAX_FREEHAND) {
      return { ok: false, error: `${key} is too long (max ${SURVEY_MAX_FREEHAND} characters).` };
    }
    answers[key] = trimmed.length > 0 ? trimmed : null;
  }
  return { ok: true, answers };
}

export function submitSurvey(
  db: DatabaseSync,
  userId: string,
  answers: SurveyAnswers,
): { ok: true } | { ok: false; error: string } {
  const status = getSurveyStatus(db, userId);
  if (status.completed) return { ok: false, error: 'You have already submitted the survey.' };
  if (status.gamesPlayed < SURVEY_MIN_GAMES) return { ok: false, error: 'Survey is available after 2 games.' };
  if (status.mandatory && (answers.q1 == null || answers.q7 == null)) {
    return { ok: false, error: 'Questions 1 and 7 are required.' };
  }
  if (Object.values(answers).every(value => value == null)) {
    return { ok: false, error: 'Answer at least one question.' };
  }
  db.prepare(
    `INSERT INTO user_survey
       (user_id, skipped, completed_at, q1, q2, q3, q4, q5, q6, q7, q8, q9, updated_at)
     VALUES (?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       skipped = 0,
       completed_at = excluded.completed_at,
       q1 = excluded.q1,
       q2 = excluded.q2,
       q3 = excluded.q3,
       q4 = excluded.q4,
       q5 = excluded.q5,
       q6 = excluded.q6,
       q7 = excluded.q7,
       q8 = excluded.q8,
       q9 = excluded.q9,
       updated_at = excluded.updated_at`,
  ).run(
    userId,
    Date.now(),
    answers.q1,
    answers.q2,
    answers.q3,
    answers.q4,
    answers.q5,
    answers.q6,
    answers.q7,
    answers.q8,
    answers.q9,
    Date.now(),
  );
  return { ok: true };
}
