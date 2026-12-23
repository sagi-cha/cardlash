import { BOT_EASY_USER_ID, BOT_USER_ID } from '../bot';
import type { Migration } from './types';

/**
 * One ruleset from now on: merge the per-ruleset rows of each user+mode into a
 * single row (summing games/wins/damage), drop bot stats, and remove the
 * ruleset dimension from the key. The bot user rows themselves stay.
 */
export const migration09MergeStatsRuleset: Migration = {
  version: 9,
  name: 'merge stats across rulesets and drop bot stats',
  up(db) {
    db.exec(`
      ALTER TABLE user_mode_stats RENAME TO user_mode_stats_by_ruleset;
      CREATE TABLE user_mode_stats (
        user_id TEXT NOT NULL,
        mode TEXT NOT NULL,
        games_played INTEGER NOT NULL DEFAULT 0,
        wins INTEGER NOT NULL DEFAULT 0,
        damage_dealt INTEGER NOT NULL DEFAULT 0,
        damage_blocked INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (user_id, mode)
      );
    `);
    db.prepare(
      `INSERT INTO user_mode_stats (user_id, mode, games_played, wins, damage_dealt, damage_blocked)
       SELECT user_id, mode, SUM(games_played), SUM(wins), SUM(damage_dealt), SUM(damage_blocked)
       FROM user_mode_stats_by_ruleset
       WHERE user_id NOT IN (?, ?)
       GROUP BY user_id, mode`,
    ).run(BOT_USER_ID, BOT_EASY_USER_ID);
    db.exec(`
      DROP TABLE user_mode_stats_by_ruleset;
      CREATE INDEX IF NOT EXISTS user_mode_stats_leaderboard_idx
        ON user_mode_stats (mode, wins DESC, games_played DESC);
    `);
  },
};
