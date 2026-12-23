import type { DatabaseSync } from 'node:sqlite';

import { describe, expect, it } from 'vitest';

import { openDatabase } from '../server/db';
import { addReplayOwner, deleteReplayOwners, getReplay, listMatchHistory, recordReplay, type ReplayRecordInput } from '../server/replays';
import type { AnalyticsTimelineEntry } from '../shared/analytics';
import type { ReplayActionEntry } from '../shared/competitive';
import { createMatch } from '../shared/engine';
import { anonymizeReplayState } from '../shared/replayRunner';
import type { GameState } from '../shared/types';

function memoryDb(): DatabaseSync {
  const { db } = openDatabase(':memory:');
  db.exec('CREATE TABLE user (id TEXT PRIMARY KEY, name TEXT NOT NULL)');
  return db;
}

function addUser(db: DatabaseSync, id: string, name: string): void {
  db.prepare('INSERT INTO user (id, name) VALUES (?, ?)').run(id, name);
}

const TIMELINE: AnalyticsTimelineEntry[] = [
  { seq: 0, round: 1, seat: 0, kind: 'start', cardId: null, atMs: 1000, data: { mode: 'duels', seats: [] } },
  { seq: 1, round: 1, seat: 0, kind: 'play', cardId: 'strike', atMs: 1100, data: { cost: 1, damage: 6 } },
  { seq: 2, round: 2, seat: 1, kind: 'play', cardId: 'defend', atMs: 1200, data: { ward: 5 } },
  { seq: 3, round: 2, seat: 1, kind: 'end', cardId: null, atMs: 1300, data: { winner: 0, reason: 'hp', hp: [12, 0] } },
];

function replay(overrides: Partial<ReplayRecordInput> = {}): ReplayRecordInput {
  return {
    matchId: 'm1',
    mode: 'duels',
    version: '0.10.0',
    startedAt: 1000,
    endedAt: 2000,
    seed: 123456,
    firstSeat: 1,
    seats: [
      { classId: 'warden', isBot: false },
      { classId: 'assassin', isBot: false },
    ],
    timeline: TIMELINE,
    winner: 0,
    reason: 'hp',
    ...overrides,
  };
}

describe('replay recording', () => {
  it('stores the log anonymously with seats, seed, first seat and result', () => {
    const db = memoryDb();
    recordReplay(db, replay());

    const row = db
      .prepare('SELECT match_id, mode, version, started_at, ended_at, seed, first_seat, seats_json, timeline_json, winner, reason FROM replays WHERE match_id = ?')
      .get('m1') as {
      match_id: string;
      mode: string;
      version: string;
      started_at: number;
      ended_at: number;
      seed: number;
      first_seat: number;
      seats_json: string;
      timeline_json: string;
      winner: number | null;
      reason: string;
    };
    expect(row).toEqual({
      match_id: 'm1',
      mode: 'duels',
      version: '0.10.0',
      started_at: 1000,
      ended_at: 2000,
      seed: 123456,
      first_seat: 1,
      seats_json: JSON.stringify([
        { classId: 'warden', isBot: false },
        { classId: 'assassin', isBot: false },
      ]),
      timeline_json: JSON.stringify(TIMELINE),
      winner: 0,
      reason: 'hp',
    });
  });

  it('never writes user ids or names into the replay log', () => {
    const db = memoryDb();
    addUser(db, 'u1', 'Alice');
    addUser(db, 'u2', 'Bob');
    recordReplay(
      db,
      replay({
        owners: [
          { userId: 'u1', seat: 0 },
          { userId: 'u2', seat: 1 },
        ],
      }),
    );

    const log = db.prepare('SELECT seats_json, timeline_json FROM replays WHERE match_id = ?').get('m1') as {
      seats_json: string;
      timeline_json: string;
    };
    for (const text of [log.seats_json, log.timeline_json]) {
      expect(text).not.toContain('u1');
      expect(text).not.toContain('u2');
      expect(text).not.toContain('Alice');
      expect(text).not.toContain('Bob');
    }
    const owners = db.prepare('SELECT user_id, seat, created_at FROM replay_owners WHERE match_id = ? ORDER BY seat').all('m1') as Array<{
      user_id: string;
      seat: number;
      created_at: number;
    }>;
    expect(owners).toEqual([
      { user_id: 'u1', seat: 0, created_at: 2000 },
      { user_id: 'u2', seat: 1, created_at: 2000 },
    ]);
  });

  it('keeps the first log for a match id and ignores duplicate ownership', () => {
    const db = memoryDb();
    addUser(db, 'u1', 'Alice');
    recordReplay(db, replay({ owners: [{ userId: 'u1', seat: 0 }] }));
    recordReplay(db, replay({ endedAt: 9000, timeline: [], owners: [{ userId: 'u1', seat: 0 }] }));

    const row = db.prepare('SELECT ended_at, timeline_json FROM replays WHERE match_id = ?').get('m1') as {
      ended_at: number;
      timeline_json: string;
    };
    expect(row.ended_at).toBe(2000);
    expect(row.timeline_json).toBe(JSON.stringify(TIMELINE));
    const count = db.prepare('SELECT COUNT(*) AS n FROM replay_owners WHERE match_id = ?').get('m1') as { n: number };
    expect(count.n).toBe(1);
  });

  it('leaves an outer transaction intact when it cannot start its own', () => {
    const db = memoryDb();
    addUser(db, 'u1', 'Alice');
    db.exec('BEGIN IMMEDIATE');
    db.prepare("INSERT INTO user (id, name) VALUES ('u2', 'Bob')").run();
    expect(() => recordReplay(db, replay())).toThrow();
    expect(() => db.exec('COMMIT')).not.toThrow();
    const names = db.prepare('SELECT name FROM user ORDER BY name').all() as Array<{ name: string }>;
    expect(names.map(row => row.name)).toEqual(['Alice', 'Bob']);
    const replays = db.prepare('SELECT COUNT(*) AS n FROM replays').get() as { n: number };
    expect(replays.n).toBe(0);
  });
});

describe('exact replay data', () => {
  const initialState = (): GameState => createMatch({ seed: 99, names: ['Alice', 'Bob'], mode: 'duels' });
  const actionLog = (): ReplayActionEntry[] => [
    { seq: 1, atMs: 1100, seat: 0, kind: 'action', payload: [{ type: 'endTurn', side: 0 }] },
    { seq: 2, atMs: 1200, seat: 1, kind: 'action', payload: { type: 'endTurn', side: 1 } },
    { seq: 3, atMs: 1300, seat: 0, kind: 'draftPick', payload: ['strike'] },
  ];

  it('stores and serves the initial engine state with the action log', () => {
    const db = memoryDb();
    recordReplay(db, replay({ initialState: initialState(), actions: actionLog() }));

    const payload = getReplay(db, 'm1');
    // Names are stripped from the anonymous log; seat names come from ownership.
    expect(payload?.initialState).toEqual(anonymizeReplayState(initialState()));
    expect(payload?.initialState?.players.map(p => p.name)).toEqual(['Player 1', 'Player 2']);
    expect(payload?.actions).toEqual(actionLog());
  });

  it('keeps legacy replays readable without exact data', () => {
    const db = memoryDb();
    recordReplay(db, replay());
    const payload = getReplay(db, 'm1');
    expect(payload?.initialState).toBeNull();
    expect(payload?.actions).toBeNull();
  });

  it('never stores actions without a valid initial state', () => {
    const db = memoryDb();
    recordReplay(db, replay({ initialState: { seed: 1 } as unknown as GameState, actions: actionLog() }));
    const row = db.prepare('SELECT initial_state_json, actions_json FROM replays WHERE match_id = ?').get('m1') as {
      initial_state_json: string | null;
      actions_json: string | null;
    };
    expect(row).toEqual({ initial_state_json: null, actions_json: null });
    expect(getReplay(db, 'm1')?.actions).toBeNull();
  });

  it('filters malformed action entries but keeps the valid ones', () => {
    const db = memoryDb();
    const actions = [
      ...actionLog(),
      { seq: 'x' } as unknown as ReplayActionEntry,
    ];
    recordReplay(db, replay({ initialState: initialState(), actions }));
    expect(getReplay(db, 'm1')?.actions).toEqual(actionLog());
  });

  it('degrades a corrupt action log or initial state to a legacy replay', () => {
    const db = memoryDb();
    recordReplay(db, replay({ initialState: initialState(), actions: actionLog() }));
    db.prepare("UPDATE replays SET actions_json = '{oops' WHERE match_id = 'm1'").run();
    expect(getReplay(db, 'm1')?.initialState).toEqual(anonymizeReplayState(initialState()));
    expect(getReplay(db, 'm1')?.actions).toBeNull();

    db.prepare("UPDATE replays SET initial_state_json = 'null' WHERE match_id = 'm1'").run();
    const payload = getReplay(db, 'm1');
    expect(payload?.initialState).toBeNull();
    expect(payload?.actions).toBeNull();
  });

  it('treats a row with an unknown mode as unavailable', () => {
    const db = memoryDb();
    recordReplay(db, replay());
    db.prepare("UPDATE replays SET mode = 'nope' WHERE match_id = ?").run('m1');
    expect(getReplay(db, 'm1')).toBeNull();
  });
});

describe('replay viewing', () => {
  it('resolves seat names from ownership and falls back to neutral labels', () => {
    const db = memoryDb();
    addUser(db, 'u1', 'Alice');
    addUser(db, 'u2', 'Bob');
    recordReplay(
      db,
      replay({
        owners: [
          { userId: 'u1', seat: 0 },
          { userId: 'u2', seat: 1 },
        ],
      }),
    );

    const payload = getReplay(db, 'm1');
    expect(payload).not.toBeNull();
    expect(payload?.matchId).toBe('m1');
    expect(payload?.mode).toBe('duels');
    expect(payload?.version).toBe('0.10.0');
    expect(payload?.seed).toBe(123456);
    expect(payload?.firstSeat).toBe(1);
    expect(payload?.seats).toEqual([
      { name: 'Alice', classId: 'warden', isBot: false },
      { name: 'Bob', classId: 'assassin', isBot: false },
    ]);
    expect(payload?.timeline).toEqual(TIMELINE);
    expect(payload?.result).toEqual({ winner: 0, reason: 'hp' });

    deleteReplayOwners(db, 'u1');
    const after = getReplay(db, 'm1');
    expect(after?.seats[0]).toEqual({ name: 'Player 1', classId: 'warden', isBot: false });
    expect(after?.seats[1].name).toBe('Bob');
  });

  it('serves a replay by match id to anyone with the link', () => {
    const db = memoryDb();
    recordReplay(
      db,
      replay({
        matchId: 'shared',
        seats: [
          { classId: 'oracle', isBot: false },
          { classId: 'duelist', isBot: true },
        ],
        winner: null,
        reason: 'surrender',
      }),
    );

    const payload = getReplay(db, 'shared');
    expect(payload?.seats).toEqual([
      { name: 'Player 1', classId: 'oracle', isBot: false },
      { name: 'Player 2', classId: 'duelist', isBot: true },
    ]);
    expect(payload?.result).toEqual({ winner: null, reason: 'surrender' });
    expect(getReplay(db, 'missing')).toBeNull();
  });

  it('survives malformed stored JSON', () => {
    const db = memoryDb();
    recordReplay(db, replay());
    db.prepare("UPDATE replays SET seats_json = 'oops', timeline_json = '{}' WHERE match_id = ?").run('m1');
    const payload = getReplay(db, 'm1');
    expect(payload?.seats.map(s => s.name)).toEqual(['Player 1', 'Player 2']);
    expect(payload?.timeline).toEqual([]);
  });
});

describe('match history', () => {
  it('lists owned replays newest first with the opponent and result', () => {
    const db = memoryDb();
    addUser(db, 'u1', 'Alice');
    addUser(db, 'u2', 'Bob');
    recordReplay(
      db,
      replay({
        matchId: 'm1',
        endedAt: 2000,
        winner: 0,
        owners: [
          { userId: 'u1', seat: 0 },
          { userId: 'u2', seat: 1 },
        ],
      }),
    );
    recordReplay(
      db,
      replay({
        matchId: 'm2',
        endedAt: 3000,
        winner: null,
        reason: 'surrender',
        owners: [
          { userId: 'u1', seat: 1 },
          { userId: 'u2', seat: 0 },
        ],
      }),
    );

    expect(listMatchHistory(db, 'u1')).toEqual([
      {
        matchId: 'm2',
        mode: 'duels',
        opponent: 'Bob',
        result: 'draw',
        endedAt: 3000,
        ratingDelta: null,
        replayId: 'm2',
      },
      {
        matchId: 'm1',
        mode: 'duels',
        opponent: 'Bob',
        result: 'win',
        endedAt: 2000,
        ratingDelta: null,
        replayId: 'm1',
      },
    ]);
    expect(listMatchHistory(db, 'u2').map(m => m.result)).toEqual(['draw', 'loss']);
    expect(listMatchHistory(db, 'u1', 1)).toHaveLength(1);
    expect(listMatchHistory(db, 'nobody')).toEqual([]);
  });

  it('labels an unowned bot seat and keeps working after ownership is deleted', () => {
    const db = memoryDb();
    addUser(db, 'u1', 'Alice');
    recordReplay(
      db,
      replay({
        matchId: 'm1',
        seats: [
          { classId: 'warden', isBot: false },
          { classId: 'arcanist', isBot: true },
        ],
        owners: [{ userId: 'u1', seat: 0 }],
      }),
    );

    expect(listMatchHistory(db, 'u1')[0]?.opponent).toBe('Bot');
    expect(deleteReplayOwners(db, 'u1')).toBe(1);
    expect(listMatchHistory(db, 'u1')).toEqual([]);
    expect(getReplay(db, 'm1')).not.toBeNull();
  });

  it('adds ownership without touching an already stored replay', () => {
    const db = memoryDb();
    addUser(db, 'u1', 'Alice');
    recordReplay(db, replay());
    addReplayOwner(db, 'u1', 'm1', 0);
    expect(listMatchHistory(db, 'u1')[0]?.matchId).toBe('m1');
    expect(getReplay(db, 'm1')?.seats[0].name).toBe('Alice');
  });
});
