import type { DatabaseSync } from 'node:sqlite';

export const BUG_REPORT_BODY_MAX = 2000;
export const BUG_REPORT_STATUSES = ['open', 'in_progress', 'planned', 'resolved', 'rejected'] as const;
export type BugReportStatus = (typeof BUG_REPORT_STATUSES)[number];

export interface BugReportView {
  id: number;
  body: string;
  status: BugReportStatus;
  createdAt: number;
  updatedAt: number;
}

export interface AdminBugReportView extends BugReportView {
  authorId: string;
  authorName: string;
  authorEmail: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isBugReportStatus(value: unknown): value is BugReportStatus {
  return typeof value === 'string' && (BUG_REPORT_STATUSES as readonly string[]).includes(value);
}

export function parseBugReport(raw: unknown): { ok: true; body: string } | { ok: false; error: string } {
  if (!isRecord(raw) || typeof raw.body !== 'string') return { ok: false, error: 'Invalid bug report.' };
  const body = raw.body.trim();
  if (!body) return { ok: false, error: 'Describe the bug before submitting.' };
  if (body.length > BUG_REPORT_BODY_MAX) {
    return { ok: false, error: `Bug report must be ${BUG_REPORT_BODY_MAX} characters or fewer.` };
  }
  return { ok: true, body };
}

export function createBugReport(db: DatabaseSync, userId: string, body: string): number {
  const now = Date.now();
  const result = db
    .prepare(
      `INSERT INTO bug_reports (user_id, body, status, created_at, updated_at)
       VALUES (?, ?, 'open', ?, ?)`,
    )
    .run(userId, body, now, now);
  return Number(result.lastInsertRowid);
}

export function listUserBugReports(db: DatabaseSync, userId: string): BugReportView[] {
  return db
    .prepare(
      `SELECT id, body, status, created_at AS createdAt, updated_at AS updatedAt
       FROM bug_reports
       WHERE user_id = ?
       ORDER BY created_at DESC, id DESC`,
    )
    .all(userId) as unknown as BugReportView[];
}

export function listAllBugReports(db: DatabaseSync): AdminBugReportView[] {
  return db
    .prepare(
      `SELECT r.id, r.user_id AS authorId, u.name AS authorName, u.email AS authorEmail, r.body, r.status,
              r.created_at AS createdAt, r.updated_at AS updatedAt
       FROM bug_reports r
       JOIN user u ON u.id = r.user_id
       ORDER BY
         CASE r.status WHEN 'open' THEN 0 WHEN 'in_progress' THEN 1 WHEN 'planned' THEN 2 WHEN 'resolved' THEN 3 ELSE 4 END,
         r.created_at DESC, r.id DESC`,
    )
    .all() as unknown as AdminBugReportView[];
}

export function deleteBugReport(db: DatabaseSync, reportId: number): boolean {
  if (!Number.isInteger(reportId) || reportId <= 0) return false;
  const result = db.prepare('DELETE FROM bug_reports WHERE id = ?').run(reportId);
  return Number(result.changes) > 0;
}

export function updateBugReportStatus(
  db: DatabaseSync,
  reportId: number,
  status: BugReportStatus,
): { ok: true } | { ok: false; error: string } {
  if (!Number.isInteger(reportId) || reportId <= 0) return { ok: false, error: 'Bug report not found.' };
  const result = db
    .prepare('UPDATE bug_reports SET status = ?, updated_at = ? WHERE id = ?')
    .run(status, Date.now(), reportId);
  if (Number(result.changes) === 0) return { ok: false, error: 'Bug report not found.' };
  return { ok: true };
}
