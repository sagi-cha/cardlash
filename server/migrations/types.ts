import type { DatabaseSync } from 'node:sqlite';

/** One ordered schema migration. Released migrations are immutable: append a new version instead. */
export interface Migration {
  version: number;
  name: string;
  up(db: DatabaseSync): void;
}
