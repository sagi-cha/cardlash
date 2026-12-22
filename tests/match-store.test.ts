import { describe, expect, it } from 'vitest';

import { createMatch } from '../shared/engine';
import { openDatabase } from '../server/db';
import {
  MatchStore,
  MATCH_RECORD_VERSION,
  parseStoredMatch,
  type StoredMatch,
  type StoredSeat,
} from '../server/matchStore';

function memoryDb(): ReturnType<typeof openDatabase> {
  return openDatabase(':memory:');
}

function seat(name: string, userId: string | null): StoredSeat {
  return { token: `token-${name}`, name, userId, avatarUrl: null, isBot: false, classId: null };
}

function record(overrides: Partial<StoredMatch> = {}): StoredMatch {
  return {
    version: MATCH_RECORD_VERSION,
    matchId: 'match-1',
    roomCode: 'ABCD',
    mode: 'duels',
    status: 'playing',
    startedAt: 1_000,
    updatedAt: 2_000,
    seats: [seat('Alice', 'alice'), seat('Bob', 'bob')],
    state: null,
    draft: null,
    clockSeconds: null,
    clock: null,
    firstSeat: 0,
    rematch: [false, false],
    botDifficulty: null,
    stats: [
      { damageDealt: 0, damageBlocked: 0 },
      { damageDealt: 0, damageBlocked: 0 },
    ],
    seq: 3,
    paused: false,
    pausedRemainingMs: null,
    deadline: null,
    dailyDate: null,
    decks: [null, null],
    analyticsDraftId: null,
    ...overrides,
  };
}

describe('live match store', () => {
  it('creates the live match and action trail tables', () => {
    const { db } = memoryDb();
    const tables = (
      db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'live_match%' ORDER BY name").all() as Array<{
        name: string;
      }>
    ).map(row => row.name);
    expect(tables).toEqual(['live_match_actions', 'live_matches']);
    const indexes = (
      db.prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND name LIKE 'live_matches_%' ORDER BY name").all() as Array<{
        name: string;
      }>
    ).map(row => row.name);
    expect(indexes).toContain('live_matches_seat0_idx');
    expect(indexes).toContain('live_matches_seat1_idx');
    expect(indexes).toContain('live_matches_status_idx');
  });

  it('round-trips a record through SQLite', () => {
    const { db } = memoryDb();
    const store = new MatchStore(db);
    const saved = record();
    store.save(saved);

    const loaded = store.loadAll();
    expect(loaded).toHaveLength(1);
    expect(loaded[0]).toMatchObject({ matchId: 'match-1', roomCode: 'ABCD', mode: 'duels', status: 'playing' });
    expect(loaded[0]?.seats[0]?.userId).toBe('alice');
  });

  it('overwrites the single row per match instead of appending', () => {
    const { db } = memoryDb();
    const store = new MatchStore(db);
    store.save(record({ seq: 1 }));
    store.save(record({ seq: 2 }));

    const rows = db.prepare('SELECT COUNT(*) AS n FROM live_matches').get() as { n: number };
    expect(rows.n).toBe(1);
    expect(store.loadAll()[0]?.seq).toBe(2);
  });

  it('appends the action trail with increasing sequence numbers', () => {
    const { db } = memoryDb();
    const store = new MatchStore(db);
    store.save(record(), { atMs: 10, seat: 0, kind: 'action', payload: { step: 1 } });
    store.save(record({ seq: 4 }), { atMs: 20, seat: 1, kind: 'action', payload: { step: 2 } });

    const trail = store.trailFor('match-1');
    expect(trail.map(entry => entry.seq)).toEqual([1, 2]);
    expect(trail[1]).toMatchObject({ atMs: 20, seat: 1, kind: 'action', payload: { step: 2 } });
  });

  it('keeps the first initial state and never overwrites or clears it', () => {
    const { db } = memoryDb();
    const store = new MatchStore(db);
    const first = createMatch({ seed: 1, names: ['Alice', 'Bob'], mode: 'duels' });
    const second = createMatch({ seed: 2, names: ['Alice', 'Bob'], mode: 'duels' });
    store.save(record({ state: first }), undefined, first);
    store.save(record({ state: second }), undefined, second);
    store.save(record({ state: second }), undefined, null);
    expect(JSON.parse(store.initialJsonFor('match-1') ?? 'null')).toEqual(first);
    expect(store.initialJsonFor('missing')).toBeNull();
  });

  it('finds live matches by either seat through the user indexes', () => {
    const { db } = memoryDb();
    const store = new MatchStore(db);
    store.save(record({ matchId: 'a', seats: [seat('Alice', 'alice'), seat('Bob', 'bob')] }));
    store.save(record({ matchId: 'b', roomCode: 'EFGH', seats: [seat('Carol', 'carol'), seat('Alice', 'alice')] }));

    expect(store.activeForUser('alice').map(r => r.matchId).sort()).toEqual(['a', 'b']);
    expect(store.activeForUser('bob').map(r => r.matchId)).toEqual(['a']);
    expect(store.activeForUser('nobody')).toEqual([]);
  });

  it('does not return finished matches', () => {
    const { db } = memoryDb();
    const store = new MatchStore(db);
    store.save(record({ matchId: 'live' }));
    store.save(record({ matchId: 'done', roomCode: 'ZZZZ', status: 'over' }));
    expect(store.loadAll().map(r => r.matchId)).toEqual(['live']);
    expect(store.activeForUser('alice').map(r => r.matchId)).toEqual(['live']);
  });

  it('deletes the record together with its trail', () => {
    const { db } = memoryDb();
    const store = new MatchStore(db);
    store.save(record(), { atMs: 1, seat: 0, kind: 'action', payload: null });
    store.delete('match-1');
    expect(store.loadAll()).toEqual([]);
    expect(store.trailFor('match-1')).toEqual([]);
  });

  it('drops rows from another record version or with corrupt JSON', () => {
    const { db } = memoryDb();
    const store = new MatchStore(db);
    store.save(record({ matchId: 'old', version: MATCH_RECORD_VERSION + 1 }));
    db.prepare(
      `INSERT INTO live_matches (match_id, room_code, mode, status, started_at, updated_at, record_json)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).run('broken', 'BRKN', 'duels', 'playing', 1, 2, '{not json');
    expect(store.loadAll()).toEqual([]);
    const left = db.prepare('SELECT COUNT(*) AS n FROM live_matches').get() as { n: number };
    expect(left.n).toBe(0);
  });

  it('rejects malformed records when parsing', () => {
    expect(parseStoredMatch('null')).toBeNull();
    expect(parseStoredMatch('{"version":1}')).toBeNull();
    const valid = record();
    expect(parseStoredMatch(JSON.stringify(valid))?.matchId).toBe('match-1');
    expect(parseStoredMatch(JSON.stringify({ ...valid, mode: 'nope' }))).toBeNull();
    expect(parseStoredMatch(JSON.stringify({ ...valid, seats: [] }))).toBeNull();
  });

  it('drops records whose stored game state is not a real engine state', () => {
    const state = createMatch({ seed: 3, names: ['Alice', 'Bob'], mode: 'duels' });
    const valid = record({ state });
    expect(parseStoredMatch(JSON.stringify(valid))?.state?.mode).toBe('duels');

    const broken = [
      { seed: 1 },
      { ...state, players: [] },
      { ...state, active: 7 },
      { ...state, status: 'paused' },
      { ...state, players: [state.players[0], { ...state.players[1], hand: 'nope' }] },
    ];
    for (const bad of broken) {
      expect(parseStoredMatch(JSON.stringify({ ...valid, state: bad }))).toBeNull();
    }

    const { db } = memoryDb();
    const store = new MatchStore(db);
    store.save({ ...valid, matchId: 'corrupt-state', state: { seed: 1 } as unknown as StoredMatch['state'] });
    expect(store.loadAll()).toEqual([]);
    expect((db.prepare('SELECT COUNT(*) AS n FROM live_matches').get() as { n: number }).n).toBe(0);
  });
});
