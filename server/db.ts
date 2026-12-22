import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { RulesetId } from '../shared/types';

export interface OpenedDb {
  db: DatabaseSync;
  secret: string;
}

/**
 * Active ruleset for new games, kept in app_meta so the admin toggle applies
 * without a restart. Live rooms pin their ruleset when they start.
 */
export function getRuleset(db: DatabaseSync): RulesetId {
  const row = db.prepare("SELECT value FROM app_meta WHERE key = 'ruleset'").get() as { value: string } | undefined;
  return row?.value === 'experimental' ? 'experimental' : 'classic';
}

export function setRuleset(db: DatabaseSync, ruleset: RulesetId): void {
  db.prepare("INSERT OR REPLACE INTO app_meta (key, value) VALUES ('ruleset', ?)").run(ruleset);
}

interface Migration {
  version: number;
  name: string;
  up(db: DatabaseSync): void;
}

const BASE_SCHEMA = `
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
    summary TEXT NOT NULL,
    timeline_truncated INTEGER NOT NULL DEFAULT 0,
    schema_version INTEGER NOT NULL DEFAULT 1
  );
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
`;

function hasTable(db: DatabaseSync, name: string): boolean {
  return db.prepare("SELECT 1 AS ok FROM sqlite_master WHERE type = 'table' AND name = ?").get(name) !== undefined;
}

function hasColumn(db: DatabaseSync, table: string, column: string): boolean {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
  return columns.some(c => c.name === column);
}

const MIGRATIONS: readonly Migration[] = [
  {
    version: 1,
    name: 'base schema',
    up(db) {
      db.exec(BASE_SCHEMA);
    },
  },
  {
    version: 2,
    name: 'card idea columns and legacy user_stats migration',
    up(db) {
      if (!hasColumn(db, 'card_ideas', 'cost')) db.exec('ALTER TABLE card_ideas ADD COLUMN cost INTEGER');
      if (!hasColumn(db, 'card_ideas', 'status')) {
        db.exec("ALTER TABLE card_ideas ADD COLUMN status TEXT NOT NULL DEFAULT 'pending'");
      }
      if (hasTable(db, 'user_stats')) {
        db.exec(`
          INSERT OR IGNORE INTO user_mode_stats (user_id, mode, games_played, wins, damage_dealt, damage_blocked)
          SELECT user_id, 'duels', games_played, wins, damage_dealt, damage_blocked FROM user_stats;
          DROP TABLE user_stats;
        `);
        db.prepare("INSERT OR REPLACE INTO app_meta (key, value) VALUES ('mode_stats_migrated', '1')").run();
      }
    },
  },
  {
    version: 3,
    name: 'query indexes and draft-pick uniqueness',
    up(db) {
      db.exec(`
        CREATE INDEX IF NOT EXISTS user_mode_stats_leaderboard_idx
          ON user_mode_stats (mode, wins DESC, games_played DESC);
        CREATE INDEX IF NOT EXISTS analytics_matches_mode_ended_idx
          ON analytics_matches (mode, ended_at);
        CREATE INDEX IF NOT EXISTS analytics_matches_ended_idx
          ON analytics_matches (ended_at);
        CREATE INDEX IF NOT EXISTS analytics_matches_version_idx
          ON analytics_matches (version);
        CREATE INDEX IF NOT EXISTS analytics_plays_match_seat_card_idx
          ON analytics_plays (match_id, seat, card_id);
        CREATE INDEX IF NOT EXISTS analytics_plays_card_idx
          ON analytics_plays (card_id);
        CREATE INDEX IF NOT EXISTS analytics_draft_picks_version_idx
          ON analytics_draft_picks (version, at_ms);
        DELETE FROM analytics_draft_picks
         WHERE id NOT IN (SELECT MIN(id) FROM analytics_draft_picks GROUP BY draft_id, seat, round);
        CREATE UNIQUE INDEX IF NOT EXISTS analytics_draft_picks_unique_idx
          ON analytics_draft_picks (draft_id, seat, round);
      `);
    },
  },
  {
    version: 4,
    name: 'analytics timeline metadata',
    up(db) {
      if (!hasColumn(db, 'analytics_matches', 'timeline_truncated')) {
        db.exec('ALTER TABLE analytics_matches ADD COLUMN timeline_truncated INTEGER NOT NULL DEFAULT 0');
      }
      if (!hasColumn(db, 'analytics_matches', 'schema_version')) {
        db.exec('ALTER TABLE analytics_matches ADD COLUMN schema_version INTEGER NOT NULL DEFAULT 1');
      }
    },
  },
  {
    version: 5,
    name: 'ruleset-separated stats and class stats',
    up(db) {
      db.exec(`
        ALTER TABLE user_mode_stats RENAME TO user_mode_stats_old;
        CREATE TABLE user_mode_stats (
          user_id TEXT NOT NULL,
          mode TEXT NOT NULL,
          ruleset TEXT NOT NULL DEFAULT 'classic',
          games_played INTEGER NOT NULL DEFAULT 0,
          wins INTEGER NOT NULL DEFAULT 0,
          damage_dealt INTEGER NOT NULL DEFAULT 0,
          damage_blocked INTEGER NOT NULL DEFAULT 0,
          PRIMARY KEY (user_id, mode, ruleset)
        );
        INSERT INTO user_mode_stats (user_id, mode, ruleset, games_played, wins, damage_dealt, damage_blocked)
          SELECT user_id, mode, 'classic', games_played, wins, damage_dealt, damage_blocked FROM user_mode_stats_old;
        DROP TABLE user_mode_stats_old;
        CREATE INDEX IF NOT EXISTS user_mode_stats_leaderboard_idx
          ON user_mode_stats (mode, ruleset, wins DESC, games_played DESC);
        CREATE TABLE IF NOT EXISTS user_class_stats (
          user_id TEXT NOT NULL,
          class_id TEXT NOT NULL,
          games_played INTEGER NOT NULL DEFAULT 0,
          wins INTEGER NOT NULL DEFAULT 0,
          damage_dealt INTEGER NOT NULL DEFAULT 0,
          damage_blocked INTEGER NOT NULL DEFAULT 0,
          PRIMARY KEY (user_id, class_id)
        );
      `);
    },
  },
  {
    version: 6,
    name: 'analytics ruleset',
    up(db) {
      if (!hasColumn(db, 'analytics_matches', 'ruleset')) {
        db.exec("ALTER TABLE analytics_matches ADD COLUMN ruleset TEXT NOT NULL DEFAULT 'classic'");
      }
    },
  },
  {
    version: 7,
    name: 'active class per account',
    up(db) {
      db.exec(`
        CREATE TABLE IF NOT EXISTS user_active_class (
          user_id TEXT PRIMARY KEY,
          class_id TEXT NOT NULL
        );
      `);
    },
  },
  {
    version: 8,
    name: 'opening seat history per pairing',
    up(db) {
      db.exec(`
        CREATE TABLE IF NOT EXISTS seat_history (
          user_a TEXT NOT NULL,
          user_b TEXT NOT NULL,
          first_user_id TEXT NOT NULL,
          PRIMARY KEY (user_a, user_b)
        );
      `);
    },
  },
];

function runMigrations(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at INTEGER NOT NULL
    );
  `);
  const applied = new Set(
    (db.prepare('SELECT version FROM schema_migrations').all() as Array<{ version: number }>).map(row => row.version),
  );
  for (const migration of MIGRATIONS) {
    if (applied.has(migration.version)) continue;
    db.exec('BEGIN IMMEDIATE');
    try {
      migration.up(db);
      db.prepare('INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)').run(
        migration.version,
        migration.name,
        Date.now(),
      );
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }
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
  db.exec('PRAGMA busy_timeout = 5000');
  db.exec('PRAGMA synchronous = NORMAL');
  runMigrations(db);
  db.exec('PRAGMA optimize');

  return { db, secret: providedSecret ?? loadOrCreateSecret(dataDir, memory) };
}

function loadOrCreateSecret(dataDir: string, memory: boolean): string {
  const env = process.env.BETTER_AUTH_SECRET;
  if (env !== undefined && env !== '') {
    if (env.length < 32) {
      throw new Error('BETTER_AUTH_SECRET must be at least 32 characters long.');
    }
    return env;
  }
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
