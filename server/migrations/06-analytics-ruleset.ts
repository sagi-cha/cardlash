import { hasColumn } from './helpers';
import type { Migration } from './types';

/** Historical: the analytics ruleset label is kept on old rows; new rows write 'standard'. */
export const migration06AnalyticsRuleset: Migration = {
  version: 6,
  name: 'analytics ruleset',
  up(db) {
    if (!hasColumn(db, 'analytics_matches', 'ruleset')) {
      db.exec("ALTER TABLE analytics_matches ADD COLUMN ruleset TEXT NOT NULL DEFAULT 'classic'");
    }
  },
};
