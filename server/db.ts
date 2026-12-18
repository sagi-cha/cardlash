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
    CREATE TABLE IF NOT EXISTS user_mode_stats (
      user_id TEXT NOT NULL,
      mode TEXT NOT NULL,
      games_played INTEGER NOT NULL DEFAULT 0,
      wins INTEGER NOT NULL DEFAULT 0,
      damage_dealt INTEGER NOT NULL DEFAULT 0,
      damage_blocked INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (user_id, mode)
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
    CREATE TABLE IF NOT EXISTS bug_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      body TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS bug_reports_user_idx ON bug_reports (user_id);

  -- Anonymous gameplay analytics. No user ids, names, emails or IPs are stored here.
  CREATE TABLE IF NOT EXISTS analytics_matches (
    id TEXT PRIMARY KEY,
    started_at INTEGER NOT NULL,
    ended_at INTEGER NOT NULL,
    version TEXT NOT NULL,
    mode TEXT NOT NULL,
    duration_ms INTEGER NOT NULL,
    rounds INTEGER NOT NULL,
    turns INTEGER NOT NULL,
    end_reason TEXT NOT NULL,
    winner_seat INTEGER NOT NULL,
    first_round INTEGER NOT NULL,
    draft INTEGER NOT NULL,
    seat_types TEXT NOT NULL,
    seats TEXT NOT NULL,
    summary TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS analytics_matches_ended_idx ON analytics_matches (ended_at);
  CREATE INDEX IF NOT EXISTS analytics_matches_mode_idx ON analytics_matches (mode);
  CREATE TABLE IF NOT EXISTS analytics_plays (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    match_id TEXT NOT NULL,
    round INTEGER NOT NULL,
    seat INTEGER NOT NULL,
    card_id TEXT NOT NULL,
    card_type TEXT NOT NULL,
    cost INTEGER NOT NULL,
    damage INTEGER NOT NULL DEFAULT 0,
    absorbed INTEGER NOT NULL DEFAULT 0,
    self_damage INTEGER NOT NULL DEFAULT 0,
    ward INTEGER NOT NULL DEFAULT 0,
    healed INTEGER NOT NULL DEFAULT 0,
    drawn INTEGER NOT NULL DEFAULT 0,
    vuln INTEGER NOT NULL DEFAULT 0,
    weak INTEGER NOT NULL DEFAULT 0,
    strength INTEGER NOT NULL DEFAULT 0,
    other TEXT NOT NULL DEFAULT '{}'
  );
  CREATE INDEX IF NOT EXISTS analytics_plays_card_idx ON analytics_plays (card_id);
  CREATE INDEX IF NOT EXISTS analytics_plays_match_idx ON analytics_plays (match_id);
  CREATE TABLE IF NOT EXISTS analytics_timeline (
    match_id TEXT NOT NULL,
    seq INTEGER NOT NULL,
    round INTEGER NOT NULL,
    seat INTEGER NOT NULL,
    kind TEXT NOT NULL,
    card_id TEXT,
    data TEXT NOT NULL,
    at_ms INTEGER NOT NULL,
    PRIMARY KEY (match_id, seq)
  );
  CREATE TABLE IF NOT EXISTS analytics_draft_picks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    draft_id TEXT NOT NULL,
    seat INTEGER NOT NULL,
    round INTEGER NOT NULL,
    offer TEXT NOT NULL,
    picks TEXT NOT NULL,
    at_ms INTEGER NOT NULL,
    version TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS analytics_draft_picks_draft_idx ON analytics_draft_picks (draft_id);
  `);

  const ideaColumns = db.prepare('PRAGMA table_info(card_ideas)').all() as Array<{ name: string }>;
  if (!ideaColumns.some(c => c.name === 'cost')) db.exec('ALTER TABLE card_ideas ADD COLUMN cost INTEGER');
  if (!ideaColumns.some(c => c.name === 'status')) {
    db.exec("ALTER TABLE card_ideas ADD COLUMN status TEXT NOT NULL DEFAULT 'pending'");
  }

  return { db, secret: providedSecret ?? loadOrCreateSecret(dataDir, memory) };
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
