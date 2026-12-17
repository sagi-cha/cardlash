import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export interface OpenedDb {
  db: DatabaseSync;
  secret: string;
}

/** Open (or create) the SQLite database and the persistent auth secret. */
export function openDatabase(dataDir: string, providedSecret?: string): OpenedDb {
  const memory = dataDir === ':memory:';
  if (!memory) mkdirSync(dataDir, { recursive: true, mode: 0o700 });

  const db = new DatabaseSync(memory ? ':memory:' : join(dataDir, 'cardlash.db'));
  if (!memory) {
    try {
      chmodSync(join(dataDir, 'cardlash.db'), 0o600);
    } catch {
      // best effort
    }
  }
  db.exec('PRAGMA journal_mode = WAL');
  db.exec('PRAGMA foreign_keys = ON');
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_stats (
      user_id TEXT PRIMARY KEY,
      games_played INTEGER NOT NULL DEFAULT 0,
      wins INTEGER NOT NULL DEFAULT 0,
      damage_dealt INTEGER NOT NULL DEFAULT 0,
      damage_blocked INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS user_avatar (
      user_id TEXT PRIMARY KEY,
      data BLOB NOT NULL,
      version INTEGER NOT NULL DEFAULT 1,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS user_survey (
      user_id TEXT PRIMARY KEY,
      skipped INTEGER NOT NULL DEFAULT 0,
      completed_at INTEGER,
      q1 INTEGER,
      q2 INTEGER,
      q3 TEXT,
      q4 TEXT,
      q5 TEXT,
      q6 TEXT,
      q7 INTEGER,
      q8 TEXT,
      q9 TEXT,
      updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS user_admin (
      user_id TEXT PRIMARY KEY,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS card_ideas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT,
      name TEXT,
      type TEXT,
      cost INTEGER,
      description TEXT,
      functionality TEXT NOT NULL,
      icon TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS card_idea_votes (
      idea_id INTEGER NOT NULL,
      voter_key TEXT NOT NULL,
      value INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      PRIMARY KEY (idea_id, voter_key)
    );
  `);

  const ideaColumns = db.prepare('PRAGMA table_info(card_ideas)').all() as Array<{ name: string }>;
  if (!ideaColumns.some(c => c.name === 'cost')) db.exec('ALTER TABLE card_ideas ADD COLUMN cost INTEGER');
  if (!ideaColumns.some(c => c.name === 'status')) {
    db.exec("ALTER TABLE card_ideas ADD COLUMN status TEXT NOT NULL DEFAULT 'pending'");
  }

  return { db, secret: providedSecret ?? loadOrCreateSecret(dataDir, memory) };
}

/**
 * Accounts created before email verification was enforced are marked verified once,
 * so existing players are not locked out when the requirement is switched on.
 */
export function migrateExistingUsersToVerified(db: DatabaseSync): void {
  const done = db.prepare("SELECT 1 AS ok FROM app_meta WHERE key = 'email_verification_v1'").get();
  if (done) return;
  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare('UPDATE user SET emailVerified = 1 WHERE emailVerified = 0').run();
    db.prepare("INSERT INTO app_meta (key, value) VALUES ('email_verification_v1', '1')").run();
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

function loadOrCreateSecret(dataDir: string, memory: boolean): string {
  const env = process.env.BETTER_AUTH_SECRET;
  if (env && env.length >= 32) return env;
  if (memory) return randomBytes(32).toString('hex');

  const file = join(dataDir, 'auth-secret');
  if (existsSync(file)) {
    const stored = readFileSync(file, 'utf8').trim();
    if (stored.length >= 32) return stored;
  }
  const secret = randomBytes(32).toString('hex');
  writeFileSync(file, secret, { mode: 0o600 });
  return secret;
}
