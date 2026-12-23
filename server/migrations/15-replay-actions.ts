import { hasColumn } from './helpers';
import type { Migration } from './types';

/**
 * Exact replay columns for databases created before they existed: the
 * initial state of a live match and the action log stored with a replay.
 * Fresh databases already get them from migrations 12 and 13, so each add
 * is guarded.
 */
export const migration15ReplayActions: Migration = {
  version: 15,
  name: 'exact replay actions',
  up(db) {
    if (!hasColumn(db, 'live_matches', 'initial_json')) {
      db.exec('ALTER TABLE live_matches ADD COLUMN initial_json TEXT');
    }
    if (!hasColumn(db, 'replays', 'initial_state_json')) {
      db.exec('ALTER TABLE replays ADD COLUMN initial_state_json TEXT');
    }
    if (!hasColumn(db, 'replays', 'actions_json')) {
      db.exec('ALTER TABLE replays ADD COLUMN actions_json TEXT');
    }
  },
};
