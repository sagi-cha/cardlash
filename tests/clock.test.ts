import { describe, expect, it, vi } from 'vitest';
import type { DatabaseSync } from 'node:sqlite';
import type { WebSocket } from 'ws';
import { CARDS } from '../shared/cards';
import { CLASS_CARDS } from '../shared/classes';
import { createMatch } from '../shared/engine';
import { MODE_INFO } from '../shared/modes';
import { STANDARD_POOL } from '../shared/pools';
import type { ServerMessage } from '../shared/protocol';
import type { ClassId } from '../shared/types';
import { openDatabase } from '../server/db';
import { createDeck, setActiveDeck } from '../server/decks';
import { RoomManager } from '../server/rooms';
import { setActiveClass } from '../server/stats';
import {
  clockRemainingMs,
  clockStateFor,
  createMatchClock,
  expiredSeat,
  startMatchClock,
  stopMatchClock,
  timeoutMatch,
} from '../server/clock';

describe('match clock', () => {
  it('starts both seats at the full duration', () => {
    const clock = createMatchClock(300);
    expect(clock.remainingMs).toEqual([300_000, 300_000]);
    expect(clockStateFor(clock, 0, 0)).toEqual({ type: 'clockState', yourMs: 300_000, oppMs: 300_000, running: null });
  });

  it('charges only the running seat', () => {
    const clock = createMatchClock(300);
    startMatchClock(clock, 0, 1_000);
    expect(clockRemainingMs(clock, 0, 11_000)).toBe(290_000);
    expect(clockRemainingMs(clock, 1, 11_000)).toBe(300_000);
    expect(clockStateFor(clock, 1, 11_000)).toMatchObject({ yourMs: 300_000, oppMs: 290_000, running: 0 });
  });

  it('banks the elapsed time when the turn switches', () => {
    const clock = createMatchClock(300);
    startMatchClock(clock, 0, 0);
    startMatchClock(clock, 1, 10_000);
    expect(clock.remainingMs[0]).toBe(290_000);
    expect(clock.running).toBe(1);
    expect(clock.runningSince).toBe(10_000);
  });

  it('keeps the same seat running without resetting its start', () => {
    const clock = createMatchClock(300);
    startMatchClock(clock, 0, 5_000);
    startMatchClock(clock, 0, 9_000);
    expect(clock.runningSince).toBe(5_000);
  });

  it('stops and charges the running seat', () => {
    const clock = createMatchClock(300);
    startMatchClock(clock, 1, 0);
    stopMatchClock(clock, 2_500);
    expect(clock).toEqual({ remainingMs: [300_000, 297_500], running: null, runningSince: null });
  });

  it('never goes below zero', () => {
    const clock = createMatchClock(300);
    startMatchClock(clock, 0, 0);
    expect(clockRemainingMs(clock, 0, 400_000)).toBe(0);
  });

  it('reports the seat that ran out of time', () => {
    const clock = createMatchClock(300);
    startMatchClock(clock, 0, 0);
    expect(expiredSeat(clock, 299_999)).toBeNull();
    expect(expiredSeat(clock, 300_000)).toBe(0);
  });

  it('survives a JSON round trip for match persistence', () => {
    const clock = createMatchClock(900);
    startMatchClock(clock, 1, 1_000);
    const restored = JSON.parse(JSON.stringify(clock)) as typeof clock;
    expect(clockRemainingMs(restored, 1, 4_000)).toBe(897_000);
  });

  it('ends the match with reason timeout for the seat that ran out', () => {
    const state = createMatch({ seed: 7, names: ['A', 'B'], mode: 'ranked' });
    const loser = state.active;
    const winner = loser === 0 ? 1 : 0;
    const result = timeoutMatch(state, loser);
    expect(result).not.toBeNull();
    expect(result?.state.status).toBe('over');
    expect(result?.state.winner).toBe(winner);
    expect(result?.state.reason).toBe('timeout');
    expect(result?.state.log.at(-1)).toEqual({ kind: 'result', winner, reason: 'timeout' });
    expect(result?.events).toEqual([{ type: 'matchOver', winner, reason: 'timeout' }]);
    expect(timeoutMatch(result!.state, 0)).toBeNull();
  });
});

describe('explicit custom decks', () => {
  it('builds a match in the real mode from the given decks', () => {
    const deck = Array.from({ length: 40 }, () => 'strike' as const);
    const state = createMatch({ seed: 1, names: ['A', 'B'], mode: 'ranked', decks: [deck, deck] });
    expect(state.mode).toBe('ranked');
    expect(state.players.map(player => player.maxHp)).toEqual([MODE_INFO.ranked.maxHp, MODE_INFO.ranked.maxHp]);
    const dealt = [...state.players[0].draw, ...state.players[0].hand].map(card => card.cardId);
    expect(dealt).toHaveLength(40);
    expect(dealt.every(cardId => cardId === 'strike')).toBe(true);
  });
});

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

  messages(): ServerMessage[] {
    return this.sent.map(raw => JSON.parse(raw) as ServerMessage);
  }

  last(type: ServerMessage['type']): ServerMessage | undefined {
    return [...this.messages()].reverse().find(message => message.type === type);
  }

  matchEnd(): Extract<ServerMessage, { type: 'matchUpdate' }> | undefined {
    return this.messages().find(
      (message): message is Extract<ServerMessage, { type: 'matchUpdate' }> =>
        message.type === 'matchUpdate' && message.snapshot.status === 'over',
    );
  }

  say(message: unknown): void {
    this.emit('message', Buffer.from(JSON.stringify(message)));
  }
}

describe('clocked match in the room manager', () => {
  function seedDeck(db: DatabaseSync, userId: string, classId: ClassId): void {
    db.prepare('INSERT OR IGNORE INTO user (id, name) VALUES (?, ?)').run(userId, userId);
    setActiveClass(db, userId, classId);
    const classCards = [...CLASS_CARDS[classId]].sort((a, b) => CARDS[a].cost - CARDS[b].cost);
    const pool = [...STANDARD_POOL].sort((a, b) => CARDS[a].cost - CARDS[b].cost).slice(0, 18);
    const cards = [
      ...pool.map(cardId => ({ cardId, copies: 2 })),
      { cardId: classCards[0]!, copies: 2 },
      { cardId: classCards[1]!, copies: 2 },
    ];
    const created = createDeck(db, userId, { name: 'Clock deck', classId, cards, isPublic: false });
    if (!created.ok) throw new Error(`test deck rejected: ${created.errors.map(error => error.message).join(', ')}`);
    setActiveDeck(db, userId, created.deck.id);
  }

  it('runs the chosen clock and ends the match with reason timeout', () => {
    vi.useFakeTimers();
    try {
      const { db } = openDatabase(':memory:');
      db.exec('CREATE TABLE user (id TEXT PRIMARY KEY, name TEXT NOT NULL)');
      seedDeck(db, 'alice', 'warden');
      seedDeck(db, 'bob', 'warden');
      const rooms = new RoomManager({ db, seed: () => 12345, queueRandom: () => 0 });
      const alice = new FakeSocket();
      const bob = new FakeSocket();
      rooms.connect(alice as unknown as WebSocket, { id: 'alice', name: 'Alice' });
      rooms.connect(bob as unknown as WebSocket, { id: 'bob', name: 'Bob' });

      alice.say({ type: 'queueJoin', modes: ['timed'], clock: 300 });
      bob.say({ type: 'queueJoin', modes: ['timed'], clock: 300 });
      expect(alice.last('session')).toBeDefined();
      expect(bob.last('session')).toBeDefined();

      // The simultaneous first round is untimed; both seats lock in to start the clock.
      alice.say({ type: 'endTurn' });
      bob.say({ type: 'endTurn' });
      const running = alice.messages().filter(
        (message): message is Extract<ServerMessage, { type: 'clockState' }> => message.type === 'clockState',
      ).at(-1);
      expect(running?.running).not.toBeNull();
      expect(running?.yourMs).toBe(300_000);

      // A disconnect gets no 60s forfeit while the clock is the penalty.
      alice.close();
      vi.advanceTimersByTime(70_000);
      expect(bob.matchEnd()).toBeUndefined();

      // The running seat's clock still expires and ends the match.
      vi.advanceTimersByTime(230_000);
      const over = bob.matchEnd();
      expect(over?.snapshot.reason).toBe('timeout');
      expect(over?.snapshot.winner).not.toBeNull();
      rooms.dispose();
    } finally {
      vi.useRealTimers();
    }
  });
});
