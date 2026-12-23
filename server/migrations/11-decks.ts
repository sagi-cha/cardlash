import type { Migration } from './types';

export const migration11Decks: Migration = {
  version: 11,
  name: 'custom decks',
  up(db) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS decks (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        name TEXT NOT NULL,
        class_id TEXT NOT NULL,
        cards_json TEXT NOT NULL,
        power INTEGER NOT NULL,
        is_public INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS decks_user_idx ON decks (user_id);
      CREATE TABLE IF NOT EXISTS user_active_deck (
        user_id TEXT PRIMARY KEY,
        deck_id TEXT NOT NULL,
        updated_at INTEGER NOT NULL,
        FOREIGN KEY (deck_id) REFERENCES decks (id) ON DELETE CASCADE
      );
    `);
  },
};
