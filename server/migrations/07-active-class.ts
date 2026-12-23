import type { Migration } from './types';

export const migration07ActiveClass: Migration = {
  version: 7,
  name: 'active class per account',
  up(db) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS user_active_class (
        user_id TEXT PRIMARY KEY,
        class_id TEXT NOT NULL
      );
    `);
  },
};
