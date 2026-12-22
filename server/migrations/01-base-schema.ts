import type { Migration } from './types';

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

export const migration01BaseSchema: Migration = {
  version: 1,
  name: 'base schema',
  up(db) {
    db.exec(BASE_SCHEMA);
  },
};
