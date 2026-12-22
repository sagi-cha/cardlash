import type { DatabaseSync } from 'node:sqlite';

export const IDEA_FUNCTIONALITY_MAX = 150;
export const IDEA_NAME_MAX = 40;
export const IDEA_DESCRIPTION_MAX = 500;
/** Maximum decoded PNG icon size in bytes. */
export const IDEA_ICON_MAX_BYTES = 150 * 1024;
export const IDEA_COST_MAX = 9;

const ICON_DATA_URL_PREFIX = 'data:image/png;base64,';
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_ICON_DIMENSION = 512;
const MAX_ICON_BASE64_CHARS = Math.ceil(IDEA_ICON_MAX_BYTES / 3) * 4;

const IDEA_TYPES = ['attack', 'skill', 'power', 'aside', 'instant'] as const;
const IDEA_STATUSES = ['pending', 'added', 'rejected'] as const;

export type IdeaType = (typeof IDEA_TYPES)[number];
export type IdeaStatus = (typeof IDEA_STATUSES)[number];

export interface CardIdeaInput {
  name: string | null;
  type: IdeaType | null;
  cost: number | null;
  description: string | null;
  functionality: string;
  icon: string | null;
}

export interface CardIdeaView extends CardIdeaInput {
  id: number;
  score: number;
  myVote: number;
  status: IdeaStatus;
  createdAt: number;
  authorId: string | null;
  authorName: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function optionalText(value: unknown, max: number): string | null | undefined {
  if (value == null) return null;
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (trimmed.length > max) return undefined;
  return trimmed.length > 0 ? trimmed : null;
}

export function isIdeaStatus(value: unknown): value is IdeaStatus {
  return typeof value === 'string' && (IDEA_STATUSES as readonly string[]).includes(value);
}

/** Decode a PNG data URL and verify signature, IHDR dimensions and size cap. */
function isValidPngDataUrl(value: string): boolean {
  if (!value.startsWith(ICON_DATA_URL_PREFIX)) return false;
  const encoded = value.slice(ICON_DATA_URL_PREFIX.length);
  if (encoded.length === 0 || encoded.length > MAX_ICON_BASE64_CHARS) return false;
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) return false;
  const buf = Buffer.from(encoded, 'base64');
  if (buf.length < 24 || buf.length > IDEA_ICON_MAX_BYTES) return false;
  if (!buf.subarray(0, 8).equals(PNG_SIGNATURE)) return false;
  if (buf.readUInt32BE(8) !== 13 || buf.subarray(12, 16).toString('ascii') !== 'IHDR') return false;
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  return width >= 1 && width <= MAX_ICON_DIMENSION && height >= 1 && height <= MAX_ICON_DIMENSION;
}

export function parseCardIdea(raw: unknown): { ok: true; idea: CardIdeaInput } | { ok: false; error: string } {
  if (!isRecord(raw)) return { ok: false, error: 'Invalid card idea.' };

  const functionality = typeof raw.functionality === 'string' ? raw.functionality.trim() : '';
  if (!functionality) return { ok: false, error: 'Functionality is required.' };
  if (functionality.length > IDEA_FUNCTIONALITY_MAX) {
    return { ok: false, error: `Functionality must be ${IDEA_FUNCTIONALITY_MAX} characters or fewer.` };
  }

  const name = optionalText(raw.name, IDEA_NAME_MAX);
  if (name === undefined) return { ok: false, error: `Name must be ${IDEA_NAME_MAX} characters or fewer.` };

  const description = optionalText(raw.description, IDEA_DESCRIPTION_MAX);
  if (description === undefined) {
    return { ok: false, error: `Description must be ${IDEA_DESCRIPTION_MAX} characters or fewer.` };
  }

  let type: IdeaType | null = null;
  if (raw.type != null && raw.type !== '') {
    if (typeof raw.type !== 'string' || !(IDEA_TYPES as readonly string[]).includes(raw.type)) {
      return { ok: false, error: 'Unknown card type.' };
    }
    type = raw.type as IdeaType;
  }

  let cost: number | null = null;
  if (raw.cost != null && raw.cost !== '') {
    if (typeof raw.cost !== 'number' || !Number.isInteger(raw.cost) || raw.cost < 0 || raw.cost > IDEA_COST_MAX) {
      return { ok: false, error: `Cost must be a whole number between 0 and ${IDEA_COST_MAX}.` };
    }
    cost = raw.cost;
  }

  let icon: string | null = null;
  if (raw.icon != null && raw.icon !== '') {
    if (typeof raw.icon !== 'string' || !isValidPngDataUrl(raw.icon)) {
      return { ok: false, error: 'Icon must be a valid PNG data URL (max 512×512, 150 KB).' };
    }
    icon = raw.icon;
  }

  return { ok: true, idea: { name, type, cost, description, functionality, icon } };
}

export function saveCardIdea(db: DatabaseSync, userId: string | null, idea: CardIdeaInput): number {
  const result = db
    .prepare(
      `INSERT INTO card_ideas (user_id, name, type, cost, description, functionality, icon, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(userId, idea.name, idea.type, idea.cost, idea.description, idea.functionality, idea.icon, Date.now());
  return Number(result.lastInsertRowid);
}

interface IdeaRow {
  id: number;
  name: string | null;
  type: IdeaType | null;
  cost: number | null;
  description: string | null;
  functionality: string;
  icon: string | null;
  status: IdeaStatus;
  created_at: number;
  author_id: string | null;
  author_name: string | null;
  score: number;
  my_vote: number;
}

/**
 * Community gallery, newest/highest score first. Author identity is returned
 * only for the viewer's own ideas; `voterKey` is null for guests.
 */
export function listCardIdeas(db: DatabaseSync, voterKey: string | null, viewerId: string | null = null): CardIdeaView[] {
  const rows = db
    .prepare(
      `SELECT i.id, i.name, i.type, i.cost, i.description, i.functionality, i.icon, i.status, i.created_at, i.user_id AS author_id,
              u.name AS author_name,
              COALESCE((SELECT SUM(v.value) FROM card_idea_votes v WHERE v.idea_id = i.id), 0) AS score,
              CASE WHEN ? IS NULL THEN 0 ELSE COALESCE((SELECT v.value FROM card_idea_votes v WHERE v.idea_id = i.id AND v.voter_key = ?), 0) END AS my_vote
       FROM card_ideas i
       LEFT JOIN user u ON u.id = i.user_id
       ORDER BY score DESC, i.created_at DESC, i.id DESC
       LIMIT 200`,
    )
    .all(voterKey, voterKey) as unknown as IdeaRow[];
  return rows.map(row => {
    const own = viewerId !== null && row.author_id === viewerId;
    return {
      id: row.id,
      name: row.name,
      type: row.type,
      cost: row.cost,
      description: row.description,
      functionality: row.functionality,
      icon: row.icon,
      status: row.status,
      createdAt: row.created_at,
      authorId: own ? row.author_id : null,
      authorName: own ? row.author_name : null,
      score: row.score,
      myVote: row.my_vote,
    };
  });
}

export function updateCardIdeaStatus(
  db: DatabaseSync,
  ideaId: number,
  status: IdeaStatus,
): { ok: true } | { ok: false; error: string } {
  if (!Number.isInteger(ideaId) || ideaId <= 0) return { ok: false, error: 'Idea not found.' };
  const exists = db.prepare('SELECT 1 AS ok FROM card_ideas WHERE id = ?').get(ideaId);
  if (!exists) return { ok: false, error: 'Idea not found.' };
  db.prepare('UPDATE card_ideas SET status = ? WHERE id = ?').run(status, ideaId);
  return { ok: true };
}

export function voteCardIdea(
  db: DatabaseSync,
  ideaId: number,
  voterKey: string,
  value: number,
): { ok: true; score: number; myVote: number } | { ok: false; error: string } {
  if (!Number.isInteger(ideaId) || ideaId <= 0) return { ok: false, error: 'Idea not found.' };
  if (value !== -1 && value !== 0 && value !== 1) return { ok: false, error: 'Invalid vote.' };
  const exists = db.prepare('SELECT 1 AS ok FROM card_ideas WHERE id = ?').get(ideaId);
  if (!exists) return { ok: false, error: 'Idea not found.' };

  if (value === 0) {
    db.prepare('DELETE FROM card_idea_votes WHERE idea_id = ? AND voter_key = ?').run(ideaId, voterKey);
  } else {
    db.prepare(
      `INSERT INTO card_idea_votes (idea_id, voter_key, value, created_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(idea_id, voter_key) DO UPDATE SET value = excluded.value, created_at = excluded.created_at`,
    ).run(ideaId, voterKey, value, Date.now());
  }
  const row = db.prepare('SELECT COALESCE(SUM(value), 0) AS score FROM card_idea_votes WHERE idea_id = ?').get(ideaId) as {
    score: number;
  };
  return { ok: true, score: row.score, myVote: value };
}

export function deleteCardIdea(
  db: DatabaseSync,
  ideaId: number,
  requesterId: string,
  requesterIsAdmin: boolean,
): { ok: true } | { ok: false; status: 403 | 404; error: string } {
  if (!Number.isInteger(ideaId) || ideaId <= 0) return { ok: false, status: 404, error: 'Idea not found.' };
  const row = db.prepare('SELECT user_id FROM card_ideas WHERE id = ?').get(ideaId) as
    | { user_id: string | null }
    | undefined;
  if (!row) return { ok: false, status: 404, error: 'Idea not found.' };
  if (!requesterIsAdmin && row.user_id !== requesterId) {
    return { ok: false, status: 403, error: 'You can only delete your own ideas.' };
  }

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare('DELETE FROM card_idea_votes WHERE idea_id = ?').run(ideaId);
    db.prepare('DELETE FROM card_ideas WHERE id = ?').run(ideaId);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return { ok: true };
}
