import { hasColumn } from './helpers';
import type { Migration } from './types';

export const migration04AnalyticsTimelineMetadata: Migration = {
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
};
