import type { Migration } from './types';

export const migration03QueryIndexes: Migration = {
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
};
