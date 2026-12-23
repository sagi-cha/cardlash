import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DatabaseSync } from 'node:sqlite';
import type { WebSocket } from 'ws';

import { CARDS } from '../shared/cards';
import { CLASS_CARDS } from '../shared/classes';
import type { ActiveMatchesMessage, DeckCard, ReplayActionEntry } from '../shared/competitive';
import type { ServerMessage } from '../shared/protocol';
import { STANDARD_POOL } from '../shared/pools';
import { runReplay } from '../shared/replayRunner';
import type { CardId, ClassId, GameMode, GameState, PlayerIndex } from '../shared/types';
import { getDailyConfig, utcDateKey } from '../server/daily';
import { openDatabase } from '../server/db';
import { createDeck, setActiveDeck, validateDeck, type SavedDeck } from '../server/decks';
import { MatchStore } from '../server/matchStore';
import { RoomManager, type RoomManagerOptions } from '../server/rooms';
import { recordMatch, setActiveClass } from '../server/stats';

type Handler = (...args: unknown[]) => void;

/** Minimal WebSocket stand-in for driving the room manager without a network. */
class FakeSocket {
  readyState = 1;
  readonly sent: string[] = [];
  private readonly handlers = new Map<string, Handler[]>();

  on(event: string, handler: Handler): void {
    const list = this.handlers.get(event) ?? [];
    list.push(handler);
    this.handlers.set(event, list);
  }

  emit(event: string, ...args: unknown[]): void {
    for (const handler of this.handlers.get(event) ?? []) handler(...args);
  }

  send(data: string): void {
    this.sent.push(data);
  }

  ping(): void {
    this.emit('pong');
  }

  terminate(): void {
    this.readyState = 3;
  }

  close(): void {
    this.readyState = 3;
    this.emit('close');
  }

  say(message: unknown): void {
    this.emit('message', Buffer.from(JSON.stringify(message)));
  }

  messages(): ServerMessage[] {
    return this.sent.map(raw => JSON.parse(raw) as ServerMessage);
  }

  last<T extends ServerMessage['type']>(type: T): Extract<ServerMessage, { type: T }> | undefined {
    return [...this.messages()].reverse().find(
      (message): message is Extract<ServerMessage, { type: T }> => message.type === type,
    );
  }
}

const managers: RoomManager[] = [];

afterEach(() => {
  for (const rooms of managers.splice(0)) rooms.dispose();
  vi.useRealTimers();
});

function makeRooms(db: DatabaseSync, options: Partial<RoomManagerOptions> = {}): RoomManager {
  const rooms = new RoomManager({ db, seed: () => 42, queueRandom: () => 0, botDelayMs: 1, ...options });
  managers.push(rooms);
  return rooms;
}

function connect(db: DatabaseSync, rooms: RoomManager, socket: FakeSocket, id: string, name: string): void {
  // Account-owned tables reference user(id); the room tests only need the key.
  db.prepare('INSERT OR IGNORE INTO user (id, name) VALUES (?, ?)').run(id, name);
  rooms.connect(socket as unknown as WebSocket, { id, name });
}

function memoryDb(): DatabaseSync {
  const { db } = openDatabase(':memory:');
  db.exec('CREATE TABLE user (id TEXT PRIMARY KEY, name TEXT NOT NULL)');
  return db;
}

function matchIdFor(db: DatabaseSync, userId: string): string {
  const record = new MatchStore(db).activeForUser(userId)[0];
  if (!record) throw new Error(`no live match for ${userId}`);
  return record.matchId;
}

function lastUpdate(socket: FakeSocket): Extract<ServerMessage, { type: 'matchUpdate' }> | undefined {
  return socket.last('matchUpdate');
}

function activeMatches(socket: FakeSocket): ActiveMatchesMessage | undefined {
  return socket.last('activeMatches');
}

function queueTwo(
  db: DatabaseSync,
  alice: FakeSocket,
  bob: FakeSocket,
  modes: GameMode[],
  extra: { clock?: 300 | 900 | 1440 } = {},
): void {
  alice.say({ type: 'queueJoin', modes, ...extra });
  bob.say({ type: 'queueJoin', modes, ...extra });
  expect(matchIdFor(db, 'alice')).toBeTruthy();
}

/** A legal 40-card deck for one class: the 18 cheapest pool cards twice plus two class cards twice. */
function seedDeck(db: DatabaseSync, userId: string, classId: ClassId): SavedDeck {
  setActiveClass(db, userId, classId);
  const classCards = [...CLASS_CARDS[classId]].sort((a, b) => CARDS[a].cost - CARDS[b].cost);
  const pool = [...STANDARD_POOL].sort((a, b) => CARDS[a].cost - CARDS[b].cost).slice(0, 18);
  const cards: DeckCard[] = pool.map(cardId => ({ cardId, copies: 2 }));
  cards.push({ cardId: classCards[0]!, copies: 2 }, { cardId: classCards[1]!, copies: 2 });
  expect(validateDeck(classId, cards)).toEqual([]);
  const created = createDeck(db, userId, { name: 'Test deck', classId, cards, isPublic: false });
  if (!created.ok) throw new Error(`test deck rejected: ${created.errors.map(e => e.message).join(', ')}`);
  setActiveDeck(db, userId, created.deck.id);
  return created.deck;
}

describe('live match persistence and rejoin', () => {
  it('rehydrates a live match after a restart and lets both players rejoin by account', () => {
    const db = memoryDb();
    const roomsA = makeRooms(db);
    const alice1 = new FakeSocket();
    const bob1 = new FakeSocket();
    connect(db, roomsA, alice1, 'alice', 'Alice');
    connect(db, roomsA, bob1, 'bob', 'Bob');
    queueTwo(db, alice1, bob1, ['duels']);
    const matchId = matchIdFor(db, 'alice');

    roomsA.dispose();

    const roomsB = makeRooms(db);
    const alice2 = new FakeSocket();
    const bob2 = new FakeSocket();
    connect(db, roomsB, alice2, 'alice', 'Alice');
    connect(db, roomsB, bob2, 'bob', 'Bob');

    const summary = activeMatches(alice2)?.matches[0];
    expect(summary).toMatchObject({ matchId, mode: 'duels', opponent: 'Bob' });
    expect(summary?.startedAt).toBeGreaterThan(0);

    alice2.say({ type: 'rejoinMatch', matchId });
    bob2.say({ type: 'rejoinMatch', matchId });
    expect(alice2.last('session')?.code).toBeTruthy();
    expect(lastUpdate(alice2)?.initial).toBe(true);
    expect(lastUpdate(bob2)?.initial).toBe(true);
    expect(lastUpdate(alice2)?.snapshot.planning).toBe(true);

    alice2.say({ type: 'endTurn' });
    bob2.say({ type: 'endTurn' });
    expect(lastUpdate(alice2)?.snapshot.planning).toBe(false);
    expect(lastUpdate(bob2)?.snapshot.turn).toBe(2);
  });

  it('keeps the exact replay intact across a restart', () => {
    const db = memoryDb();
    const roomsA = makeRooms(db);
    const alice1 = new FakeSocket();
    const bob1 = new FakeSocket();
    connect(db, roomsA, alice1, 'alice', 'Alice');
    connect(db, roomsA, bob1, 'bob', 'Bob');
    queueTwo(db, alice1, bob1, ['duels']);
    const matchId = matchIdFor(db, 'alice');
    // A couple of actions before the restart, so the trail has a prefix.
    alice1.say({ type: 'endTurn' });
    bob1.say({ type: 'endTurn' });
    roomsA.dispose();

    const roomsB = makeRooms(db);
    const alice2 = new FakeSocket();
    const bob2 = new FakeSocket();
    connect(db, roomsB, alice2, 'alice', 'Alice');
    connect(db, roomsB, bob2, 'bob', 'Bob');
    alice2.say({ type: 'rejoinMatch', matchId });
    bob2.say({ type: 'rejoinMatch', matchId });
    alice2.say({ type: 'endTurn' });
    bob2.say({ type: 'endTurn' });
    bob2.say({ type: 'resignMatch', matchId });

    const exact = db
      .prepare('SELECT initial_state_json, actions_json FROM replays WHERE match_id = ?')
      .get(matchId) as { initial_state_json: string | null; actions_json: string | null };
    expect(exact.initial_state_json).toBeTruthy();
    const initial = JSON.parse(exact.initial_state_json ?? 'null') as GameState;
    const actions = JSON.parse(exact.actions_json ?? 'null') as ReplayActionEntry[];
    // The trail spans both server lifetimes: pre-restart actions are not lost.
    expect(actions.length).toBeGreaterThan(4);
    const replayed = runReplay(initial, actions);
    expect(replayed.status).toBe('over');
    expect(replayed.winner).toBe(0);
    expect(replayed.reason).toBe('surrender');
  });

  it('transfers a seat to the reconnecting device and closes the old connection', () => {
    const db = memoryDb();
    const rooms = makeRooms(db);
    const alice1 = new FakeSocket();
    const bob = new FakeSocket();
    connect(db, rooms, alice1, 'alice', 'Alice');
    connect(db, rooms, bob, 'bob', 'Bob');
    queueTwo(db, alice1, bob, ['duels']);
    const matchId = matchIdFor(db, 'alice');

    const alice2 = new FakeSocket();
    connect(db, rooms, alice2, 'alice', 'Alice');
    alice2.say({ type: 'rejoinMatch', matchId });

    expect(alice1.readyState).toBe(3);
    expect(lastUpdate(alice2)?.initial).toBe(true);
    expect(lastUpdate(alice2)?.snapshot.you).toBe(lastUpdate(alice1)?.snapshot.you);
  });

  it('resigns a match as a loss, records the replay, and frees the seat', () => {
    const db = memoryDb();
    const rooms = makeRooms(db);
    const alice = new FakeSocket();
    const bob = new FakeSocket();
    connect(db, rooms, alice, 'alice', 'Alice');
    connect(db, rooms, bob, 'bob', 'Bob');
    queueTwo(db, alice, bob, ['duels']);
    const matchId = matchIdFor(db, 'alice');

    bob.say({ type: 'resignMatch', matchId });

    const over = lastUpdate(alice);
    expect(over?.snapshot.status).toBe('over');
    expect(over?.snapshot.reason).toBe('surrender');
    expect(over?.snapshot.winner).toBe(0);
    expect(new MatchStore(db).activeForUser('bob')).toEqual([]);

    const replay = db
      .prepare('SELECT match_id, mode, winner, reason FROM replays WHERE match_id = ?')
      .get(matchId) as { match_id: string; mode: string; winner: number; reason: string } | undefined;
    expect(replay).toMatchObject({ mode: 'duels', winner: 0, reason: 'surrender' });
    const owners = db
      .prepare('SELECT user_id, seat FROM replay_owners WHERE match_id = ? ORDER BY seat')
      .all(matchId) as unknown as Array<{ user_id: string; seat: number }>;
    expect(owners).toEqual([
      { user_id: 'alice', seat: 0 },
      { user_id: 'bob', seat: 1 },
    ]);

    // The exact initial state and action log are stored with the replay and
    // reproduce the same finished board the players saw.
    const exact = db
      .prepare('SELECT initial_state_json, actions_json FROM replays WHERE match_id = ?')
      .get(matchId) as { initial_state_json: string | null; actions_json: string | null };
    expect(exact.initial_state_json).toBeTruthy();
    const initial = JSON.parse(exact.initial_state_json ?? 'null') as GameState;
    const actions = JSON.parse(exact.actions_json ?? 'null') as ReplayActionEntry[];
    expect(actions[actions.length - 1]).toMatchObject({
      kind: 'action',
      payload: [{ type: 'surrender', side: 1 }],
    });
    const replayed = runReplay(initial, actions);
    expect(replayed.status).toBe('over');
    expect(replayed.winner).toBe(0);
    expect(replayed.reason).toBe('surrender');

    bob.say({ type: 'queueJoin', modes: ['duels'] });
    expect(bob.last('queueState')?.inQueue).toBe(true);
  });

  it('records an exact multi-action replay that reproduces the final board', () => {
    const db = memoryDb();
    const rooms = makeRooms(db);
    const alice = new FakeSocket();
    const bob = new FakeSocket();
    connect(db, rooms, alice, 'alice', 'Alice');
    connect(db, rooms, bob, 'bob', 'Bob');
    queueTwo(db, alice, bob, ['duels']);
    const matchId = matchIdFor(db, 'alice');

    // First round: both lock in; then one normal turn each.
    alice.say({ type: 'endTurn' });
    bob.say({ type: 'endTurn' });
    alice.say({ type: 'endTurn' });
    bob.say({ type: 'endTurn' });
    bob.say({ type: 'resignMatch', matchId });

    const exact = db
      .prepare('SELECT initial_state_json, actions_json FROM replays WHERE match_id = ?')
      .get(matchId) as { initial_state_json: string | null; actions_json: string | null };
    expect(exact.initial_state_json).toBeTruthy();
    const initial = JSON.parse(exact.initial_state_json ?? 'null') as GameState;
    const actions = JSON.parse(exact.actions_json ?? 'null') as ReplayActionEntry[];
    // The anonymous log carries no display names.
    expect(initial.players.map(p => p.name)).toEqual(['Player 1', 'Player 2']);
    expect(actions.length).toBeGreaterThan(4);
    expect(actions[actions.length - 1]).toMatchObject({ kind: 'action', payload: [{ type: 'surrender', side: 1 }] });

    const replayed = runReplay(initial, actions);
    expect(replayed.status).toBe('over');
    expect(replayed.winner).toBe(0);
    expect(replayed.reason).toBe('surrender');
    // The stored initial state is the real opening board, not the final one.
    expect(replayed.turn).not.toBe(initial.turn);
  });

  it('keeps bot matches as practice: no stats rows, replay owned by the human only', () => {
    const db = memoryDb();
    const rooms = makeRooms(db, { recordMatch: records => recordMatch(db, records) });
    const alice = new FakeSocket();
    connect(db, rooms, alice, 'alice', 'Alice');
    alice.say({ type: 'playBot' });
    alice.say({ type: 'surrender' });
    expect(lastUpdate(alice)?.snapshot.status).toBe('over');

    const stats = db.prepare('SELECT COUNT(*) AS n FROM user_mode_stats').get() as { n: number };
    expect(stats.n).toBe(0);
    const owners = db.prepare('SELECT user_id, seat FROM replay_owners ORDER BY seat').all() as unknown as Array<{
      user_id: string;
      seat: number;
    }>;
    expect(owners).toEqual([{ user_id: 'alice', seat: 0 }]);
  });

  it('plays the seeded daily challenge and records its attempt', () => {
    const db = memoryDb();
    const rooms = makeRooms(db, { recordMatch: records => recordMatch(db, records) });
    const alice = new FakeSocket();
    connect(db, rooms, alice, 'alice', 'Alice');
    alice.say({ type: 'playDaily' });

    const config = getDailyConfig(utcDateKey(Date.now()));
    const first = lastUpdate(alice);
    expect(first?.snapshot.mode).toBe('duels');
    expect(first?.snapshot.players[0].classId).toBe(config.classes[0]);
    expect(first?.snapshot.players[1].classId).toBe(config.classes[1]);
    expect(first?.snapshot.players[1].isBot).toBe(true);

    const stored = new MatchStore(db).activeForUser('alice')[0];
    expect(stored?.dailyDate).toBe(config.date);
    expect(stored?.state?.seed).toBe(config.seed);

    // The same seed and class pair deal the same opening hand to every player.
    const bob = new FakeSocket();
    connect(db, rooms, bob, 'bob', 'Bob');
    bob.say({ type: 'playDaily' });
    expect(lastUpdate(bob)?.snapshot.players[0].hand.map(card => card.cardId)).toEqual(
      first?.snapshot.players[0].hand.map(card => card.cardId),
    );

    alice.say({ type: 'surrender' });
    const over = lastUpdate(alice);
    expect(over?.snapshot.status).toBe('over');

    const attempt = db
      .prepare('SELECT date, score, won, rounds, damage, hp_left FROM daily_scores WHERE user_id = ?')
      .get('alice') as { date: string; score: number; won: number; rounds: number; damage: number; hp_left: number } | undefined;
    expect(attempt?.date).toBe(config.date);
    expect(attempt?.won).toBe(0);
    expect(attempt?.rounds).toBe(over?.snapshot.turn);

    // A daily is a bot match: practice mode writes no per-mode stats for either seat.
    const stats = db
      .prepare("SELECT COUNT(*) AS n FROM user_mode_stats WHERE user_id IN ('alice', 'bot-cardlash')")
      .get() as { n: number };
    expect(stats.n).toBe(0);

    const replay = db.prepare('SELECT match_id FROM replays WHERE match_id = ?').get(stored?.matchId) as
      | { match_id: string }
      | undefined;
    expect(replay?.match_id).toBe(stored?.matchId);
  });

  it('starts ranked matches with both saved decks and pushes rating changes to the seats', () => {
    const db = memoryDb();
    const rooms = makeRooms(db);
    const alice = new FakeSocket();
    const bob = new FakeSocket();
    connect(db, rooms, alice, 'alice', 'Alice');
    connect(db, rooms, bob, 'bob', 'Bob');
    const aliceDeck = seedDeck(db, 'alice', 'warden');
    const bobDeck = seedDeck(db, 'bob', 'assassin');
    queueTwo(db, alice, bob, ['ranked']);
    const matchId = matchIdFor(db, 'alice');

    const stored = new MatchStore(db).activeForUser('alice')[0];
    expect(stored?.decks[0]?.id).toBe(aliceDeck.id);
    expect(stored?.decks[1]?.id).toBe(bobDeck.id);
    const state = stored?.state;
    expect(state?.mode).toBe('ranked');
    const deckCards = [
      [...aliceDeck.cards].flatMap(card => Array<CardId>(card.copies).fill(card.cardId)),
      [...bobDeck.cards].flatMap(card => Array<CardId>(card.copies).fill(card.cardId)),
    ];
    for (const seat of [0, 1] as PlayerIndex[]) {
      const player = state?.players[seat];
      const dealt = [...(player?.draw ?? []), ...(player?.hand ?? []), ...(player?.discard ?? []), ...(player?.queued ?? [])].map(card => card.cardId);
      expect(dealt).toHaveLength(40);
      expect(dealt.every(cardId => deckCards[seat]?.includes(cardId))).toBe(true);
    }

    bob.say({ type: 'resignMatch', matchId });
    const aliceChange = alice.last('ratingUpdate');
    const bobChange = bob.last('ratingUpdate');
    expect(aliceChange?.delta).toBeGreaterThan(0);
    expect(bobChange?.delta).toBeLessThan(0);
    expect(aliceChange?.rating).toBe(1000 + (aliceChange?.delta ?? 0));
    expect(bobChange?.rating).toBe(1000 + (bobChange?.delta ?? 0));

    const history = db.prepare('SELECT COUNT(*) AS n FROM rating_history WHERE match_id = ?').get(matchId) as { n: number };
    expect(history.n).toBe(2);
  });

  it('sends both played decks to each seat at match start and on rejoin', () => {
    const db = memoryDb();
    const roomsA = makeRooms(db);
    const alice1 = new FakeSocket();
    const bob1 = new FakeSocket();
    connect(db, roomsA, alice1, 'alice', 'Alice');
    connect(db, roomsA, bob1, 'bob', 'Bob');
    const aliceDeck = seedDeck(db, 'alice', 'warden');
    const bobDeck = seedDeck(db, 'bob', 'assassin');
    queueTwo(db, alice1, bob1, ['ranked']);
    const matchId = matchIdFor(db, 'alice');

    const expected = [
      { seat: 0, name: aliceDeck.name, classId: 'warden', cards: aliceDeck.cards, power: aliceDeck.power },
      { seat: 1, name: bobDeck.name, classId: 'assassin', cards: bobDeck.cards, power: bobDeck.power },
    ];
    for (const socket of [alice1, bob1]) {
      expect(socket.last('matchDecks')?.decks).toEqual(expected);
      expect(Object.keys(socket.last('matchDecks')?.decks[0] ?? {}).sort()).toEqual(['cards', 'classId', 'name', 'power', 'seat']);
    }

    roomsA.dispose();
    const roomsB = makeRooms(db);
    const alice2 = new FakeSocket();
    connect(db, roomsB, alice2, 'alice', 'Alice');
    alice2.say({ type: 'rejoinMatch', matchId });
    expect(alice2.last('matchDecks')?.decks).toEqual(expected);
  });

  it('charges restart downtime to the running clock and times the match out', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-22T12:00:00Z'));
    const db = memoryDb();
    const roomsA = makeRooms(db);
    const alice1 = new FakeSocket();
    const bob1 = new FakeSocket();
    connect(db, roomsA, alice1, 'alice', 'Alice');
    connect(db, roomsA, bob1, 'bob', 'Bob');
    seedDeck(db, 'alice', 'warden');
    seedDeck(db, 'bob', 'warden');
    queueTwo(db, alice1, bob1, ['timed'], { clock: 300 });
    const matchId = matchIdFor(db, 'alice');

    alice1.say({ type: 'endTurn' });
    bob1.say({ type: 'endTurn' });
    const running = alice1.last('clockState')?.running;
    expect(running).not.toBeNull();

    vi.advanceTimersByTime(60_000);
    roomsA.dispose();

    const roomsB = makeRooms(db);
    const alice2 = new FakeSocket();
    connect(db, roomsB, alice2, 'alice', 'Alice');
    alice2.say({ type: 'rejoinMatch', matchId });
    const clock = alice2.last('clockState');
    const mySeat = lastUpdate(alice2)?.snapshot.you ?? 0;
    const expectedMine = running === mySeat ? 240_000 : 300_000;
    const expectedFoe = running === mySeat ? 300_000 : 240_000;
    expect(clock?.yourMs).toBe(expectedMine);
    expect(clock?.oppMs).toBe(expectedFoe);

    vi.advanceTimersByTime(240_000);
    const over = lastUpdate(alice2);
    expect(over?.snapshot.status).toBe('over');
    expect(over?.snapshot.reason).toBe('timeout');
    expect(new MatchStore(db).activeForUser('alice')).toEqual([]);
  });

  it('resumes an in-progress draft from the same offer after a restart', () => {
    const db = memoryDb();
    const roomsA = makeRooms(db);
    const alice1 = new FakeSocket();
    connect(db, roomsA, alice1, 'alice', 'Alice');
    alice1.say({ type: 'playBot', mode: 'drafts' });
    const offer = alice1.last('draftState')?.draft.offer ?? [];
    expect(offer.length).toBeGreaterThan(0);
    const matchId = matchIdFor(db, 'alice');

    roomsA.dispose();
    const roomsB = makeRooms(db);
    const alice2 = new FakeSocket();
    connect(db, roomsB, alice2, 'alice', 'Alice');
    expect(activeMatches(alice2)?.matches[0]).toMatchObject({ matchId, mode: 'drafts' });
    alice2.say({ type: 'rejoinMatch', matchId });
    const resumed = alice2.last('draftState')?.draft;
    expect(resumed?.offer).toEqual(offer);
    expect(resumed?.round).toBe(1);

    alice2.say({ type: 'draftPick', cardIds: offer.slice(0, 3) });
    expect(alice2.last('draftState')?.draft.round).toBe(2);
    expect(alice2.last('draftState')?.draft.deck).toHaveLength(3);
  });

  it('prunes a live-match row that is older than any clock could run', () => {
    const db = memoryDb();
    const roomsA = makeRooms(db);
    const alice = new FakeSocket();
    const bob = new FakeSocket();
    connect(db, roomsA, alice, 'alice', 'Alice');
    connect(db, roomsA, bob, 'bob', 'Bob');
    queueTwo(db, alice, bob, ['duels']);
    const matchId = matchIdFor(db, 'alice');
    db.prepare('UPDATE live_matches SET updated_at = ? WHERE match_id = ?').run(
      Date.now() - 25 * 60 * 60 * 1000,
      matchId,
    );
    roomsA.dispose();

    makeRooms(db);
    expect(new MatchStore(db).activeForUser('alice')).toEqual([]);
  });

  it('exports active-match metadata with the remaining clock', () => {
    const db = memoryDb();
    const rooms = makeRooms(db);
    const alice = new FakeSocket();
    const bob = new FakeSocket();
    connect(db, rooms, alice, 'alice', 'Alice');
    connect(db, rooms, bob, 'bob', 'Bob');
    seedDeck(db, 'alice', 'warden');
    seedDeck(db, 'bob', 'warden');
    queueTwo(db, alice, bob, ['timed'], { clock: 300 });
    const matchId = matchIdFor(db, 'alice');

    const exported = rooms.activeMatchExportFor('alice');
    expect(exported).toHaveLength(1);
    expect(exported[0]).toMatchObject({ matchId, mode: 'timed', opponent: 'Bob' });
    expect(exported[0]?.startedAt).toBeGreaterThan(0);
    expect(exported[0]?.clock?.yourMs).toBeGreaterThan(0);
    expect(exported[0]?.clock?.oppMs).toBe(300_000);
  });

  it('refuses to rejoin a match the account is not a player in', () => {
    const db = memoryDb();
    const rooms = makeRooms(db);
    const alice = new FakeSocket();
    const bob = new FakeSocket();
    connect(db, rooms, alice, 'alice', 'Alice');
    connect(db, rooms, bob, 'bob', 'Bob');
    queueTwo(db, alice, bob, ['duels']);
    const matchId = matchIdFor(db, 'alice');

    const carol = new FakeSocket();
    connect(db, rooms, carol, 'carol', 'Carol');
    carol.say({ type: 'rejoinMatch', matchId });
    expect(carol.last('error')?.code).toBe('NOT_IN_ROOM');
    expect(carol.last('session')).toBeUndefined();
    expect(alice.readyState).toBe(1);
  });

  it('drops a deleted account from the queue and ends its live match as a resignation', () => {
    const db = memoryDb();
    const rooms = makeRooms(db);
    const alice = new FakeSocket();
    const bob = new FakeSocket();
    connect(db, rooms, alice, 'alice', 'Alice');
    connect(db, rooms, bob, 'bob', 'Bob');

    alice.say({ type: 'queueJoin', modes: ['duels'] });
    expect(rooms.queueCount()).toBe(1);
    rooms.purgeUser('alice');
    expect(rooms.queueCount()).toBe(0);
    expect(alice.readyState).toBe(3);

    const alice2 = new FakeSocket();
    connect(db, rooms, alice2, 'alice', 'Alice');
    queueTwo(db, alice2, bob, ['duels']);
    const matchId = matchIdFor(db, 'alice');

    rooms.purgeUser('alice');
    const over = lastUpdate(bob);
    expect(over?.snapshot.status).toBe('over');
    expect(over?.snapshot.reason).toBe('surrender');
    expect(over?.snapshot.winner).toBe(1);
    expect(new MatchStore(db).activeForUser('alice')).toEqual([]);
    expect(new MatchStore(db).activeForUser('bob')).toEqual([]);
    expect(matchId).toBeTruthy();
  });

  it('skips replay ownership, daily and rating writes for an account that no longer exists', () => {
    const db = memoryDb();
    const rooms = makeRooms(db, { recordMatch: records => recordMatch(db, records) });
    const alice = new FakeSocket();
    const bob = new FakeSocket();
    connect(db, rooms, alice, 'alice', 'Alice');
    connect(db, rooms, bob, 'bob', 'Bob');
    seedDeck(db, 'alice', 'warden');
    seedDeck(db, 'bob', 'warden');
    queueTwo(db, alice, bob, ['ranked']);
    const matchId = matchIdFor(db, 'bob');
    // Deletion racing the match end: the account row is already gone when it finishes.
    db.prepare("DELETE FROM user WHERE id = 'alice'").run();

    bob.say({ type: 'resignMatch', matchId });

    expect(db.prepare('SELECT COUNT(*) AS n FROM ratings').get()).toEqual({ n: 0 });
    expect(db.prepare('SELECT COUNT(*) AS n FROM rating_history').get()).toEqual({ n: 0 });
    const statRows = db.prepare('SELECT user_id FROM user_mode_stats ORDER BY user_id').all() as unknown as Array<{
      user_id: string;
    }>;
    expect(statRows).toEqual([{ user_id: 'bob' }]);
    const owners = db.prepare('SELECT user_id FROM replay_owners ORDER BY user_id').all() as unknown as Array<{
      user_id: string;
    }>;
    expect(owners).toEqual([{ user_id: 'bob' }]);
    expect(db.prepare('SELECT COUNT(*) AS n FROM replays WHERE match_id = ?').get(matchId)).toEqual({ n: 1 });
  });
});

describe('room manager resilience', () => {
  it('never starts a timed or ranked match when a queued deck is gone', () => {
    const db = memoryDb();
    const rooms = makeRooms(db);
    const alice = new FakeSocket();
    const bob = new FakeSocket();
    connect(db, rooms, alice, 'alice', 'Alice');
    connect(db, rooms, bob, 'bob', 'Bob');
    seedDeck(db, 'alice', 'warden');
    seedDeck(db, 'bob', 'warden');
    alice.say({ type: 'queueJoin', modes: ['ranked'] });
    // The deck disappears while Alice waits (deleted or changed from another tab).
    setActiveDeck(db, 'alice', null);
    bob.say({ type: 'queueJoin', modes: ['ranked'] });

    expect(alice.last('session')).toBeUndefined();
    expect(bob.last('session')).toBeUndefined();
    expect(alice.last('error')?.code).toBe('ILLEGAL_ACTION');
    expect(bob.last('error')?.code).toBe('ILLEGAL_ACTION');
    expect(new MatchStore(db).activeForUser('alice')).toEqual([]);
    expect(new MatchStore(db).activeForUser('bob')).toEqual([]);
    expect(rooms.queueCount()).toBe(0);
  });

  it('cleans up a clocked room when both seats leave during planning', () => {
    vi.useFakeTimers();
    const db = memoryDb();
    const rooms = makeRooms(db);
    const alice = new FakeSocket();
    const bob = new FakeSocket();
    connect(db, rooms, alice, 'alice', 'Alice');
    connect(db, rooms, bob, 'bob', 'Bob');
    seedDeck(db, 'alice', 'warden');
    seedDeck(db, 'bob', 'warden');
    queueTwo(db, alice, bob, ['timed'], { clock: 300 });

    // Round-1 planning stops the clock: a disconnect is not charged, so grace applies.
    alice.close();
    bob.close();
    vi.advanceTimersByTime(61_000);
    expect(new MatchStore(db).activeForUser('alice')).toEqual([]);
  });

  it('does not auto-play a restored turn-timer match with nobody connected', () => {
    vi.useFakeTimers();
    const db = memoryDb();
    const roomsA = makeRooms(db, { botDelayMs: 500 });
    const alice1 = new FakeSocket();
    connect(db, roomsA, alice1, 'alice', 'Alice');
    alice1.say({ type: 'playBot', mode: 'duels' });
    const before = new MatchStore(db).activeForUser('alice')[0];
    expect(before).toBeDefined();
    roomsA.dispose();

    makeRooms(db, { botDelayMs: 500 });
    vi.advanceTimersByTime(1_000);
    // The bot timer fired, but the human seat's grace keeps it from acting.
    expect(new MatchStore(db).activeForUser('alice')[0]?.seq).toBe(before?.seq);
    vi.advanceTimersByTime(60_000);
    expect(new MatchStore(db).activeForUser('alice')).toEqual([]);
  });

  it('reports every waiting player in the queue state', () => {
    const db = memoryDb();
    const rooms = makeRooms(db);
    const alice = new FakeSocket();
    const bob = new FakeSocket();
    connect(db, rooms, alice, 'alice', 'Alice');
    connect(db, rooms, bob, 'bob', 'Bob');
    alice.say({ type: 'queueJoin', modes: ['duels'] });
    bob.say({ type: 'queueJoin', modes: ['quicks'] });
    expect(alice.last('queueState')?.waiting).toBe(2);
    expect(bob.last('queueState')?.waiting).toBe(2);
  });

  it('keeps the connection usable when a message handler throws', () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const rooms = new RoomManager({
        queueRandom: () => {
          throw new Error('boom');
        },
      });
      managers.push(rooms);
      const alice = new FakeSocket();
      const bob = new FakeSocket();
      rooms.connect(alice as unknown as WebSocket, { id: 'alice', name: 'Alice' });
      rooms.connect(bob as unknown as WebSocket, { id: 'bob', name: 'Bob' });
      alice.say({ type: 'queueJoin', modes: ['duels'] });
      bob.say({ type: 'queueJoin', modes: ['duels'] });

      expect(bob.last('error')?.code).toBe('INVALID_MESSAGE');
      expect(alice.readyState).toBe(1);
      expect(bob.readyState).toBe(1);
      // The socket still works after the guard.
      alice.say({ type: 'queueLeave' });
      expect(alice.last('queueState')?.inQueue).toBe(false);
      expect(errors).toHaveBeenCalled();
    } finally {
      errors.mockRestore();
    }
  });

  it('keeps a room working when an optional lookup throws', () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const rooms = new RoomManager({
        avatarUrl: () => {
          throw new Error('avatar boom');
        },
      });
      managers.push(rooms);
      const alice = new FakeSocket();
      rooms.connect(alice as unknown as WebSocket, { id: 'alice', name: 'Alice' });
      alice.say({ type: 'playBot' });
      expect(alice.last('session')).toBeDefined();
      expect(errors).toHaveBeenCalled();
    } finally {
      errors.mockRestore();
    }
  });
});
