import type { Migration } from './types';

/**
 * Persisted live matches: one row per match holding the resumable record,
 * plus an append-only action trail. Rows are deleted when a match ends.
 */
export const migration13MatchStore: Migration = {
  version: 13,
  name: 'live match store',
  up(db) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS live_matches (
        match_id TEXT PRIMARY KEY,
        room_code TEXT NOT NULL,
        mode TEXT NOT NULL,
        status TEXT NOT NULL,
        seat0_user_id TEXT,
        seat1_user_id TEXT,
        started_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        record_json TEXT NOT NULL,
        initial_json TEXT
      );
      CREATE INDEX IF NOT EXISTS live_matches_seat0_idx ON live_matches (seat0_user_id) WHERE seat0_user_id IS NOT NULL;
      CREATE INDEX IF NOT EXISTS live_matches_seat1_idx ON live_matches (seat1_user_id) WHERE seat1_user_id IS NOT NULL;
      CREATE INDEX IF NOT EXISTS live_matches_status_idx ON live_matches (status, updated_at);

      CREATE TABLE IF NOT EXISTS live_match_actions (
        match_id TEXT NOT NULL,
        seq INTEGER NOT NULL,
        at_ms INTEGER NOT NULL,
        seat INTEGER,
        kind TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        PRIMARY KEY (match_id, seq)
      );
    `);
  },
};
