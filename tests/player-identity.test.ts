import { DatabaseSync } from 'node:sqlite';

import { describe, expect, it } from 'vitest';

import { migration14PlayerIdentity } from '../server/migrations/14-player-identity';

function userDb(names: Array<string | null>): DatabaseSync {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE user (id TEXT PRIMARY KEY, name TEXT)');
  const insert = db.prepare('INSERT INTO user (id, name) VALUES (?, ?)');
  names.forEach((name, index) => insert.run(`u${index}`, name));
  return db;
}

function storedNames(db: DatabaseSync): Array<string | null> {
  return (db.prepare('SELECT name FROM user ORDER BY rowid').all() as Array<{ name: string | null }>).map(row => row.name);
}

describe('player identity migration', () => {
  it('renames duplicate names before creating the unique index', () => {
    const db = userDb(['Alice', 'alice', 'Bob', 'Alice (2)']);
    migration14PlayerIdentity.up(db);
    expect(storedNames(db)).toEqual(['Alice', 'alice (3)', 'Bob', 'Alice (2)']);
    expect(() => db.prepare('INSERT INTO user (id, name) VALUES (?, ?)').run('u9', 'ALICE')).toThrow();
    // Nameless accounts are allowed and not constrained.
    db.prepare('INSERT INTO user (id, name) VALUES (?, ?)').run('u9', null);
  });

  it('adds the case-insensitive search index', () => {
    const db = userDb(['Alice']);
    migration14PlayerIdentity.up(db);
    const indexes = (
      db
        .prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'user'")
        .all() as Array<{ name: string }>
    ).map(row => row.name);
    expect(indexes).toEqual(expect.arrayContaining(['user_name_unique_idx', 'user_name_nocase_idx']));
  });

  it('skips databases where Better Auth has not created the user table yet', () => {
    const db = new DatabaseSync(':memory:');
    expect(() => migration14PlayerIdentity.up(db)).not.toThrow();
  });
});
