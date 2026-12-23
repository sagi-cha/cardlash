import type { DatabaseSync } from 'node:sqlite';

/** True when the database already has a table with this name. */
export function hasTable(db: DatabaseSync, name: string): boolean {
  return db.prepare("SELECT 1 AS ok FROM sqlite_master WHERE type = 'table' AND name = ?").get(name) !== undefined;
}

/** True when an existing table already has this column (migrations run on old databases too). */
export function hasColumn(db: DatabaseSync, table: string, column: string): boolean {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
  return columns.some(c => c.name === column);
}
