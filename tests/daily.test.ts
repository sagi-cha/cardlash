import type { DatabaseSync } from 'node:sqlite';

import { describe, expect, it } from 'vitest';

import { getDailyBoard, getDailyBest, getDailyConfig, listDailyAttempts, recordDailyAttempt, scoreDailyAttempt, utcDateKey } from '../server/daily';
import { openDatabase } from '../server/db';
import { CLASS_IDS } from '../shared/classes';

const DAY = 86_400_000;

function memoryDb(): DatabaseSync {
  const { db } = openDatabase(':memory:');
  db.exec('CREATE TABLE user (id TEXT PRIMARY KEY, name TEXT NOT NULL)');
  return db;
}

function addUser(db: DatabaseSync, id: string, name: string): void {
  db.prepare('INSERT INTO user (id, name) VALUES (?, ?)').run(id, name);
}

describe('daily configuration', () => {
  it('keys the day by UTC and rotates the class pair', () => {
    expect(utcDateKey(Date.UTC(2026, 11, 22, 23, 59))).toBe('2026-12-22');
    expect(utcDateKey(Date.UTC(2026, 11, 23, 0, 0))).toBe('2026-12-23');

    const base = Date.UTC(2026, 0, 1);
    const playerClasses = new Set<string>();
    const seeds = new Set<number>();
    for (let i = 0; i < 6; i++) {
      const date = utcDateKey(base + i * DAY);
      const config = getDailyConfig(date);
      expect(config).toEqual(getDailyConfig(date));
      expect(config.mode).toBe('duels');
      expect(config.difficulty).toBe('hard');
      expect(config.seed).toBeGreaterThanOrEqual(0);
      expect(config.seed).toBeLessThan(2 ** 32);
      expect(config.classes[0]).toBe(CLASS_IDS[config.dayIndex % CLASS_IDS.length]);
      expect(config.classes[1]).toBe(CLASS_IDS[(config.dayIndex + 1) % CLASS_IDS.length]);
      expect(config.classes[0]).not.toBe(config.classes[1]);
      playerClasses.add(config.classes[0]);
      seeds.add(config.seed);
    }
    expect(playerClasses.size).toBe(CLASS_IDS.length);
    expect(seeds.size).toBe(6);
  });

  it('rejects malformed or impossible dates', () => {
    expect(() => getDailyConfig('2026-02-31')).toThrow('Invalid UTC date key');
    expect(() => getDailyConfig('22-12-2026')).toThrow('Invalid UTC date key');
    expect(() => getDailyConfig('')).toThrow('Invalid UTC date key');
  });
});

describe('daily scoring', () => {
  it('adds the win bonus and HP bonus only on a win', () => {
    expect(scoreDailyAttempt({ won: true, rounds: 10, damage: 50, hpLeft: 20 })).toBe(240);
    expect(scoreDailyAttempt({ won: false, rounds: 8, damage: 30, hpLeft: 15 })).toBe(70);
    expect(scoreDailyAttempt({ won: false, rounds: 0, damage: 0, hpLeft: 0 })).toBe(0);
  });
});

describe('daily persistence', () => {
  it('records attempts and keeps the best score per account and day', () => {
    const db = memoryDb();
    addUser(db, 'u1', 'Alice');
    addUser(db, 'u2', 'Bob');

    const first = recordDailyAttempt(db, { userId: 'u1', date: '2026-12-22', won: false, rounds: 5, damage: 12, hpLeft: 3, createdAt: 1000 });
    expect(first.score).toBe(37);
    recordDailyAttempt(db, { userId: 'u1', date: '2026-12-22', won: true, rounds: 9, damage: 40, hpLeft: 12, createdAt: 2000 });
    recordDailyAttempt(db, { userId: 'u1', date: '2026-12-22', won: false, rounds: 6, damage: 18, hpLeft: 0, createdAt: 3000 });
    recordDailyAttempt(db, { userId: 'u1', date: '2026-12-23', won: true, rounds: 1, damage: 1, hpLeft: 1, createdAt: 4000 });

    expect(getDailyBest(db, 'u1', '2026-12-22')).toEqual({ bestScore: 209, attempts: 3 });
    expect(getDailyBest(db, 'u2', '2026-12-22')).toEqual({ bestScore: null, attempts: 0 });
    expect(getDailyBest(db, 'u1', '2026-12-24')).toEqual({ bestScore: null, attempts: 0 });
  });

  it('lists a history newest first, filtered by day and capped by limit', () => {
    const db = memoryDb();
    addUser(db, 'u1', 'Alice');
    addUser(db, 'u2', 'Bob');
    for (const createdAt of [1000, 2000, 3000]) {
      recordDailyAttempt(db, { userId: 'u1', date: '2026-12-22', won: createdAt === 2000, rounds: 1, damage: 1, hpLeft: 1, createdAt });
    }
    recordDailyAttempt(db, { userId: 'u1', date: '2026-12-23', won: false, rounds: 2, damage: 2, hpLeft: 0, createdAt: 4000 });
    recordDailyAttempt(db, { userId: 'u2', date: '2026-12-22', won: false, rounds: 2, damage: 2, hpLeft: 0, createdAt: 5000 });

    const all = listDailyAttempts(db, 'u1');
    expect(all.map(a => [a.date, a.createdAt])).toEqual([
      ['2026-12-23', 4000],
      ['2026-12-22', 3000],
      ['2026-12-22', 2000],
      ['2026-12-22', 1000],
    ]);
    expect(listDailyAttempts(db, 'u1', { date: '2026-12-22' })).toHaveLength(3);
    expect(listDailyAttempts(db, 'u1', { limit: 2 })).toHaveLength(2);
  });

  it('builds the day board from each account best attempt, with shared ranks', () => {
    const db = memoryDb();
    addUser(db, 'u1', 'Alice');
    addUser(db, 'u2', 'Bob');
    addUser(db, 'u3', 'Cara');

    recordDailyAttempt(db, { userId: 'u1', date: '2026-12-22', won: false, rounds: 1, damage: 1, hpLeft: 0, createdAt: 1000 });
    recordDailyAttempt(db, { userId: 'u1', date: '2026-12-22', won: true, rounds: 4, damage: 10, hpLeft: 5, createdAt: 2000 });
    recordDailyAttempt(db, { userId: 'u2', date: '2026-12-22', won: true, rounds: 4, damage: 10, hpLeft: 5, createdAt: 3000 });
    recordDailyAttempt(db, { userId: 'u3', date: '2026-12-22', won: false, rounds: 1, damage: 1, hpLeft: 0, createdAt: 4000 });
    recordDailyAttempt(db, { userId: 'u3', date: '2026-12-23', won: true, rounds: 9, damage: 9, hpLeft: 9, createdAt: 5000 });

    const board = getDailyBoard(db, '2026-12-22');
    expect(board.map(e => [e.userId, e.name, e.score, e.rank])).toEqual([
      ['u1', 'Alice', 140, 1],
      ['u2', 'Bob', 140, 1],
      ['u3', 'Cara', 6, 3],
    ]);
    expect(board[0]?.avatarVersion).toBeNull();
    expect(board[1]?.won).toBe(true);
    expect(getDailyBoard(db, '2026-12-22', 2)).toHaveLength(2);
    expect(getDailyBoard(db, '2026-12-24')).toEqual([]);
  });
});
