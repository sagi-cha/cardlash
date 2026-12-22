import type { Migration } from './types';

/** Per-season ratings, rating history, end-of-season badges and season bookkeeping. */
export const migration10Rating: Migration = {
  version: 10,
  name: 'rating and seasons',
  up(db) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS ratings (
        user_id TEXT NOT NULL,
        season TEXT NOT NULL,
        rating INTEGER NOT NULL,
        peak INTEGER NOT NULL,
        wins INTEGER NOT NULL DEFAULT 0,
        losses INTEGER NOT NULL DEFAULT 0,
        games INTEGER NOT NULL DEFAULT 0,
        updated_at INTEGER NOT NULL,
        PRIMARY KEY (user_id, season),
        FOREIGN KEY (user_id) REFERENCES user (id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS ratings_season_ladder_idx
        ON ratings (season, rating DESC, games DESC);
      CREATE TABLE IF NOT EXISTS rating_history (
        user_id TEXT NOT NULL,
        match_id TEXT NOT NULL,
        season TEXT NOT NULL,
        delta INTEGER NOT NULL,
        rating_after INTEGER NOT NULL,
        at_ms INTEGER NOT NULL,
        PRIMARY KEY (user_id, match_id),
        FOREIGN KEY (user_id) REFERENCES user (id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS rating_history_user_idx ON rating_history (user_id, at_ms);
      CREATE INDEX IF NOT EXISTS rating_history_match_idx ON rating_history (match_id);
      CREATE TABLE IF NOT EXISTS season_badges (
        user_id TEXT NOT NULL,
        season TEXT NOT NULL,
        label TEXT NOT NULL,
        rank INTEGER,
        percentile INTEGER NOT NULL,
        theme TEXT NOT NULL,
        awarded_at INTEGER NOT NULL,
        PRIMARY KEY (user_id, season),
        FOREIGN KEY (user_id) REFERENCES user (id) ON DELETE CASCADE
      );
      CREATE TABLE IF NOT EXISTS season_meta (
        season TEXT PRIMARY KEY,
        reset_done INTEGER NOT NULL DEFAULT 0,
        reset_kind TEXT,
        awarded INTEGER NOT NULL DEFAULT 0
      );
    `);
  },
};
