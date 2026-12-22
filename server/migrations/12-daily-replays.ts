import type { Migration } from './types';

/**
 * Daily-challenge scores and anonymous replays. Replay ownership is a
 * separate mapping so deleting an account never touches the replay log.
 */
export const migration12DailyReplays: Migration = {
  version: 12,
  name: 'daily scores and replays',
  up(db) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS daily_scores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        date TEXT NOT NULL,
        score INTEGER NOT NULL,
        won INTEGER NOT NULL,
        rounds INTEGER NOT NULL,
        damage INTEGER NOT NULL,
        hp_left INTEGER NOT NULL,
        created_at INTEGER NOT NULL,
        FOREIGN KEY (user_id) REFERENCES user (id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS daily_scores_date_score_idx ON daily_scores (date, score DESC);
      CREATE INDEX IF NOT EXISTS daily_scores_user_date_idx ON daily_scores (user_id, date);

      CREATE TABLE IF NOT EXISTS replays (
        match_id TEXT PRIMARY KEY,
        mode TEXT NOT NULL,
        version TEXT NOT NULL,
        started_at INTEGER NOT NULL,
        ended_at INTEGER NOT NULL,
        seed INTEGER NOT NULL,
        first_seat INTEGER NOT NULL,
        seats_json TEXT NOT NULL,
        timeline_json TEXT NOT NULL,
        initial_state_json TEXT,
        actions_json TEXT,
        winner INTEGER,
        reason TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS replay_owners (
        user_id TEXT NOT NULL,
        match_id TEXT NOT NULL,
        seat INTEGER NOT NULL,
        created_at INTEGER NOT NULL,
        PRIMARY KEY (user_id, match_id),
        FOREIGN KEY (user_id) REFERENCES user (id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS replay_owners_user_idx ON replay_owners (user_id);
      CREATE INDEX IF NOT EXISTS replay_owners_match_idx ON replay_owners (match_id);
    `);
  },
};
