import { hasColumn, hasTable } from './helpers';
import type { Migration } from './types';

export const migration02CardIdeasAndLegacyStats: Migration = {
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
};
