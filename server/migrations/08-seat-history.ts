import type { Migration } from './types';

export const migration08SeatHistory: Migration = {
  version: 8,
  name: 'opening seat history per pairing',
  up(db) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS seat_history (
        user_a TEXT NOT NULL,
        user_b TEXT NOT NULL,
        first_user_id TEXT NOT NULL,
        PRIMARY KEY (user_a, user_b)
      );
    `);
  },
};
