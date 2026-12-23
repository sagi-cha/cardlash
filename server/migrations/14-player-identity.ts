import type { DatabaseSync } from 'node:sqlite';

import { hasTable } from './helpers';
import type { Migration } from './types';

/**
 * Player names are identities (profiles, ratings and match history look
 * accounts up by name), so they must be unique case-insensitively. The user
 * table belongs to Better Auth and does not exist yet when migrations first run
 * on a fresh database: the migration covers existing databases, and the server
 * re-ensures the indexes after the auth schema is migrated.
 */
export const migration14PlayerIdentity: Migration = {
  version: 14,
  name: 'unique player names and search index',
  up(db) {
    if (!hasTable(db, 'user')) return;
    renameDuplicateNames(db);
    createPlayerIdentityIndexes(db);
  },
};

/** Idempotent: called from the migration and again after Better Auth's migrations. */
export function createPlayerIdentityIndexes(db: DatabaseSync): void {
  db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS user_name_unique_idx
      ON user (lower(name)) WHERE name IS NOT NULL;
    CREATE INDEX IF NOT EXISTS user_name_nocase_idx ON user (name COLLATE NOCASE);
  `);
}

/** Keep the first account per case-insensitive name and suffix the rest ("Alice (2)"). */
function renameDuplicateNames(db: DatabaseSync): void {
  const rows = db
    .prepare('SELECT rowid AS rowId, name FROM user WHERE name IS NOT NULL ORDER BY rowid')
    .all() as unknown as Array<{ rowId: number; name: string }>;
  const used = new Set(rows.map(row => row.name.toLowerCase()));
  const seen = new Set<string>();
  const rename = db.prepare('UPDATE user SET name = ? WHERE rowid = ?');
  for (const row of rows) {
    const key = row.name.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      continue;
    }
    let suffix = 2;
    let candidate = `${row.name} (${suffix})`;
    while (used.has(candidate.toLowerCase())) {
      suffix += 1;
      candidate = `${row.name} (${suffix})`;
    }
    used.add(candidate.toLowerCase());
    rename.run(candidate, row.rowId);
  }
}
