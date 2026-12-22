import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import { MIGRATIONS } from './migrations';

export interface OpenedDb {
  db: DatabaseSync;
  secret: string;
}

function runMigrations(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at INTEGER NOT NULL
    );
  `);
  const applied = new Set(
    (db.prepare('SELECT version FROM schema_migrations').all() as Array<{ version: number }>).map(row => row.version),
  );
  for (const migration of MIGRATIONS) {
    if (applied.has(migration.version)) continue;
    db.exec('BEGIN IMMEDIATE');
    try {
      migration.up(db);
      db.prepare('INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)').run(
        migration.version,
        migration.name,
        Date.now(),
      );
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }
}

/** Open (or create) the SQLite database and the persistent auth secret. */
export function openDatabase(dataDir: string, providedSecret?: string): OpenedDb {
  const memory = dataDir === ':memory:';
  if (!memory) mkdirSync(dataDir, { recursive: true, mode: 0o700 });

  const db = new DatabaseSync(memory ? ':memory:' : join(dataDir, 'cardlash.db'));
  if (!memory) {
    try {
      chmodSync(join(dataDir, 'cardlash.db'), 0o600);
    } catch {
      // best effort
    }
  }
  db.exec('PRAGMA journal_mode = WAL');
  db.exec('PRAGMA foreign_keys = ON');
  db.exec('PRAGMA busy_timeout = 5000');
  db.exec('PRAGMA synchronous = NORMAL');
  runMigrations(db);
  db.exec('PRAGMA optimize');

  return { db, secret: providedSecret ?? loadOrCreateSecret(dataDir, memory) };
}

function loadOrCreateSecret(dataDir: string, memory: boolean): string {
  const env = process.env.BETTER_AUTH_SECRET;
  if (env !== undefined && env !== '') {
    if (env.length < 32) {
      throw new Error('BETTER_AUTH_SECRET must be at least 32 characters long.');
    }
    return env;
  }
  if (memory) return randomBytes(32).toString('hex');

  const file = join(dataDir, 'auth-secret');
  if (existsSync(file)) {
    const stored = readFileSync(file, 'utf8').trim();
    if (stored.length >= 32) return stored;
  }
  const secret = randomBytes(32).toString('hex');
  writeFileSync(file, secret, { mode: 0o600 });
  return secret;
}
