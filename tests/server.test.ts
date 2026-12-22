import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { request } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { WebSocket } from 'ws';
import { CARDS, HAND_SIZE, MAX_ENERGY, MAX_HP } from '../shared/cards';
import type { ClientMessage, ServerMessage } from '../shared/protocol';
import type { GameSnapshot } from '../shared/types';
import { createAppServer, type AppServerOptions, type CardlashServer } from '../server/app';
import { cleanName, normalizeCode, parseClientMessage } from '../server/rooms';

type SessionMsg = Extract<ServerMessage, { type: 'session' }>;
type WaitingMsg = Extract<ServerMessage, { type: 'waiting' }>;
type UpdateMsg = Extract<ServerMessage, { type: 'matchUpdate' }>;
type PresenceMsg = Extract<ServerMessage, { type: 'presence' }>;
type ErrorMsg = Extract<ServerMessage, { type: 'error' }>;
type RejectedMsg = Extract<ServerMessage, { type: 'actionRejected' }>;

type RematchMsg = Extract<ServerMessage, { type: 'rematchState' }>;

const isSession = (m: ServerMessage): m is SessionMsg => m.type === 'session';
const isWaiting = (m: ServerMessage): m is WaitingMsg => m.type === 'waiting';
const isUpdate = (m: ServerMessage): m is UpdateMsg => m.type === 'matchUpdate';
const isPresence = (m: ServerMessage): m is PresenceMsg => m.type === 'presence';
const isError = (m: ServerMessage): m is ErrorMsg => m.type === 'error';
const isRejected = (m: ServerMessage): m is RejectedMsg => m.type === 'actionRejected';

const isRematchState = (m: ServerMessage): m is RematchMsg => m.type === 'rematchState';

/* ================= test client ================= */

interface Waiter {
  predicate: (m: ServerMessage) => boolean;
  resolve: (m: ServerMessage) => void;
  reject: (err: Error) => void;
  timer: NodeJS.Timeout;
}

class TestClient {
  private readonly waiters: Waiter[] = [];
  private readonly backlog: ServerMessage[] = [];
  private closeWaiters: Array<(info: { code: number; reason: string }) => void> = [];
  private closeInfo: { code: number; reason: string } | null = null;
  /** Raw text of every frame received (for leak checks). */
  readonly raw: string[] = [];
  readonly ws: WebSocket;

  private constructor(ws: WebSocket) {
    this.ws = ws;
    ws.on('message', data => {
      const text = data.toString();
      this.raw.push(text);
      let msg: ServerMessage;
      try {
        msg = JSON.parse(text) as ServerMessage;
      } catch {
        return;
      }
      const idx = this.waiters.findIndex(w => w.predicate(msg));
      if (idx >= 0) {
        const [w] = this.waiters.splice(idx, 1);
        clearTimeout(w.timer);
        w.resolve(msg);
      } else {
        this.backlog.push(msg);
      }
    });
    ws.on('close', (code, reason) => {
      this.closeInfo = { code, reason: reason.toString() };
      for (const resolve of this.closeWaiters.splice(0)) resolve(this.closeInfo);
    });
  }

  static connect(url: string, cookie?: string): Promise<TestClient> {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(url, cookie ? { headers: { cookie } } : undefined);
      ws.once('open', () => resolve(new TestClient(ws)));
      ws.once('error', err => reject(err));
    });
  }

  send(msg: ClientMessage): void {
    this.ws.send(JSON.stringify(msg));
  }

  sendRaw(text: string): void {
    this.ws.send(text);
  }

  waitFor<T extends ServerMessage>(predicate: (m: ServerMessage) => m is T, timeoutMs?: number): Promise<T>;
  waitFor(predicate: (m: ServerMessage) => boolean, timeoutMs?: number): Promise<ServerMessage>;
  waitFor(predicate: (m: ServerMessage) => boolean, timeoutMs = 3000): Promise<ServerMessage> {
    const idx = this.backlog.findIndex(predicate);
    if (idx >= 0) {
      const [msg] = this.backlog.splice(idx, 1);
      return Promise.resolve(msg);
    }
    return new Promise<ServerMessage>((resolve, reject) => {
      const timer = setTimeout(() => {
        const at = this.waiters.indexOf(waiter);
        if (at >= 0) this.waiters.splice(at, 1);
        const seen = this.backlog.map(m => m.type).join(', ') || 'nothing';
        reject(new Error(`Timed out waiting for server message. Buffered: ${seen}`));
      }, timeoutMs);
      const waiter: Waiter = {
        predicate,
        resolve: msg => resolve(msg),
        reject,
        timer,
      };
      this.waiters.push(waiter);
    });
  }

  waitClosed(timeoutMs = 3000): Promise<{ code: number; reason: string }> {
    if (this.closeInfo) return Promise.resolve(this.closeInfo);
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Timed out waiting for socket close')), timeoutMs);
      this.closeWaiters.push(info => {
        clearTimeout(timer);
        resolve(info);
      });
    });
  }

  close(): Promise<void> {
    if (this.ws.readyState === WebSocket.CLOSED) return Promise.resolve();
    return new Promise(resolve => {
      this.ws.once('close', () => resolve());
      this.ws.close();
    });
  }
}

/* ================= harness ================= */

const servers: CardlashServer[] = [];
const clients: TestClient[] = [];

afterEach(async () => {
  for (const client of clients.splice(0)) {
    try {
      if (client.ws.readyState === WebSocket.OPEN || client.ws.readyState === WebSocket.CONNECTING) client.ws.terminate();
    } catch {
      // already closed
    }
  }
  for (const app of servers.splice(0)) {
    await app.close();
  }
});

interface Harness {
  app: CardlashServer;
  httpUrl: string;
  wsUrl: string;
}

async function startServer(options: AppServerOptions = {}): Promise<Harness> {
  const app = createAppServer({ turnTimeMs: 5000, graceMs: 5000, ...options });
  servers.push(app);
  await new Promise<void>(resolve => app.server.listen(0, '127.0.0.1', () => resolve()));
  const { port } = app.server.address() as AddressInfo;
  return { app, httpUrl: `http://127.0.0.1:${port}`, wsUrl: `ws://127.0.0.1:${port}/ws` };
}

async function connect(harness: Harness, cookie?: string): Promise<TestClient> {
  const client = await TestClient.connect(harness.wsUrl, cookie);
  clients.push(client);
  return client;
}

/** Register a fresh account and connect as it. Private rooms require an account. */
async function connectAs(harness: Harness, name: string): Promise<{ client: TestClient; cookie: string }> {
  const cookie = await signUpAndGetCookie(harness, name);
  return { client: await connect(harness, cookie), cookie };
}

interface Joined {
  code: string;
  hostToken: string;
  guestToken: string;
  host: TestClient;
  guest: TestClient;
  hostCookie: string;
  guestCookie: string;
  hostSnap: GameSnapshot;
  guestSnap: GameSnapshot;
}

/** Connect a host + guest and consume the handshake messages up to and including initial snapshots and presence. */
async function joinMatch(harness: Harness, names: [string, string] = ['Aeloria', 'Malakor']): Promise<Joined> {
  const hostAuth = await connectAs(harness, names[0]);
  const guestAuth = await connectAs(harness, names[1]);
  const host = hostAuth.client;
  const guest = guestAuth.client;

  host.send({ type: 'createRoom', name: names[0] });
  const hostSession = await host.waitFor(isSession);
  await host.waitFor(isWaiting);
  expect(hostSession.you).toBe(0);

  guest.send({ type: 'joinRoom', code: hostSession.code, name: names[1] });
  const guestSession = await guest.waitFor(isSession);
  expect(guestSession.you).toBe(1);

  const guestUpdate = await guest.waitFor(isUpdate);
  await guest.waitFor(isPresence);
  expect(guestUpdate.initial).toBe(true);

  const hostUpdate = await host.waitFor(isUpdate);
  await host.waitFor(isPresence);
  expect(hostUpdate.initial).toBe(true);

  return {
    code: hostSession.code,
    hostToken: hostSession.token,
    guestToken: guestSession.token,
    host,
    guest,
    hostCookie: hostAuth.cookie,
    guestCookie: guestAuth.cookie,
    hostSnap: hostUpdate.snapshot,
    guestSnap: guestUpdate.snapshot,
  };
}

/** Round-trip one action from the currently active client and return both clients' new snapshots. */
async function act(
  joined: Joined,
  action:
    | { type: 'placeCard'; cardUid: string }
    | { type: 'unplaceCard'; cardUid: string }
    | { type: 'moveQueued'; cardUid: string; toIndex: number }
    | { type: 'endTurn' },
  actor: 'host' | 'guest',
): Promise<{ hostSnap: GameSnapshot; guestSnap: GameSnapshot; hostUpdate: UpdateMsg; guestUpdate: UpdateMsg }> {
  const client = actor === 'host' ? joined.host : joined.guest;
  client.send(action);
  const hostUpdate = await joined.host.waitFor(isUpdate);
  const guestUpdate = await joined.guest.waitFor(isUpdate);
  joined.hostSnap = hostUpdate.snapshot;
  joined.guestSnap = guestUpdate.snapshot;
  return { hostSnap: hostUpdate.snapshot, guestSnap: guestUpdate.snapshot, hostUpdate, guestUpdate };
}

/** Lock in both players during the simultaneous first round and return the resolved turn-2 snapshots. */
async function lockInFirstRound(joined: Joined) {
  await act(joined, { type: 'endTurn' }, 'host');
  return act(joined, { type: 'endTurn' }, 'guest');
}

function expectNoSeed(snapshot: GameSnapshot): void {
  const json = JSON.stringify(snapshot);
  expect(json).not.toContain('"seed"');
  expect(json).not.toContain('rngState');
}

/* ================= unit helpers ================= */

describe('room helpers', () => {
  it('cleans names and normalizes room codes', () => {
    expect(cleanName('  Aeloria\u0000 \n the Bold  ')).toBe('Aeloria the Bold');
    expect(cleanName('x'.repeat(40))).toHaveLength(16);
    expect(cleanName('   ')).toBe('');
    // Zero-width, bidi and other format characters are stripped, not kept.
    expect(cleanName('Ash\u200b\u202e the Bold')).toBe('Ash the Bold');
    // Surrogate pairs count as one code point and are never split.
    expect(cleanName('🔥'.repeat(20))).toBe('🔥'.repeat(16));
    expect(normalizeCode(' ab-cde ')).toBe('ABCDE');
    expect(normalizeCode('abc')).toBe('ABC');
  });

  it('parses only well-formed client messages', () => {
    expect(parseClientMessage('not json')).toBeNull();
    expect(parseClientMessage('{"type":"unknown"}')).toBeNull();
    expect(parseClientMessage('{"type":"placeCard"}')).toBeNull();
    expect(parseClientMessage('{"type":"moveQueued","cardUid":"c1"}')).toBeNull();
    expect(parseClientMessage('{"type":"moveQueued","cardUid":"c1","toIndex":2}')).toEqual({
      type: 'moveQueued',
      cardUid: 'c1',
      toIndex: 2,
    });
    expect(parseClientMessage('{"type":"joinRoom","code":"ABCDE"}')).toBeNull();
    expect(parseClientMessage('{"type":"createRoom","name":"Ash"}')).toEqual({ type: 'createRoom', name: 'Ash' });
    expect(parseClientMessage('{"type":"joinRoom","code":"ABCDE","name":"Ash","token":"t"}')).toEqual({
      type: 'joinRoom',
      code: 'ABCDE',
      name: 'Ash',
      token: 't',
    });
    expect(parseClientMessage('{"type":"joinRoom","code":"ABCDE","name":"Ash","token":""}')).toEqual({
      type: 'joinRoom',
      code: 'ABCDE',
      name: 'Ash',
    });
    expect(parseClientMessage('{"type":"endTurn"}')).toEqual({ type: 'endTurn' });
    expect(parseClientMessage('{"type":"surrender"}')).toEqual({ type: 'surrender' });
    expect(parseClientMessage('{"type":"rematch"}')).toEqual({ type: 'rematch' });
    expect(parseClientMessage('{"type":"mulliganHand","cardUids":["c1","c2"]}')).toEqual({ type: 'mulliganHand', cardUids: ['c1', 'c2'] });
    expect(parseClientMessage('{"type":"mulliganHand","cardUids":[1]}')).toBeNull();
    expect(parseClientMessage('{"type":"leaveRoom"}')).toEqual({ type: 'leaveRoom' });
    // Oversized strings and lists are rejected before they reach the engine.
    expect(parseClientMessage(JSON.stringify({ type: 'createRoom', name: 'x'.repeat(201) }))).toBeNull();
    expect(parseClientMessage(JSON.stringify({ type: 'placeCard', cardUid: 'c'.repeat(101) }))).toBeNull();
    expect(parseClientMessage(JSON.stringify({ type: 'mulliganHand', cardUids: Array.from({ length: 65 }, (_, i) => `c${i}`) }))).toBeNull();
  });
});

/* ================= rooms and match start ================= */

describe('rooms over WebSocket', () => {
  it('creates a room, joins by code, and sends personalized initial snapshots', async () => {
    const harness = await startServer();
    const joined = await joinMatch(harness);

    expect(joined.code).toMatch(/^[A-Z0-9]{5}$/);
    expect(joined.hostToken).not.toBe(joined.guestToken);
    expect(joined.hostToken.length).toBeGreaterThan(10);

    const { hostSnap, guestSnap } = joined;
    expect(hostSnap.you).toBe(0);
    expect(guestSnap.you).toBe(1);
    expect(hostSnap.seq).toBe(guestSnap.seq);
    expect(hostSnap.turn).toBe(1);
    expect(hostSnap.active).toBe(0);
    expect(hostSnap.planning).toBe(true);
    expect(hostSnap.ready).toEqual([false, false]);
    expect(hostSnap.status).toBe('playing');
    expect(hostSnap.deadline).toBeTypeOf('number');
    expect(hostSnap.deadline).toBeGreaterThan(hostSnap.serverNow);

    // Own hand is visible; the opponent's hand is only a count.
    expect(hostSnap.players[0].name).toBe('Aeloria');
    expect(hostSnap.players[1].name).toBe('Malakor');
    expect(hostSnap.players[0].hand).toHaveLength(HAND_SIZE);
    expect(hostSnap.players[1].hand).toEqual([]);
    expect(hostSnap.players[1].handCount).toBe(HAND_SIZE);
    expect(guestSnap.players[1].hand).toHaveLength(HAND_SIZE);
    expect(guestSnap.players[0].hand).toEqual([]);
    expect(guestSnap.players[0].handCount).toBe(HAND_SIZE);
    expect(hostSnap.log).toEqual([{ kind: 'system', code: 'start' }]);

    expectNoSeed(hostSnap);
    expectNoSeed(guestSnap);

    // The guest's raw frames must never contain card identities from the host's opening hand.
    const guestRaw = joined.guest.raw.join('\n');
    for (const card of hostSnap.players[0].hand) {
      expect(guestRaw).not.toContain(`"uid":"${card.uid}"`);
    }
  });

  it('rejects unknown rooms and garbage frames, and keeps guests out of rooms', async () => {
    const harness = await startServer();

    const probe = await connect(harness);
    probe.sendRaw('not json');
    const bad = await probe.waitFor(isError);
    expect(bad.code).toBe('INVALID_MESSAGE');

    probe.send({ type: 'createRoom', name: '   ' });
    expect((await probe.waitFor(isError)).code).toBe('SIGN_IN_REQUIRED');

    probe.send({ type: 'joinRoom', code: 'ZZZZZ', name: 'Ash' });
    expect((await probe.waitFor(isError)).code).toBe('SIGN_IN_REQUIRED');

    const member = (await connectAs(harness, 'Ash')).client;
    member.send({ type: 'joinRoom', code: 'ZZZZZ', name: 'Ash' });
    expect((await member.waitFor(isError)).code).toBe('ROOM_NOT_FOUND');
  });

  it('returns ROOM_FULL when a third duelist tries to join a live match', async () => {
    const harness = await startServer();
    const joined = await joinMatch(harness);

    const third = (await connectAs(harness, 'Intruder')).client;
    third.send({ type: 'joinRoom', code: joined.code, name: 'Intruder' });
    const err = await third.waitFor(isError);
    expect(err.code).toBe('ROOM_FULL');
  });

  it('lets a host resume a waiting room with their token after a disconnect', async () => {
    const harness = await startServer();
    const hostCookie = await signUpAndGetCookie(harness, 'Host');
    const host = await connect(harness, hostCookie);
    host.send({ type: 'createRoom', name: 'Host' });
    const session = await host.waitFor(isSession);
    await host.waitFor(isWaiting);
    await host.close();

    const host2 = await connect(harness, hostCookie);
    host2.send({ type: 'joinRoom', code: session.code, name: 'Host', token: session.token });
    const resumed = await host2.waitFor(isSession);
    expect(resumed.you).toBe(0);
    expect(resumed.code).toBe(session.code);
    expect(resumed.token).toBe(session.token);
    expect((await host2.waitFor(isWaiting)).code).toBe(session.code);

    // A guest can now join the resumed room and start the match.
    const guest = (await connectAs(harness, 'Guest')).client;
    guest.send({ type: 'joinRoom', code: session.code, name: 'Guest' });
    expect((await guest.waitFor(isSession)).you).toBe(1);
    const hostUpdate = await host2.waitFor(isUpdate);
    expect(hostUpdate.initial).toBe(true);
    expect(hostUpdate.snapshot.players[0].name).toBe('Host');
    expect(hostUpdate.snapshot.players[1].name).toBe('Guest');
    expect((await guest.waitFor(isUpdate)).snapshot.you).toBe(1);
  });

  it('deletes a waiting room when the host leaves', async () => {
    const harness = await startServer();
    const host = (await connectAs(harness, 'Host')).client;
    host.send({ type: 'createRoom', name: 'Host' });
    const session = await host.waitFor(isSession);
    await host.waitFor(isWaiting);
    host.send({ type: 'leaveRoom' });
    await new Promise(resolve => setTimeout(resolve, 30));

    const guest = (await connectAs(harness, 'Guest')).client;
    guest.send({ type: 'joinRoom', code: session.code, name: 'Guest' });
    expect((await guest.waitFor(isError)).code).toBe('ROOM_NOT_FOUND');
  });

  it('rate limits WebSocket messages per connection', async () => {
    const harness = await startServer();
    const client = await connect(harness);
    for (let i = 0; i < 150; i++) client.send({ type: 'queueLeave' });
    const err = await client.waitFor(isError);
    expect(err.code).toBe('RATE_LIMITED');
  });

  it('rejects a WebSocket upgrade from a foreign Origin but accepts a missing or matching one', async () => {
    const harness = await startServer();
    const foreign = new WebSocket(harness.wsUrl, { origin: 'http://evil.example' });
    const err = await new Promise<Error>(resolve => foreign.once('error', resolve));
    expect(String(err)).toMatch(/403/);

    // Matching Origin is fine.
    const matching = new WebSocket(harness.wsUrl, { origin: harness.httpUrl });
    await new Promise<void>((resolve, reject) => {
      matching.once('open', () => resolve());
      matching.once('error', reject);
    });
    matching.terminate();

    // Omitted Origin stays allowed for non-browser clients.
    const plain = await connect(harness);
    expect(plain.ws.readyState).toBe(WebSocket.OPEN);
  });

  it('disconnects after too many failed joinRoom attempts', async () => {
    const harness = await startServer();
    const client = (await connectAs(harness, 'Probe')).client;
    for (let i = 0; i < 10; i++) client.send({ type: 'joinRoom', code: `ZZZZ${i}`, name: 'Probe' });
    const info = await client.waitClosed();
    expect(info.code).toBe(4008);
  });
});

/* ================= playing ================= */

describe('authoritative play', () => {
  it('rejects illegal actions with actionRejected and leaves the match untouched', async () => {
    const harness = await startServer();
    const joined = await joinMatch(harness);

    joined.guest.send({ type: 'unplaceCard', cardUid: 'not-a-real-card' });
    expect((await joined.guest.waitFor(isRejected)).code).toBe('ILLEGAL_ACTION');

    joined.host.send({ type: 'placeCard', cardUid: 'not-a-real-card' });
    expect((await joined.host.waitFor(isRejected)).code).toBe('ILLEGAL_ACTION');

    const placedCard =
      joined.hostSnap.players[0].hand.find(c => CARDS[c.cardId].type !== 'aside' && CARDS[c.cardId].type !== 'instant') ??
      joined.hostSnap.players[0].hand[0]!;
    joined.host.send({ type: 'placeCard', cardUid: placedCard.uid });
    const updated = await joined.host.waitFor(isUpdate);
    const guestUpdated = await joined.guest.waitFor(isUpdate);
    expect(updated.snapshot.active).toBe(0);
    expect(updated.snapshot.players[0].energy).toBe(MAX_ENERGY - CARDS[placedCard.cardId].cost);
    expect(updated.snapshot.players[0].queued).toHaveLength(1);
    // The guest only learns a card was placed (back), never which card.
    expect(guestUpdated.snapshot.players[0].queued).toEqual([]);
    expect(guestUpdated.snapshot.players[0].queuedCount).toBe(1);
    expect(guestUpdated.events[0]).toMatchObject({ type: 'cardQueued', player: 0, hidden: true });
    expect(guestUpdated.snapshot.seq).toBe(updated.snapshot.seq);

    // The illegal attempts never produced a broadcast: the first update after the initial snapshot is the real play.
    const rawTypes = joined.guest.raw.map(text => (JSON.parse(text) as ServerMessage).type);
    expect(rawTypes.filter(t => t === 'matchUpdate')).toHaveLength(2);
  });

  it('broadcasts placements (hidden from the opponent) and resolution on End Turn', async () => {
    const harness = await startServer();
    const joined = await joinMatch(harness);

    const initialSeq = joined.hostSnap.seq;
    const firstCard =
      joined.hostSnap.players[0].hand.find(c => CARDS[c.cardId].type !== 'aside' && CARDS[c.cardId].type !== 'instant') ??
      joined.hostSnap.players[0].hand[0]!;
    const placedRes = await act(joined, { type: 'placeCard', cardUid: firstCard.uid }, 'host');

    expect(placedRes.hostSnap.seq).toBe(initialSeq + 1);
    expect(placedRes.guestSnap.seq).toBe(initialSeq + 1);
    expect(placedRes.hostUpdate.events[0]).toMatchObject({
      type: 'cardQueued',
      player: 0,
      card: { uid: firstCard.uid, cardId: firstCard.cardId },
    });
    expect(placedRes.hostUpdate.events[0]).not.toMatchObject({ hidden: true });
    expect(placedRes.guestUpdate.events[0]).toMatchObject({ type: 'cardQueued', player: 0, hidden: true });
    expect(placedRes.hostSnap.players[0].hand).toHaveLength(HAND_SIZE - 1);
    expect(placedRes.hostSnap.players[0].queued).toEqual([firstCard]);
    for (const c of placedRes.hostSnap.players[0].hand) expect(c.uid).not.toBe(firstCard.uid);
    expect(placedRes.guestSnap.players[0].hand).toEqual([]);
    expect(placedRes.guestSnap.players[0].handCount).toBe(HAND_SIZE - 1);
    expect(placedRes.guestSnap.players[0].queued).toEqual([]);
    expect(placedRes.guestSnap.players[0].queuedCount).toBe(1);
    expect(placedRes.hostSnap.deadline).toBe(joined.hostSnap.deadline); // placing does not reset the turn timer
    // Nothing has resolved yet: the guest is untouched.
    expect(placedRes.guestSnap.players[1].hp).toBe(joined.guestSnap.players[1].hp);

    // Host locks in first; the guest is not ready yet, so nothing resolves.
    const hostReady = await act(joined, { type: 'endTurn' }, 'host');
    expect(hostReady.hostSnap.planning).toBe(true);
    expect(hostReady.hostSnap.ready).toEqual([true, false]);
    expect(hostReady.hostSnap.players[0].queued).toHaveLength(1);

    // Guest locks in: both queues resolve alternating, then normal turn 2 starts with seat 0.
    const ended = await act(joined, { type: 'endTurn' }, 'guest');
    expect(ended.hostSnap.planning).toBe(false);
    expect(ended.hostSnap.active).toBe(0);
    expect(ended.hostSnap.turn).toBe(2);
    expect(ended.hostSnap.players[0].queued).toHaveLength(0);
    expect(ended.hostSnap.players[0].hand).toHaveLength(HAND_SIZE);
    expect(ended.guestSnap.players[1].hand).toHaveLength(0);
    const endedTypes = ended.guestUpdate.events.map(e => e.type);
    expect(endedTypes[0]).toBe('playerReady');
    expect(endedTypes).toContain('cardPlayed');
    expect(endedTypes).toContain('handDiscarded');
    expect(endedTypes).toContain('turnStart');

    // Host ends turn 2; guest draws a fresh hand. Only the guest's copy of the draw event carries identities.
    const round2 = await act(joined, { type: 'endTurn' }, 'host');
    expect(round2.hostSnap.active).toBe(1);
    expect(round2.hostSnap.turn).toBe(2);
    expect(round2.guestSnap.players[1].hand).toHaveLength(HAND_SIZE);
    expect(round2.hostSnap.players[1].hand).toEqual([]);
    expect(round2.hostSnap.players[1].handCount).toBe(HAND_SIZE);

    const guestDraw = round2.guestUpdate.events.find(e => e.type === 'draw');
    const hostDraw = round2.hostUpdate.events.find(e => e.type === 'draw');
    expect(guestDraw?.type === 'draw' && guestDraw.player).toBe(1);
    expect(guestDraw?.type === 'draw' && guestDraw.cards).toHaveLength(HAND_SIZE);
    expect(guestDraw?.type === 'draw' && guestDraw.cards).toEqual(round2.guestSnap.players[1].hand);
    expect(hostDraw).toEqual({ type: 'draw', player: 1, count: HAND_SIZE });
    // The host's frames after the reshuffle reveal none of the guest's new hand uids.
    const hostRaw = joined.host.raw.join('\n');
    for (const card of round2.guestSnap.players[1].hand) {
      expect(hostRaw).not.toContain(`"uid":"${card.uid}"`);
    }
  });

  it('lets two clients play a full match to HP zero', async () => {
    const harness = await startServer();
    const joined = await joinMatch(harness);
    await lockInFirstRound(joined);

    let hostSnap = joined.hostSnap;
    let guestSnap = joined.guestSnap;
    let actions = 0;
    while (hostSnap.status === 'playing' && actions < 300) {
      actions += 1;
      const active = hostSnap.active;
      const actor = active === 0 ? 'host' : 'guest';
      // Place every affordable card, then end the turn to resolve the queue.
      for (let i = 0; i < 10; i++) {
        const ownView = active === 0 ? hostSnap.players[0] : guestSnap.players[1];
        const playable = ownView.hand.find(c => CARDS[c.cardId].cost <= ownView.energy);
        if (!playable) break;
        const placed = await act(joined, { type: 'placeCard', cardUid: playable.uid }, actor);
        hostSnap = placed.hostSnap;
        guestSnap = placed.guestSnap;
        if (hostSnap.status !== 'playing') break;
      }
      if (hostSnap.status !== 'playing') break;
      const result = await act(joined, { type: 'endTurn' }, actor);
      hostSnap = result.hostSnap;
      guestSnap = result.guestSnap;
      expect(hostSnap.seq).toBe(guestSnap.seq);
      expect(hostSnap.turn).toBe(guestSnap.turn);
      // Snapshots stay personalized throughout the whole match.
      expect(hostSnap.players[1].hand).toEqual([]);
      expect(guestSnap.players[0].hand).toEqual([]);
      expect(hostSnap.players[1].queued).toEqual([]);
      expect(guestSnap.players[0].queued).toEqual([]);
    }

    expect(hostSnap.status).toBe('over');
    expect(guestSnap.status).toBe('over');
    expect(hostSnap.reason).toBe('hp');
    expect(hostSnap.winner).not.toBeNull();
    expect(guestSnap.winner).toBe(hostSnap.winner);
    expect(hostSnap.deadline).toBeNull();
    expect(guestSnap.deadline).toBeNull();
    const loser = hostSnap.winner === 0 ? 1 : 0;
    expect(hostSnap.players[loser].hp).toBe(0);

    const guestRaw = joined.guest.raw.join('\n');
    expect(guestRaw).not.toContain('"seed"');
    expect(guestRaw).not.toContain('rngState');
  }, 15000);

  it('auto-ends the turn when the timer expires without resetting on placements', async () => {
    const harness = await startServer({ turnTimeMs: 450, graceMs: 5000 });
    const joined = await joinMatch(harness);

    const initial = joined.hostSnap;
    expect(initial.deadline).not.toBeNull();
    expect(initial.turnTimeMs).toBe(450);
    expect((initial.deadline ?? 0) - initial.serverNow).toBeGreaterThan(250);
    expect((initial.deadline ?? 0) - initial.serverNow).toBeLessThanOrEqual(450);

    await new Promise(resolve => setTimeout(resolve, 80));
    const firstCard =
      joined.hostSnap.players[0].hand.find(c => CARDS[c.cardId].type !== 'instant') ?? joined.hostSnap.players[0].hand[0]!;
    const { hostSnap: afterPlay } = await act(joined, { type: 'placeCard', cardUid: firstCard.uid }, 'host');
    expect(afterPlay.deadline).toBe(initial.deadline);
    expect(afterPlay.active).toBe(0);

    // Nobody locks in; the server locks both players and resolves the first round when the deadline passes.
    const guestUpdate = await joined.guest.waitFor(isUpdate, 2500);
    expect(guestUpdate.snapshot.planning).toBe(false);
    expect(guestUpdate.snapshot.active).toBe(0);
    expect(guestUpdate.snapshot.turn).toBe(2);
    expect(guestUpdate.snapshot.deadline).not.toBeNull();
    expect(guestUpdate.snapshot.deadline).not.toBe(initial.deadline);
    const expiryTypes = guestUpdate.events.map(e => e.type);
    expect(expiryTypes[0]).toBe('playerReady');
    expect(expiryTypes).toContain('cardPlayed'); // the queued card resolves on the auto-ended round
    expect(expiryTypes).toContain('handDiscarded');
    expect(expiryTypes).toContain('turnStart');
    const hostUpdate = await joined.host.waitFor(isUpdate, 1000);
    expect(hostUpdate.snapshot.planning).toBe(false);
    expect(hostUpdate.snapshot.active).toBe(0);
    expect(hostUpdate.snapshot.turn).toBe(2);
  });
});

/* ================= disconnect, reconnect, forfeit, surrender ================= */

describe('presence, reconnect, forfeit and surrender', () => {
  it('keeps the seat alive across a disconnect and resumes with the saved token', async () => {
    const harness = await startServer({ turnTimeMs: 5000, graceMs: 3000 });
    const joined = await joinMatch(harness);

    // Make a state change before disconnecting so we can prove it survived.
    const firstCard =
      joined.hostSnap.players[0].hand.find(c => CARDS[c.cardId].type !== 'instant') ?? joined.hostSnap.players[0].hand[0]!;
    await act(joined, { type: 'placeCard', cardUid: firstCard.uid }, 'host');

    await joined.guest.close();
    const presenceDown = await joined.host.waitFor(isPresence);
    expect(presenceDown.connected).toEqual([true, false]);
    expect(presenceDown.graceDeadline).toBeTypeOf('number');

    const guest2 = await connect(harness, joined.guestCookie);
    guest2.send({ type: 'joinRoom', code: joined.code, name: 'ignored-on-resume', token: joined.guestToken });
    const session = await guest2.waitFor(isSession);
    expect(session.you).toBe(1);
    expect(session.token).toBe(joined.guestToken);
    expect(session.code).toBe(joined.code);

    const resumed = await guest2.waitFor(isUpdate);
    expect(resumed.initial).toBe(true);
    expect(resumed.snapshot.you).toBe(1);
    expect(resumed.snapshot.status).toBe('playing');
    expect(resumed.snapshot.active).toBe(0);
    expect(resumed.snapshot.players[0].handCount).toBe(HAND_SIZE - 1); // host's earlier play is still reflected
    expect(resumed.snapshot.players[0].hand).toEqual([]);
    expect(resumed.snapshot.players[1].hand).toHaveLength(HAND_SIZE);
    expect(resumed.snapshot.players[1].name).toBe('Malakor');

    const presenceUp = await joined.host.waitFor(isPresence);
    expect(presenceUp.connected).toEqual([true, true]);
    expect(presenceUp.graceDeadline).toBeNull();

    // The room is live again: the host can still act and both receive the update.
    joined.guest = guest2;
    joined.guestSnap = resumed.snapshot;
    const next = await act(joined, { type: 'endTurn' }, 'host');
    expect(next.guestSnap.planning).toBe(true);
    expect(next.guestSnap.ready[0]).toBe(true);
    expect(next.guestSnap.players[1].hand).toHaveLength(HAND_SIZE);
    const resolved = await act(joined, { type: 'endTurn' }, 'guest');
    expect(resolved.guestSnap.planning).toBe(false);
    expect(resolved.guestSnap.active).toBe(0);
    expect(resolved.guestSnap.turn).toBe(2);
  });

  it('replaces a live connection when the same token resumes elsewhere', async () => {
    const harness = await startServer({ turnTimeMs: 5000, graceMs: 3000 });
    const joined = await joinMatch(harness);

    const guest2 = await connect(harness, joined.guestCookie);
    guest2.send({ type: 'joinRoom', code: joined.code, name: 'Malakor', token: joined.guestToken });
    await guest2.waitFor(isSession);
    await guest2.waitFor(isUpdate);
    await guest2.waitFor(isPresence);
    await joined.host.waitFor(isPresence);

    const info = await joined.guest.waitClosed();
    expect(info.code).toBe(4001);

    // Host is still connected and play continues with the replacement connection.
    joined.guest = guest2;
    const next = await act(joined, { type: 'endTurn' }, 'host');
    expect(next.guestSnap.planning).toBe(true);
    expect(next.guestSnap.ready[0]).toBe(true);
    const resolved = await act(joined, { type: 'endTurn' }, 'guest');
    expect(resolved.guestSnap.planning).toBe(false);
    expect(resolved.guestSnap.active).toBe(0);
    expect(resolved.guestSnap.turn).toBe(2);
  });

  it('forfeits after the grace period expires and lets the loser reconnect to the finished match', async () => {
    const harness = await startServer({ turnTimeMs: 5000, graceMs: 150 });
    const joined = await joinMatch(harness);

    await joined.guest.close();
    const presenceDown = await joined.host.waitFor(isPresence);
    expect(presenceDown.connected).toEqual([true, false]);
    expect(presenceDown.graceDeadline).toBeTypeOf('number');

    const finalUpdate = await joined.host.waitFor(isUpdate, 2000);
    expect(finalUpdate.snapshot.status).toBe('over');
    expect(finalUpdate.snapshot.winner).toBe(0);
    expect(finalUpdate.snapshot.reason).toBe('forfeit');
    expect(finalUpdate.snapshot.deadline).toBeNull();
    expect(finalUpdate.events.map(e => e.type)).toEqual(['matchOver']);
    expect(finalUpdate.events[0]).toEqual({ type: 'matchOver', winner: 0, reason: 'forfeit' });
    expect(finalUpdate.snapshot.log.slice(-2)).toEqual([
      { kind: 'system', code: 'forfeit', actor: 1 },
      { kind: 'result', winner: 0, reason: 'forfeit' },
    ]);

    const presenceAfter = await joined.host.waitFor(isPresence);
    expect(presenceAfter.connected).toEqual([true, false]);
    expect(presenceAfter.graceDeadline).toBeNull();

    // An action after the match ended is rejected.
    joined.host.send({ type: 'endTurn' });
    expect((await joined.host.waitFor(isRejected)).code).toBe('ILLEGAL_ACTION');

    // The forfeiting player can still resume the room and see the result.
    const guest2 = await connect(harness, joined.guestCookie);
    guest2.send({ type: 'joinRoom', code: joined.code, name: 'Malakor', token: joined.guestToken });
    expect((await guest2.waitFor(isSession)).you).toBe(1);
    const resumed = await guest2.waitFor(isUpdate);
    expect(resumed.initial).toBe(true);
    expect(resumed.snapshot.status).toBe('over');
    expect(resumed.snapshot.winner).toBe(0);
    expect(resumed.snapshot.reason).toBe('forfeit');
  });

  it('ends the match for both players on surrender', async () => {
    const harness = await startServer();
    const joined = await joinMatch(harness);

    joined.host.send({ type: 'surrender' });
    const hostUpdate = await joined.host.waitFor(isUpdate);
    const guestUpdate = await joined.guest.waitFor(isUpdate);
    for (const update of [hostUpdate, guestUpdate]) {
      expect(update.snapshot.status).toBe('over');
      expect(update.snapshot.winner).toBe(1);
      expect(update.snapshot.reason).toBe('surrender');
      expect(update.snapshot.deadline).toBeNull();
      expect(update.events).toEqual([{ type: 'matchOver', winner: 1, reason: 'surrender' }]);
      expect(update.snapshot.log.slice(-2)).toEqual([
        { kind: 'system', code: 'surrender', actor: 0 },
        { kind: 'result', winner: 1, reason: 'surrender' },
      ]);
    }
    expect(hostUpdate.snapshot.seq).toBe(guestUpdate.snapshot.seq);

    joined.host.send({ type: 'placeCard', cardUid: 'x' });
    expect((await joined.host.waitFor(isRejected)).code).toBe('ILLEGAL_ACTION');
  });

  it('treats leaving a live match as a surrender', async () => {
    const harness = await startServer();
    const joined = await joinMatch(harness);

    joined.guest.send({ type: 'leaveRoom' });
    const update = await joined.host.waitFor(isUpdate);
    expect(update.snapshot.status).toBe('over');
    expect(update.snapshot.winner).toBe(0);
    expect(update.snapshot.reason).toBe('surrender');
  });
});

describe('hand discards', () => {
  it('applies a mulligan, redraws, and redacts discarded identities from the opponent', async () => {
    const harness = await startServer();
    const joined = await joinMatch(harness);
    const [a, b] = joined.hostSnap.players[0].hand;
    joined.host.send({ type: 'mulliganHand', cardUids: [a!.uid, b!.uid] });
    const hostUpdate = await joined.host.waitFor(isUpdate);
    const guestUpdate = await joined.guest.waitFor(isUpdate);
    expect(hostUpdate.snapshot.players[0].mulligansLeft).toBe(1);
    expect(hostUpdate.snapshot.players[0].hand).toHaveLength(HAND_SIZE);
    expect(hostUpdate.events.find(e => e.type === 'handMulliganed')).toMatchObject({
      type: 'handMulliganed',
      player: 0,
      cards: [a, b],
      drawn: 2,
    });
    expect(guestUpdate.events.find(e => e.type === 'handMulliganed')).toMatchObject({
      type: 'handMulliganed',
      player: 0,
      cards: [],
      drawn: 2,
    });
    expect(JSON.stringify(guestUpdate.events.find(e => e.type === 'handMulliganed'))).not.toContain(a!.uid);
    expect(guestUpdate.snapshot.players[0].handCount).toBe(HAND_SIZE);
  });
});

describe('rematch', () => {
  it('starts a fresh match in the same room only when both players accept', async () => {
    const harness = await startServer();
    const joined = await joinMatch(harness);
    const seqOver = joined.hostSnap.seq;
    joined.host.send({ type: 'surrender' });
    const overHost = await joined.host.waitFor(isUpdate);
    await joined.guest.waitFor(isUpdate);
    expect(overHost.snapshot.status).toBe('over');
    // One-sided acceptance only notifies, does not restart.
    joined.host.send({ type: 'rematch' });
    const hostOffer = await joined.host.waitFor(isRematchState);
    const guestOffer = await joined.guest.waitFor(isRematchState);
    expect(hostOffer).toMatchObject({ offered: true, accepted: false });
    expect(guestOffer).toMatchObject({ offered: false, accepted: true });
    // Second acceptance starts a brand-new playing match, same room/seats, continuing seq.
    joined.guest.send({ type: 'rematch' });
    const newHost = await joined.host.waitFor(isUpdate);
    const newGuest = await joined.guest.waitFor(isUpdate);
    expect(newHost.initial).toBe(true);
    expect(newGuest.initial).toBe(true);
    expect(newHost.snapshot.status).toBe('playing');
    expect(newHost.snapshot.seq).toBeGreaterThan(seqOver);
    expect(newHost.snapshot.you).toBe(0);
    expect(newGuest.snapshot.you).toBe(1);
    expect(newHost.snapshot.players[0].hp).toBe(MAX_HP);
    expect(newHost.snapshot.players[1].hp).toBe(MAX_HP);
    expect(newHost.snapshot.players[0].hand).toHaveLength(HAND_SIZE);
    // The opening seat alternates for a repeat pairing.
    expect(newHost.snapshot.firstSeat).toBe(1);
    expect(newHost.snapshot.active).toBe(1);
    // Play continues in the rematch without a new code.
    joined.host.send({ type: 'endTurn' });
    const hostReady = await joined.guest.waitFor(isUpdate);
    expect(hostReady.snapshot.planning).toBe(true);
    expect(hostReady.snapshot.ready[0]).toBe(true);
    joined.guest.send({ type: 'endTurn' });
    const resolved = await joined.guest.waitFor(isUpdate);
    expect(resolved.snapshot.planning).toBe(false);
    expect(resolved.snapshot.active).toBe(1);
    expect(resolved.snapshot.turn).toBe(2);
  });

  it('rejects rematch while a match is still playing', async () => {
    const harness = await startServer();
    const joined = await joinMatch(harness);
    joined.host.send({ type: 'rematch' });
    expect((await joined.host.waitFor(isRejected)).code).toBe('ILLEGAL_ACTION');
  });
});

async function signUpAndGetCookie(harness: Harness, name = 'Idea Tester'): Promise<string> {
  const email = `ideas-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`;
  const signUpRes = await fetch(`${harness.httpUrl}/api/auth/sign-up/email`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password: 'password123', name }),
  });
  if (signUpRes.status !== 200) throw new Error(`sign-up failed: ${signUpRes.status}`);
  return signUpRes.headers
    .getSetCookie()
    .map(c => c.split(';')[0])
    .join('; ');
}

/* ================= HTTP surface ================= */

describe('HTTP server', () => {
  it('serves /healthz and static client files, and blocks path traversal', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'cardlash-static-'));
    try {
      mkdirSync(join(dir, 'assets'));
      writeFileSync(join(dir, 'index.html'), '<!doctype html><div id="root">Cardlash</div>');
      writeFileSync(join(dir, 'assets', 'app.js'), 'console.log("hi")');
      const harness = await startServer({ staticDir: dir });

      const health = await fetch(`${harness.httpUrl}/healthz`);
      expect(health.status).toBe(200);
      expect(await health.text()).toBe('ok');

      const index = await fetch(`${harness.httpUrl}/`);
      expect(index.status).toBe(200);
      expect(index.headers.get('content-type')).toContain('text/html');
      expect(await index.text()).toContain('id="root"');

      const asset = await fetch(`${harness.httpUrl}/assets/app.js`);
      expect(asset.status).toBe(200);
      expect(asset.headers.get('content-type')).toContain('javascript');
      expect(asset.headers.get('cache-control')).toContain('immutable');

      const missing = await fetch(`${harness.httpUrl}/nope.txt`);
      expect(missing.status).toBe(404);

      const escaped = await new Promise<number>((resolve, reject) => {
        request(`${harness.httpUrl}/%2e%2e/%2e%2e/package.json`, res => {
          res.resume();
          resolve(res.statusCode ?? 0);
        })
          .on('error', reject)
          .end();
      });
      expect(escaped === 403 || escaped === 404).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('redirects plain HTTP to HTTPS and sends HSTS', async () => {
    const harness = await startServer({ forceHttps: true });
    const host = new URL(harness.httpUrl).host;
    const res = await fetch(`${harness.httpUrl}/api/meta`, { redirect: 'manual' });
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe(`https://${host}/api/meta`);
    expect(res.headers.get('strict-transport-security')).toBe('max-age=31536000; includeSubDomains');

    const health = await fetch(`${harness.httpUrl}/healthz`, { redirect: 'manual' });
    expect(health.status).toBe(200);

    const secure = await fetch(`${harness.httpUrl}/api/meta`, { headers: { 'x-forwarded-proto': 'https' } });
    expect(secure.status).toBe(200);
    expect(secure.headers.get('strict-transport-security')).toBe('max-age=31536000; includeSubDomains');

    // A forged forwarded host never reaches the redirect target.
    const spoofed = await fetch(`${harness.httpUrl}/api/meta`, {
      headers: { 'x-forwarded-host': 'evil.example' },
      redirect: 'manual',
    });
    expect(spoofed.status).toBe(301);
    expect(spoofed.headers.get('location')).toBe(`https://${host}/api/meta`);
  });

  it('accepts card ideas from signed-in users and validates functionality', async () => {
    const harness = await startServer();
    const cookie = await signUpAndGetCookie(harness);
    const post = (body: unknown, withAuth = true) =>
      fetch(`${harness.httpUrl}/api/card-ideas`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: harness.httpUrl, ...(withAuth ? { cookie } : {}) },
        body: JSON.stringify(body),
      });

    const anon = await post({ functionality: 'Deal 6 damage.' }, false);
    expect(anon.status).toBe(401);

    // State-changing requests without an Origin are rejected (CSRF guard).
    const noOrigin = await fetch(`${harness.httpUrl}/api/card-ideas`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie },
      body: JSON.stringify({ functionality: 'Deal 6 damage.' }),
    });
    expect(noOrigin.status).toBe(403);

    const ok = await post({ functionality: 'Deal 6 damage.', name: 'Test', type: 'attack' });
    expect(ok.status).toBe(200);
    const data = (await ok.json()) as { ok: boolean; id: number };
    expect(data.ok).toBe(true);
    expect(data.id).toBeGreaterThan(0);

    const missing = await post({ functionality: '   ' });
    expect(missing.status).toBe(400);

    const tooLong = await post({ functionality: 'x'.repeat(151) });
    expect(tooLong.status).toBe(400);

    const badType = await post({ functionality: 'Deal 6 damage.', type: 'spell' });
    expect(badType.status).toBe(400);
  });

  it('lists card ideas and records one vote per signed-in voter', async () => {
    const harness = await startServer();
    const cookie = await signUpAndGetCookie(harness);
    const secondCookie = await signUpAndGetCookie(harness);
    const post = (path: string, body: unknown, authCookie?: string) =>
      fetch(`${harness.httpUrl}${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: harness.httpUrl, ...(authCookie ? { cookie: authCookie } : {}) },
        body: JSON.stringify(body),
      });

    const created = await post('/api/card-ideas', { functionality: 'Deal 6 damage.', name: 'Test' }, cookie);
    const { id } = (await created.json()) as { id: number };

    const anon = await post(`/api/card-ideas/${id}/vote`, { value: 1 });
    expect(anon.status).toBe(401);

    const up = await post(`/api/card-ideas/${id}/vote`, { value: 1 }, cookie);
    expect(up.status).toBe(200);
    expect(await up.json()).toMatchObject({ ok: true, score: 1, myVote: 1 });

    // Same voter changing to downvote replaces the previous vote.
    const down = await post(`/api/card-ideas/${id}/vote`, { value: -1 }, cookie);
    expect(await down.json()).toMatchObject({ ok: true, score: -1, myVote: -1 });

    // A second voter adds to the score.
    const other = await post(`/api/card-ideas/${id}/vote`, { value: 1 }, secondCookie);
    expect(await other.json()).toMatchObject({ ok: true, score: 0, myVote: 1 });

    const list = await fetch(`${harness.httpUrl}/api/card-ideas`, { headers: { cookie } });
    const data = (await list.json()) as { ideas: Array<{ id: number; score: number; myVote: number }> };
    expect(data.ideas[0]).toMatchObject({ id, score: 0, myVote: -1 });

    const anonList = await fetch(`${harness.httpUrl}/api/card-ideas`);
    const anonData = (await anonList.json()) as { ideas: Array<{ id: number; score: number; myVote: number }> };
    expect(anonData.ideas[0]).toMatchObject({ id, score: 0, myVote: 0 });

    const bad = await post(`/api/card-ideas/${id}/vote`, { value: 5 }, cookie);
    expect(bad.status).toBe(400);
  });

  it('validates card idea cost and restricts status changes to admins', async () => {
    const harness = await startServer();
    const cookie = await signUpAndGetCookie(harness);
    const post = (path: string, body: unknown, withAuth = true) =>
      fetch(`${harness.httpUrl}${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: harness.httpUrl, ...(withAuth ? { cookie } : {}) },
        body: JSON.stringify(body),
      });

    const ok = await post('/api/card-ideas', { functionality: 'Deal 6 damage.', cost: 2 });
    expect(ok.status).toBe(200);
    const { id } = (await ok.json()) as { id: number };

    const list = await fetch(`${harness.httpUrl}/api/card-ideas?voter=guest-token-1`);
    const data = (await list.json()) as { ideas: Array<{ id: number; cost: number | null; status: string }> };
    expect(data.ideas[0]).toMatchObject({ id, cost: 2, status: 'pending' });

    const badCost = await post('/api/card-ideas', { functionality: 'Deal 6 damage.', cost: 12 });
    expect(badCost.status).toBe(400);

    const status = await post(`/api/admin/card-ideas/${id}/status`, { status: 'added' }, false);
    expect(status.status).toBe(401);
  });

  it('lets the author and admins delete an idea, but not other users', async () => {
    const harness = await startServer();
    const adminCookie = await signUpAndGetCookie(harness); // first account becomes admin
    const authorCookie = await signUpAndGetCookie(harness);
    const otherCookie = await signUpAndGetCookie(harness);

    const create = async (cookie: string, functionality: string) => {
      const res = await fetch(`${harness.httpUrl}/api/card-ideas`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', cookie, origin: harness.httpUrl },
        body: JSON.stringify({ functionality }),
      });
      return (await res.json()) as { id: number };
    };
    const del = (id: number, cookie?: string) =>
      fetch(`${harness.httpUrl}/api/card-ideas/${id}`, {
        method: 'DELETE',
        headers: { origin: harness.httpUrl, ...(cookie ? { cookie } : {}) },
      });
    const listedIds = async () => {
      const res = await fetch(`${harness.httpUrl}/api/card-ideas`);
      const data = (await res.json()) as { ideas: Array<{ id: number }> };
      return data.ideas.map(i => i.id);
    };

    const idea = await create(authorCookie, 'Deal 1 damage.');

    // Anonymous requests are rejected.
    expect((await del(idea.id)).status).toBe(401);

    // A different signed-in user cannot delete someone else's idea.
    expect((await del(idea.id, otherCookie)).status).toBe(403);
    expect(await listedIds()).toContain(idea.id);

    // The author can delete their own idea, and its votes go with it.
    expect((await del(idea.id, authorCookie)).status).toBe(200);
    expect(await listedIds()).not.toContain(idea.id);

    // An admin can delete anyone's idea.
    const adminTarget = await create(authorCookie, 'Deal 2 damage.');
    expect((await del(adminTarget.id, adminCookie)).status).toBe(200);
    expect(await listedIds()).not.toContain(adminTarget.id);

    // Deleting an idea that is already gone returns 404.
    expect((await del(adminTarget.id, adminCookie)).status).toBe(404);
  });

  it('redirects when the proxy reports a plain HTTP request', async () => {
    const harness = await startServer();
    const host = new URL(harness.httpUrl).host;
    const res = await fetch(`${harness.httpUrl}/api/meta`, {
      headers: { 'x-forwarded-proto': 'http' },
      redirect: 'manual',
    });
    expect(res.status).toBe(301);
    expect(res.headers.get('location')).toBe(`https://${host}/api/meta`);
  });
});
