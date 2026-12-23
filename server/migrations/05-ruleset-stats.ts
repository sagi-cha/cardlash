import type { Migration } from './types';

/**
 * Historical: stats were once split per ruleset. Migration 9 merges them back.
 */
export const migration05RulesetStats: Migration = {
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
};
