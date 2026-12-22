import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { WebSocket } from 'ws';
import sharp from 'sharp';

import { createAppServer, type CardlashServer } from '../server/app';
import { BOT_EASY_NAME, BOT_NAME, botPlan } from '../server/bot';
import { accumulateEvents, getUserModeStats, recordMatch } from '../server/stats';
import { CARDS } from '../shared/cards';
import { CLASS_CARDS } from '../shared/classes';
import { createMatch } from '../shared/engine';
import pkg from '../package.json';
import type { ServerMessage } from '../shared/protocol';
import type { GameEvent } from '../shared/types';
import type { AnalyticsMatchDetail, AnalyticsMatchesPayload, AnalyticsSummaryPayload } from '../shared/analytics';

const servers: CardlashServer[] = [];
const sockets: WebSocket[] = [];

afterEach(async () => {
  for (const ws of sockets.splice(0)) {
    try {
      ws.terminate();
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

interface StartOptions {
  seed?: number;
  botDelayMs?: number;
  /** Omit the 5s test override so each mode's real timer (90s Quicks / 120s Duels) is used. */
  realTimers?: boolean;
}

async function startServer(seedOrOptions: number | StartOptions = 12345, botDelayMs?: number): Promise<Harness> {
  const opts: StartOptions = typeof seedOrOptions === 'number' ? { seed: seedOrOptions, botDelayMs } : seedOrOptions;
  const seed = opts.seed ?? 12345;
  const app = createAppServer({
    graceMs: 5000,
    dataDir: ':memory:',
    authSecret: 'test-secret-'.repeat(4),
    seed: () => seed,
    ...(opts.realTimers ? {} : { turnTimeMs: 5000 }),
    ...(opts.botDelayMs != null ? { botDelayMs: opts.botDelayMs } : {}),
  });
  servers.push(app);
  await app.ready;
  await new Promise<void>(resolve => app.server.listen(0, '127.0.0.1', () => resolve()));
  const { port } = app.server.address() as AddressInfo;
  return { app, httpUrl: `http://127.0.0.1:${port}`, wsUrl: `ws://127.0.0.1:${port}/ws` };
}



interface Account {
  cookie: string;
  user: { id: string; name: string; email: string };
}

async function signUp(h: Harness, email: string, name: string): Promise<Account> {
  const res = await fetch(`${h.httpUrl}/api/auth/sign-up/email`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: h.httpUrl },
    body: JSON.stringify({ email, password: 'password123', name }),
  });
  expect(res.status).toBe(200);
  const body = (await res.json()) as { user: Account['user'] };
  const cookie = res.headers
    .getSetCookie()
    .map(c => c.split(';')[0])
    .join('; ');
  expect(cookie).not.toBe('');
  return { cookie, user: body.user };
}

class WsClient {
  private readonly backlog: ServerMessage[] = [];
  private readonly waiters: Array<{ predicate: (m: ServerMessage) => boolean; resolve: (m: ServerMessage) => void }> = [];

  private constructor(readonly ws: WebSocket) {
    ws.on('message', data => {
      let msg: ServerMessage;
      try {
        msg = JSON.parse(data.toString()) as ServerMessage;
      } catch {
        return;
      }
      const idx = this.waiters.findIndex(w => w.predicate(msg));
      if (idx >= 0) {
        const [w] = this.waiters.splice(idx, 1);
        w.resolve(msg);
      } else {
        this.backlog.push(msg);
      }
    });
  }

  static connect(url: string, cookie?: string): Promise<WsClient> {
    return new Promise((resolve, reject) => {
      const ws = cookie ? new WebSocket(url, { headers: { cookie } }) : new WebSocket(url);
      sockets.push(ws);
      ws.once('open', () => resolve(new WsClient(ws)));
      ws.once('error', reject);
    });
  }

  send(msg: unknown): void {
    this.ws.send(JSON.stringify(msg));
  }

  waitFor<T extends ServerMessage>(predicate: (m: ServerMessage) => m is T, timeoutMs?: number): Promise<T>;
  waitFor(predicate: (m: ServerMessage) => boolean, timeoutMs?: number): Promise<ServerMessage>;
  waitFor(predicate: (m: ServerMessage) => boolean, timeoutMs = 3000): Promise<ServerMessage> {
    const idx = this.backlog.findIndex(predicate);
    if (idx >= 0) {
      const [msg] = this.backlog.splice(idx, 1);
      return Promise.resolve(msg);
    }
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Timed out waiting for WS message')), timeoutMs);
      this.waiters.push({
        predicate,
        resolve: msg => {
          clearTimeout(timer);
          resolve(msg);
        },
      });
    });
  }
}

const isQueue = (m: ServerMessage): m is Extract<ServerMessage, { type: 'queueState' }> => m.type === 'queueState';
const isSession = (m: ServerMessage): m is Extract<ServerMessage, { type: 'session' }> => m.type === 'session';
const isUpdate = (m: ServerMessage): m is Extract<ServerMessage, { type: 'matchUpdate' }> => m.type === 'matchUpdate';
const isUpdateWhere =
  (predicate: (snapshot: Extract<ServerMessage, { type: 'matchUpdate' }>['snapshot']) => boolean) =>
  (m: ServerMessage): m is Extract<ServerMessage, { type: 'matchUpdate' }> =>
    m.type === 'matchUpdate' && predicate(m.snapshot);
const isError = (m: ServerMessage): m is Extract<ServerMessage, { type: 'error' }> => m.type === 'error';

describe('accounts and profile', () => {
  it('signs up, reads /api/me, and rejects unauthenticated access', async () => {
    const h = await startServer();
    const account = await signUp(h, 'alice@example.com', 'Alice');

    const me = await fetch(`${h.httpUrl}/api/me`, { headers: { cookie: account.cookie } });
    expect(me.status).toBe(200);
    const body = (await me.json()) as { user: { name: string }; stats: { gamesPlayed: number }; avatarUrl: string | null };
    expect(body.user.name).toBe('Alice');
    expect(body.stats.gamesPlayed).toBe(0);
    expect(body.avatarUrl).toBeNull();

    const anon = await fetch(`${h.httpUrl}/api/me`);
    expect(anon.status).toBe(401);
  });

  it('sets an httpOnly, SameSite=Lax session cookie', async () => {
    const h = await startServer();
    const signUpRes = await fetch(`${h.httpUrl}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ email: 'cookie@example.com', password: 'password123', name: 'Cookie' }),
    });
    expect(signUpRes.status).toBe(200);
    const res = await fetch(`${h.httpUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ email: 'cookie@example.com', password: 'password123' }),
    });
    expect(res.status).toBe(200);
    const raw = res.headers.getSetCookie().join('; ');
    expect(raw).toMatch(/HttpOnly/i);
    expect(raw).toMatch(/SameSite=Lax/i);
  });

  it('signs in immediately after sign-up without email verification', async () => {
    const h = await startServer();
    const signUpRes = await fetch(`${h.httpUrl}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ email: 'verify@example.com', password: 'password123', name: 'Verify' }),
    });
    expect(signUpRes.status).toBe(200);
    const cookie = signUpRes.headers
      .getSetCookie()
      .map(c => c.split(';')[0])
      .join('; ');
    expect(cookie).not.toBe('');

    const me = await fetch(`${h.httpUrl}/api/me`, { headers: { cookie } });
    expect(me.status).toBe(200);

    const signIn = await fetch(`${h.httpUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ email: 'verify@example.com', password: 'password123' }),
    });
    expect(signIn.status).toBe(200);
  });

  it('lets a signed-in user update their name, email and password', async () => {
    const h = await startServer();
    const account = await signUp(h, 'profile@example.com', 'Profile');
    const authed = (path: string, body: unknown) =>
      fetch(`${h.httpUrl}${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: h.httpUrl, cookie: account.cookie },
        body: JSON.stringify(body),
      });

    const renamed = await authed('/api/auth/update-user', { name: 'Renamed' });
    expect(renamed.status).toBe(200);
    const me = await fetch(`${h.httpUrl}/api/me`, { headers: { cookie: account.cookie } });
    expect(((await me.json()) as { user: { name: string } }).user.name).toBe('Renamed');

    const emailChange = await authed('/api/auth/change-email', { newEmail: 'renamed@example.com' });
    expect(emailChange.status).toBe(200);
    const row = h.app.db.prepare('SELECT email FROM user WHERE id = ?').get(account.user.id) as { email: string };
    expect(row.email).toBe('renamed@example.com');

    const passwordChange = await authed('/api/auth/change-password', {
      currentPassword: 'password123',
      newPassword: 'newpassword123',
    });
    expect(passwordChange.status).toBe(200);
    const signIn = await fetch(`${h.httpUrl}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ email: 'renamed@example.com', password: 'newpassword123' }),
    });
    expect(signIn.status).toBe(200);
  });

  it('rate limits sign-up per IP', async () => {
    const h = await startServer();
    for (let i = 0; i < 5; i++) {
      const res = await fetch(`${h.httpUrl}/api/auth/sign-up/email`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: h.httpUrl },
        body: JSON.stringify({ email: `rl${i}@example.com`, password: 'password123', name: `RL ${i}` }),
      });
      expect(res.status).toBe(200);
    }
    const blocked = await fetch(`${h.httpUrl}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ email: 'rl5@example.com', password: 'password123', name: 'RL 5' }),
    });
    expect(blocked.status).toBe(429);
  });

  it('uploads, validates, compresses and serves avatars', async () => {
    const h = await startServer();
    const account = await signUp(h, 'bob@example.com', 'Bob');

    const png = await sharp({ create: { width: 1200, height: 1200, channels: 3, background: '#c0392b' } })
      .png()
      .toBuffer();
    const upload = await fetch(`${h.httpUrl}/api/profile/avatar`, {
      method: 'POST',
      headers: { cookie: account.cookie, 'content-type': 'image/png', origin: h.httpUrl },
      body: png,
    });
    expect(upload.status).toBe(200);
    const uploaded = (await upload.json()) as { avatarUrl: string; bytes: number };
    expect(uploaded.avatarUrl).toMatch(/^\/api\/avatar\/.+\?v=1$/);
    expect(uploaded.bytes).toBeLessThanOrEqual(1024 * 1024);

    const served = await fetch(`${h.httpUrl}${uploaded.avatarUrl}`);
    expect(served.status).toBe(200);
    expect(served.headers.get('content-type')).toBe('image/webp');
    expect(served.headers.get('x-content-type-options')).toBe('nosniff');
    const bytes = Buffer.from(await served.arrayBuffer());
    expect(bytes.length).toBeLessThanOrEqual(1024 * 1024);
    expect(bytes.subarray(0, 4).toString('ascii')).toBe('RIFF');
    expect(bytes.subarray(8, 12).toString('ascii')).toBe('WEBP');

    const me = await fetch(`${h.httpUrl}/api/me`, { headers: { cookie: account.cookie } });
    const meBody = (await me.json()) as { avatarUrl: string | null };
    expect(meBody.avatarUrl).toBe(uploaded.avatarUrl);

    // Wrong content type.
    const wrongType = await fetch(`${h.httpUrl}/api/profile/avatar`, {
      method: 'POST',
      headers: { cookie: account.cookie, 'content-type': 'text/plain', origin: h.httpUrl },
      body: png,
    });
    expect(wrongType.status).toBe(415);

    // Magic bytes claim PNG but the payload is not decodable.
    const fake = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from('not an image')]);
    const fakeRes = await fetch(`${h.httpUrl}/api/profile/avatar`, {
      method: 'POST',
      headers: { cookie: account.cookie, 'content-type': 'image/png', origin: h.httpUrl },
      body: fake,
    });
    expect(fakeRes.status).toBe(400);

    // Cross-origin POST is rejected.
    const cross = await fetch(`${h.httpUrl}/api/profile/avatar`, {
      method: 'POST',
      headers: { cookie: account.cookie, 'content-type': 'image/png', origin: 'http://evil.example' },
      body: png,
    });
    expect(cross.status).toBe(403);

    // Unauthenticated upload is rejected.
    const anon = await fetch(`${h.httpUrl}/api/profile/avatar`, {
      method: 'POST',
      headers: { 'content-type': 'image/png', origin: h.httpUrl },
      body: png,
    });
    expect(anon.status).toBe(401);

    // Oversized upload is rejected before decoding.
    const huge = Buffer.alloc(6 * 1024 * 1024);
    huge.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const tooBig = await fetch(`${h.httpUrl}/api/profile/avatar`, {
      method: 'POST',
      headers: { cookie: account.cookie, 'content-type': 'image/png', origin: h.httpUrl },
      body: huge,
    });
    expect(tooBig.status).toBe(413);
  });
});

describe('matchmaking queue', () => {
  it('requires authentication', async () => {
    const h = await startServer();
    const guest = await WsClient.connect(h.wsUrl);
    guest.send({ type: 'queueJoin' });
    const err = await guest.waitFor(isError);
    expect(err.code).toBe('NOT_AUTHENTICATED');
  });

  it('pairs two queued accounts into a live match', async () => {
    const h = await startServer();
    const alice = await signUp(h, 'alice@example.com', 'Alice');
    const bob = await signUp(h, 'bob@example.com', 'Bob');

    const a = await WsClient.connect(h.wsUrl, alice.cookie);
    const b = await WsClient.connect(h.wsUrl, bob.cookie);

    a.send({ type: 'queueJoin' });
    const waiting = await a.waitFor(isQueue);
    expect(waiting).toMatchObject({ inQueue: true, waiting: 1 });

    b.send({ type: 'queueJoin' });
    const aSession = await a.waitFor(isSession);
    const bSession = await b.waitFor(isSession);
    expect(aSession.you).toBe(0);
    expect(bSession.you).toBe(1);
    expect(aSession.name).toBe('Alice');
    expect(bSession.name).toBe('Bob');
    expect(aSession.code).toBe(bSession.code);

    const aUpdate = await a.waitFor(isUpdate);
    const bUpdate = await b.waitFor(isUpdate);
    expect(aUpdate.initial).toBe(true);
    expect(bUpdate.initial).toBe(true);
    expect(aUpdate.snapshot.players[0].name).toBe('Alice');
    expect(aUpdate.snapshot.players[1].name).toBe('Bob');
  });

  it('rejects queueing while the account is already in an active match', async () => {
    const h = await startServer();
    const alice = await signUp(h, 'alice@example.com', 'Alice');
    const bob = await signUp(h, 'bob@example.com', 'Bob');
    const a = await WsClient.connect(h.wsUrl, alice.cookie);
    const b = await WsClient.connect(h.wsUrl, bob.cookie);
    a.send({ type: 'queueJoin' });
    await a.waitFor(isQueue);
    b.send({ type: 'queueJoin' });
    await a.waitFor(isSession);
    await b.waitFor(isSession);

    const aSecondTab = await WsClient.connect(h.wsUrl, alice.cookie);
    aSecondTab.send({ type: 'queueJoin' });
    const err = await aSecondTab.waitFor(isError);
    expect(err.code).toBe('INVALID_MESSAGE');
  });

  it('cancels a queue entry and replaces a duplicate tab for the same account', async () => {
    const h = await startServer();
    const alice = await signUp(h, 'alice@example.com', 'Alice');
    const a1 = await WsClient.connect(h.wsUrl, alice.cookie);
    const a2 = await WsClient.connect(h.wsUrl, alice.cookie);

    a1.send({ type: 'queueJoin' });
    expect(await a1.waitFor(isQueue)).toMatchObject({ inQueue: true, waiting: 1 });

    a2.send({ type: 'queueJoin' });
    expect(await a1.waitFor(isQueue)).toMatchObject({ inQueue: false });
    expect(await a2.waitFor(isQueue)).toMatchObject({ inQueue: true, waiting: 1 });

    a2.send({ type: 'queueLeave' });
    expect(await a2.waitFor(isQueue)).toMatchObject({ inQueue: false, waiting: 0 });
  });

  it('keeps one account in a single room across tabs', async () => {
    const h = await startServer();
    const alice = await signUp(h, 'onetab@example.com', 'Alice');
    const first = await WsClient.connect(h.wsUrl, alice.cookie);
    first.send({ type: 'createRoom', name: 'Alice' });
    const session = await first.waitFor(isSession);
    await first.waitFor(m => m.type === 'waiting');

    const second = await WsClient.connect(h.wsUrl, alice.cookie);
    // A second tab cannot take the remaining seat of the same room...
    second.send({ type: 'joinRoom', code: session.code, name: 'Alice' });
    expect((await second.waitFor(isError)).code).toBe('INVALID_MESSAGE');
    // ...nor open another room while the account is still seated.
    second.send({ type: 'createRoom', name: 'Alice' });
    expect((await second.waitFor(isError)).code).toBe('INVALID_MESSAGE');
  });
});

describe('stats and leaderboards', () => {
  it('records wins and games when a queued match ends, and exposes leaderboards', async () => {
    const h = await startServer();
    const alice = await signUp(h, 'alice@example.com', 'Alice');
    const bob = await signUp(h, 'bob@example.com', 'Bob');
    const a = await WsClient.connect(h.wsUrl, alice.cookie);
    const b = await WsClient.connect(h.wsUrl, bob.cookie);

    a.send({ type: 'queueJoin' });
    await a.waitFor(isQueue);
    b.send({ type: 'queueJoin' });
    const aSession = await a.waitFor(isSession);
    await b.waitFor(isSession);
    await a.waitFor(isUpdate);
    await b.waitFor(isUpdate);

    // Seat 0 surrenders; seat 1 wins.
    const winner = aSession.you === 0 ? b : a;
    const loser = aSession.you === 0 ? a : b;
    loser.send({ type: 'surrender' });
    const over = await winner.waitFor(m => m.type === 'matchUpdate' && m.snapshot.status === 'over');
    expect(over.type).toBe('matchUpdate');

    const lb = await fetch(`${h.httpUrl}/api/leaderboard?metric=wins`);
    expect(lb.status).toBe(200);
    const board = (await lb.json()) as { entries: Array<{ name: string; value: number; gamesPlayed: number; wins: number }> };
    expect(board.entries[0]).toMatchObject({ name: 'Bob', value: 1, gamesPlayed: 1, wins: 1 });
    expect(board.entries[1]).toMatchObject({ name: 'Alice', value: 0, gamesPlayed: 1, wins: 0 });

    const bad = await fetch(`${h.httpUrl}/api/leaderboard?metric=drop_table`);
    expect(bad.status).toBe(400);
  });

  it('sums per-mode stats across rulesets instead of keeping only one', async () => {
    const h = await startServer();
    const alice = await signUp(h, 'alice@example.com', 'Alice');
    const seat = (mode: 'duels' | 'quicks', ruleset: 'classic' | 'experimental', won: boolean, damageDealt: number, damageBlocked: number) => ({
      userId: alice.user.id,
      mode,
      ruleset,
      classId: null,
      won,
      damageDealt,
      damageBlocked,
    });
    recordMatch(h.app.db, [seat('duels', 'classic', true, 10, 2)]);
    recordMatch(h.app.db, [seat('duels', 'experimental', false, 4, 1)]);
    recordMatch(h.app.db, [seat('quicks', 'experimental', true, 6, 3)]);

    const { overall, modes } = getUserModeStats(h.app.db, alice.user.id);
    expect(modes.duels).toEqual({ gamesPlayed: 2, wins: 1, damageDealt: 14, damageBlocked: 3 });
    expect(modes.quicks).toEqual({ gamesPlayed: 1, wins: 1, damageDealt: 6, damageBlocked: 3 });
    expect(modes.drafts).toEqual({ gamesPlayed: 0, wins: 0, damageDealt: 0, damageBlocked: 0 });
    expect(overall).toEqual({ gamesPlayed: 3, wins: 2, damageDealt: 20, damageBlocked: 6 });
  });

  it('records damage dealt and blocked from a real match', async () => {
    const h = await startServer(411);
    const alice = await signUp(h, 'alice@example.com', 'Alice');
    const bob = await signUp(h, 'bob@example.com', 'Bob');
    const a = await WsClient.connect(h.wsUrl, alice.cookie);
    const b = await WsClient.connect(h.wsUrl, bob.cookie);

    a.send({ type: 'queueJoin' });
    await a.waitFor(isQueue);
    b.send({ type: 'queueJoin' });
    const aSession = await a.waitFor(isSession);
    await b.waitFor(isSession);
    const aInitial = await a.waitFor(isUpdate);
    const bInitial = await b.waitFor(isUpdate);

    const seat0 = aSession.you === 0 ? a : b;
    const seat1 = aSession.you === 0 ? b : a;
    const snap0 = aSession.you === 0 ? aInitial.snapshot : bInitial.snapshot;

    // Collect every authoritative event the clients saw, so the expected
    // damage totals come from the same stream the server folded into stats.
    const events: GameEvent[] = [...aInitial.events];

    const act = async (actor: WsClient, other: WsClient, msg: unknown) => {
      actor.send(msg);
      const [mine, theirs] = await Promise.all([actor.waitFor(isUpdate), other.waitFor(isUpdate)]);
      events.push(...mine.events);
      return { mine: mine.snapshot, theirs: theirs.snapshot };
    };

    // Play whatever the shuffled opening hand offers: prefer an affordable
    // attack, otherwise any affordable card. Never depends on a specific draw.
    const playOne = async (actor: WsClient, other: WsClient, snap: typeof snap0) => {
      const me = snap.players[snap.you];
      const affordable = me.hand.filter(c => CARDS[c.cardId].cost <= me.energy);
      const card = affordable.find(c => CARDS[c.cardId].type === 'attack') ?? affordable[0];
      if (card) await act(actor, other, { type: 'placeCard', cardUid: card.uid });
      return act(actor, other, { type: 'endTurn' });
    };

    const afterTurn0 = await playOne(seat0, seat1, snap0);
    await playOne(seat1, seat0, afterTurn0.theirs);

    // Seat 1 surrenders; seat 0 wins.
    seat1.send({ type: 'surrender' });
    const over = await seat0.waitFor(m => m.type === 'matchUpdate' && m.snapshot.status === 'over');
    expect(over.type).toBe('matchUpdate');

    const meA = (await (await fetch(`${h.httpUrl}/api/me`, { headers: { cookie: alice.cookie } })).json()) as {
      stats: { gamesPlayed: number; wins: number; damageDealt: number; damageBlocked: number };
    };
    const meB = (await (await fetch(`${h.httpUrl}/api/me`, { headers: { cookie: bob.cookie } })).json()) as {
      stats: { gamesPlayed: number; wins: number; damageDealt: number; damageBlocked: number };
    };
    const expected: [{ damageDealt: number; damageBlocked: number }, { damageDealt: number; damageBlocked: number }] = [
      { damageDealt: 0, damageBlocked: 0 },
      { damageDealt: 0, damageBlocked: 0 },
    ];
    accumulateEvents(expected, events);
    const aliceSeat = aSession.you;
    const bobSeat = aliceSeat === 0 ? 1 : 0;
    expect(meA.stats).toEqual({ gamesPlayed: 1, wins: aliceSeat === 0 ? 1 : 0, ...expected[aliceSeat] });
    expect(meB.stats).toEqual({ gamesPlayed: 1, wins: aliceSeat === 0 ? 0 : 1, ...expected[bobSeat] });

    // Only wins leaderboards exist now; damage is no longer a ranked metric.
    const damageLb = await fetch(`${h.httpUrl}/api/leaderboard?metric=damageDealt`);
    expect(damageLb.status).toBe(400);
    expect((await fetch(`${h.httpUrl}/api/leaderboard?metric=damageBlocked`)).status).toBe(400);
    expect((await fetch(`${h.httpUrl}/api/leaderboard?metric=gamesPlayed`)).status).toBe(400);

    // Per-mode stats: the match above was a Duels match, so it only counts on the Duels board.
    const winsLb = (await (await fetch(`${h.httpUrl}/api/leaderboard?metric=wins&mode=duels`)).json()) as {
      entries: Array<{ name: string; value: number }>;
    };
    expect(winsLb.entries[0]).toMatchObject({ name: 'Alice', value: 1 });
    const quicksLb = (await (await fetch(`${h.httpUrl}/api/leaderboard?metric=wins&mode=quicks`)).json()) as {
      entries: unknown[];
    };
    expect(quicksLb.entries).toEqual([]);
    expect((await fetch(`${h.httpUrl}/api/leaderboard?metric=wins&mode=unknown`)).status).toBe(400);
  });

  it('accumulates damage dealt and blocked from authoritative events', () => {
    const stats: [{ damageDealt: number; damageBlocked: number }, { damageDealt: number; damageBlocked: number }] = [
      { damageDealt: 0, damageBlocked: 0 },
      { damageDealt: 0, damageBlocked: 0 },
    ];
    const events: GameEvent[] = [
      { type: 'wardHit', target: 1, wardUid: 'w', cardId: 'defend', hpBefore: 5, hpAfter: 0, absorbed: 5, destroyed: true },
      { type: 'hpLost', source: 0, target: 1, amount: 6, absorbed: 5, hpAfter: 74, lethal: false },
      { type: 'poisonTicked', player: 1, amount: 2, roundsLeft: 1, hpAfter: 72, lethal: false },
      { type: 'asideTicked', player: 1, kind: 'curseTarget', amount: 3, roundsLeft: 1, hpAfter: 69, lethal: false },
      { type: 'asideTicked', player: 0, kind: 'curseSelf', amount: 2, roundsLeft: 1, hpAfter: 78, lethal: false },
    ];
    accumulateEvents(stats, events);
    expect(stats[0]).toEqual({ damageDealt: 16, damageBlocked: 0 });
    expect(stats[1]).toEqual({ damageDealt: 0, damageBlocked: 5 });
  });
});

describe('player survey', () => {
  const recordGames = (h: Harness, userId: string, count: number) => {
    for (let i = 0; i < count; i++) {
      recordMatch(h.app.db, [{ userId, mode: 'duels', ruleset: 'classic', classId: null, won: false, damageDealt: 0, damageBlocked: 0 }]);
    }
  };

  const surveyStatus = async (h: Harness, cookie: string) => {
    const res = await fetch(`${h.httpUrl}/api/survey/status`, { headers: { cookie } });
    expect(res.status).toBe(200);
    return (await res.json()) as {
      completed: boolean;
      skipped: boolean;
      gamesPlayed: number;
      shouldPrompt: boolean;
      mandatory: boolean;
    };
  };

  it('prompts after 2 games, allows skip, then requires questions 1 and 7 after 4 games', async () => {
    const h = await startServer();
    const account = await signUp(h, 'survey@example.com', 'Surveyor');

    expect(await surveyStatus(h, account.cookie)).toMatchObject({
      completed: false,
      skipped: false,
      gamesPlayed: 0,
      shouldPrompt: false,
      mandatory: false,
    });

    recordGames(h, account.user.id, 1);
    expect(await surveyStatus(h, account.cookie)).toMatchObject({ gamesPlayed: 1, shouldPrompt: false });

    recordGames(h, account.user.id, 1);
    expect(await surveyStatus(h, account.cookie)).toMatchObject({
      gamesPlayed: 2,
      shouldPrompt: true,
      mandatory: false,
    });

    const skip = await fetch(`${h.httpUrl}/api/survey/skip`, {
      method: 'POST',
      headers: { cookie: account.cookie, origin: h.httpUrl },
    });
    expect(skip.status).toBe(200);
    expect(await surveyStatus(h, account.cookie)).toMatchObject({ skipped: true, shouldPrompt: false });

    recordGames(h, account.user.id, 1);
    expect(await surveyStatus(h, account.cookie)).toMatchObject({ gamesPlayed: 3, shouldPrompt: false });

    recordGames(h, account.user.id, 1);
    expect(await surveyStatus(h, account.cookie)).toMatchObject({
      gamesPlayed: 4,
      shouldPrompt: true,
      mandatory: true,
    });

    const missing = await fetch(`${h.httpUrl}/api/survey/response`, {
      method: 'POST',
      headers: { cookie: account.cookie, 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({}),
    });
    expect(missing.status).toBe(400);

    const onlyQ1 = await fetch(`${h.httpUrl}/api/survey/response`, {
      method: 'POST',
      headers: { cookie: account.cookie, 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ q1: 8 }),
    });
    expect(onlyQ1.status).toBe(400);

    const submit = await fetch(`${h.httpUrl}/api/survey/response`, {
      method: 'POST',
      headers: { cookie: account.cookie, 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ q1: 8, q7: 9 }),
    });
    expect(submit.status).toBe(200);
    expect(await surveyStatus(h, account.cookie)).toMatchObject({
      completed: true,
      shouldPrompt: false,
      mandatory: false,
    });

    const row = h.app.db
      .prepare('SELECT q1, q2, q3, q7, q8, completed_at FROM user_survey WHERE user_id = ?')
      .get(account.user.id) as { q1: number; q2: number | null; q3: string | null; q7: number; q8: string | null; completed_at: number };
    expect(row).toMatchObject({ q1: 8, q2: null, q3: null, q7: 9, q8: null });
    expect(row.completed_at).toBeTypeOf('number');
  });

  it('allows an optional partial submission after 2 games, blocks resubmission, and validates inputs', async () => {
    const h = await startServer();
    const account = await signUp(h, 'optional@example.com', 'Optional');
    recordGames(h, account.user.id, 2);

    const empty = await fetch(`${h.httpUrl}/api/survey/response`, {
      method: 'POST',
      headers: { cookie: account.cookie, 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({}),
    });
    expect(empty.status).toBe(400);

    const partial = await fetch(`${h.httpUrl}/api/survey/response`, {
      method: 'POST',
      headers: { cookie: account.cookie, 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ q3: 'Good pacing.' }),
    });
    expect(partial.status).toBe(200);
    expect(await surveyStatus(h, account.cookie)).toMatchObject({ completed: true, shouldPrompt: false });

    const resubmit = await fetch(`${h.httpUrl}/api/survey/response`, {
      method: 'POST',
      headers: { cookie: account.cookie, 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ q3: 'Changed my mind.' }),
    });
    expect(resubmit.status).toBe(400);

    const badRating = await fetch(`${h.httpUrl}/api/survey/response`, {
      method: 'POST',
      headers: { cookie: account.cookie, 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ q1: 11 }),
    });
    expect(badRating.status).toBe(400);

    const longText = await fetch(`${h.httpUrl}/api/survey/response`, {
      method: 'POST',
      headers: { cookie: account.cookie, 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ q3: 'x'.repeat(2001) }),
    });
    expect(longText.status).toBe(400);

    const cross = await fetch(`${h.httpUrl}/api/survey/response`, {
      method: 'POST',
      headers: { cookie: account.cookie, 'content-type': 'application/json', origin: 'http://evil.example' },
      body: JSON.stringify({}),
    });
    expect(cross.status).toBe(403);

    const anon = await fetch(`${h.httpUrl}/api/survey/status`);
    expect(anon.status).toBe(401);
  });
});

describe('account data rights', () => {
  it('exports all account data and deletes the account and related rows', async () => {
    const h = await startServer();
    const account = await signUp(h, 'gdpr@example.com', 'GDPR User');

    recordMatch(h.app.db, [{ userId: account.user.id, mode: 'duels', ruleset: 'classic', classId: null, won: true, damageDealt: 12, damageBlocked: 4 }]);
    recordMatch(h.app.db, [{ userId: account.user.id, mode: 'duels', ruleset: 'classic', classId: null, won: false, damageDealt: 0, damageBlocked: 0 }]);
    h.app.db
      .prepare('INSERT INTO seat_history (user_a, user_b, first_user_id) VALUES (?, ?, ?)')
      .run(account.user.id, 'other-account', account.user.id);
    h.app.db
      .prepare('INSERT INTO seat_history (user_a, user_b, first_user_id) VALUES (?, ?, ?)')
      .run('other-account-2', account.user.id, 'other-account-2');
    await fetch(`${h.httpUrl}/api/survey/response`, {
      method: 'POST',
      headers: { cookie: account.cookie, 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ q1: 9, q7: 8, q3: 'Nice idea' }),
    });
    const png = await sharp({ create: { width: 64, height: 64, channels: 3, background: '#8e44ad' } })
      .png()
      .toBuffer();
    const upload = await fetch(`${h.httpUrl}/api/profile/avatar`, {
      method: 'POST',
      headers: { cookie: account.cookie, 'content-type': 'image/png', origin: h.httpUrl },
      body: png,
    });
    expect(upload.status).toBe(200);
    const uploaded = (await upload.json()) as { avatarUrl: string };
    const ideaRes = await fetch(`${h.httpUrl}/api/card-ideas`, {
      method: 'POST',
      headers: { cookie: account.cookie, 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ functionality: 'Deal 6 damage.', name: 'GDPR Strike', cost: 1 }),
    });
    expect(ideaRes.status).toBe(200);
    const { id: ideaId } = (await ideaRes.json()) as { id: number };
    const voteRes = await fetch(`${h.httpUrl}/api/card-ideas/${ideaId}/vote`, {
      method: 'POST',
      headers: { cookie: account.cookie, 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ value: 1 }),
    });
    expect(voteRes.status).toBe(200);
    const bugRes = await fetch(`${h.httpUrl}/api/bug-reports`, {
      method: 'POST',
      headers: { cookie: account.cookie, 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ body: '  Crash when rematching  ' }),
    });
    expect(bugRes.status).toBe(200);
    const { id: bugReportId } = (await bugRes.json()) as { id: number };
    const classRes = await fetch(`${h.httpUrl}/api/profile/class`, {
      method: 'PUT',
      headers: { cookie: account.cookie, 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ classId: 'oracle' }),
    });
    expect(classRes.status).toBe(200);
    const badClass = await fetch(`${h.httpUrl}/api/profile/class`, {
      method: 'PUT',
      headers: { cookie: account.cookie, 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ classId: 'wizard' }),
    });
    expect(badClass.status).toBe(400);
    const meWithClass = (await (await fetch(`${h.httpUrl}/api/me`, { headers: { cookie: account.cookie } })).json()) as {
      activeClass: string | null;
    };
    expect(meWithClass.activeClass).toBe('oracle');

    const exported = await fetch(`${h.httpUrl}/api/account/export`, { headers: { cookie: account.cookie } });
    expect(exported.status).toBe(200);
    expect(exported.headers.get('content-disposition')).toContain('cardlash-account.json');
    const data = (await exported.json()) as {
      account: { email: string; name: string };
      stats: { gamesPlayed: number; wins: number; damageDealt: number; damageBlocked: number };
      survey: { q1: number; q7: number; q3: string } | null;
      activeClass: string | null;
      seatHistory: { pairings: number; opened: number };
      avatar: string | null;
      cardIdeas: Array<{ id: number; name: string; functionality: string }>;
      cardIdeaVotes: Array<{ ideaId: number; value: number }>;
      bugReports: Array<{ id: number; body: string; status: string; createdAt: number; updatedAt: number }>;
    };
    expect(data.account).toMatchObject({ email: 'gdpr@example.com', name: 'GDPR User' });
    expect(data.stats).toEqual({ gamesPlayed: 2, wins: 1, damageDealt: 12, damageBlocked: 4 });
    expect(data.survey).toMatchObject({ q1: 9, q7: 8, q3: 'Nice idea' });
    expect(data.activeClass).toBe('oracle');
    expect(data.seatHistory).toEqual({ pairings: 2, opened: 1 });
    expect(data.avatar).toMatch(/^data:image\/webp;base64,/);
    expect(data.cardIdeas).toHaveLength(1);
    expect(data.cardIdeas[0]).toMatchObject({ name: 'GDPR Strike', functionality: 'Deal 6 damage.' });
    expect(data.cardIdeaVotes).toEqual([{ ideaId, value: 1, createdAt: expect.any(Number) }]);
    expect(data.bugReports).toEqual([
      { id: bugReportId, body: 'Crash when rematching', status: 'open', createdAt: expect.any(Number), updatedAt: expect.any(Number) },
    ]);

    const cross = await fetch(`${h.httpUrl}/api/account`, {
      method: 'DELETE',
      headers: { cookie: account.cookie, origin: 'http://evil.example' },
    });
    expect(cross.status).toBe(403);

    const deleted = await fetch(`${h.httpUrl}/api/account`, {
      method: 'DELETE',
      headers: { cookie: account.cookie, origin: h.httpUrl },
    });
    expect(deleted.status).toBe(200);

    const me = await fetch(`${h.httpUrl}/api/me`, { headers: { cookie: account.cookie } });
    expect(me.status).toBe(401);
    const avatar = await fetch(`${h.httpUrl}${uploaded.avatarUrl}`);
    expect(avatar.status).toBe(404);
    const lb = (await (await fetch(`${h.httpUrl}/api/leaderboard?metric=wins`)).json()) as { entries: unknown[] };
    expect(lb.entries).toHaveLength(0);
    const remainingIdeas = h.app.db.prepare('SELECT COUNT(*) AS n FROM card_ideas WHERE id = ?').get(ideaId) as { n: number };
    expect(remainingIdeas.n).toBe(0);
    const remainingVotes = h.app.db.prepare('SELECT COUNT(*) AS n FROM card_idea_votes WHERE voter_key = ?').get(`user:${account.user.id}`) as { n: number };
    expect(remainingVotes.n).toBe(0);
    const remainingReports = h.app.db.prepare('SELECT COUNT(*) AS n FROM bug_reports WHERE id = ?').get(bugReportId) as { n: number };
    expect(remainingReports.n).toBe(0);
    const remainingSeats = h.app.db
      .prepare('SELECT COUNT(*) AS n FROM seat_history WHERE user_a = ? OR user_b = ?')
      .get(account.user.id, account.user.id) as { n: number };
    expect(remainingSeats.n).toBe(0);
    for (const table of ['user', 'session', 'account', 'user_mode_stats', 'user_avatar', 'user_survey', 'user_active_class', 'bug_reports']) {
      const column = table === 'user' ? 'id' : table === 'session' || table === 'account' ? 'userId' : 'user_id';
      const row = h.app.db.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE ${column} = ?`).get(account.user.id) as { n: number };
      expect(row.n).toBe(0);
    }

    const anon = await fetch(`${h.httpUrl}/api/account/export`);
    expect(anon.status).toBe(401);
  });
});

describe('bug reports', () => {
  it('requires sign-in and validates bug report submissions', async () => {
    const h = await startServer();
    const alice = await signUp(h, 'bugreporter@example.com', 'Bug Reporter');
    const bob = await signUp(h, 'other@example.com', 'Other');

    const anonGet = await fetch(`${h.httpUrl}/api/bug-reports`);
    expect(anonGet.status).toBe(401);
    const anonPost = await fetch(`${h.httpUrl}/api/bug-reports`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ body: 'Anonymous bug' }),
    });
    expect(anonPost.status).toBe(401);

    const post = (cookie: string, body: unknown, origin = h.httpUrl) =>
      fetch(`${h.httpUrl}/api/bug-reports`, {
        method: 'POST',
        headers: { cookie, 'content-type': 'application/json', origin },
        body: typeof body === 'string' ? body : JSON.stringify(body),
      });

    expect((await post(alice.cookie, { body: '' })).status).toBe(400);
    expect((await post(alice.cookie, { body: '   ' })).status).toBe(400);
    expect((await post(alice.cookie, { body: 'x'.repeat(2001) })).status).toBe(400);
    expect((await post(alice.cookie, 'not json')).status).toBe(400);
    expect((await post(alice.cookie, { body: 'Cross origin' }, 'http://evil.example')).status).toBe(403);

    const created = await post(alice.cookie, { body: '  Card stuck on the mat after End Turn.  ' });
    expect(created.status).toBe(200);
    const createdBody = (await created.json()) as { ok: boolean; id: number };
    expect(createdBody.ok).toBe(true);
    expect(createdBody.id).toBeGreaterThan(0);

    const listAliceRes = await fetch(`${h.httpUrl}/api/bug-reports`, { headers: { cookie: alice.cookie } });
    expect(listAliceRes.status).toBe(200);
    const listAlice = (await listAliceRes.json()) as {
      reports: Array<{ id: number; body: string; status: string; createdAt: number; updatedAt: number }>;
    };
    expect(listAlice.reports).toEqual([
      {
        id: createdBody.id,
        body: 'Card stuck on the mat after End Turn.',
        status: 'open',
        createdAt: expect.any(Number),
        updatedAt: expect.any(Number),
      },
    ]);

    const listBob = (await (
      await fetch(`${h.httpUrl}/api/bug-reports`, { headers: { cookie: bob.cookie } })
    ).json()) as { reports: unknown[] };
    expect(listBob.reports).toHaveLength(0);

    const methodNotAllowed = await fetch(`${h.httpUrl}/api/bug-reports`, {
      method: 'DELETE',
      headers: { cookie: alice.cookie, origin: h.httpUrl },
    });
    expect(methodNotAllowed.status).toBe(405);
  });

  it('lets admins list bug reports with author emails, update statuses and delete reports', async () => {
    const h = await startServer();
    const admin = await signUp(h, 'admin@example.com', 'Admin');
    const user = await signUp(h, 'player@example.com', 'Player');

    const created = await fetch(`${h.httpUrl}/api/bug-reports`, {
      method: 'POST',
      headers: { cookie: user.cookie, 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ body: 'Opponent hand stays on screen after rematch.' }),
    });
    expect(created.status).toBe(200);
    const { id } = (await created.json()) as { id: number };

    const anonList = await fetch(`${h.httpUrl}/api/admin/bug-reports`);
    expect(anonList.status).toBe(401);
    const userList = await fetch(`${h.httpUrl}/api/admin/bug-reports`, { headers: { cookie: user.cookie } });
    expect(userList.status).toBe(403);

    const adminListRes = await fetch(`${h.httpUrl}/api/admin/bug-reports`, { headers: { cookie: admin.cookie } });
    expect(adminListRes.status).toBe(200);
    const raw = await adminListRes.text();
    expect(raw).toContain('player@example.com');
    const adminList = JSON.parse(raw) as {
      reports: Array<{
        id: number;
        authorId: string;
        authorName: string;
        authorEmail: string;
        body: string;
        status: string;
        createdAt: number;
        updatedAt: number;
      }>;
    };
    expect(adminList.reports).toHaveLength(1);
    expect(adminList.reports[0]).toMatchObject({
      id,
      authorId: user.user.id,
      authorName: 'Player',
      authorEmail: 'player@example.com',
      body: 'Opponent hand stays on screen after rematch.',
      status: 'open',
    });

    const setStatus = (cookie: string | null, body: unknown, origin = h.httpUrl, reportId: number | string = id) =>
      fetch(`${h.httpUrl}/api/admin/bug-reports/${reportId}/status`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          origin,
          ...(cookie ? { cookie } : {}),
        },
        body: JSON.stringify(body),
      });

    expect((await setStatus(null, { status: 'resolved' })).status).toBe(401);
    expect((await setStatus(user.cookie, { status: 'resolved' })).status).toBe(403);
    expect((await setStatus(admin.cookie, { status: 'resolved' }, 'http://evil.example')).status).toBe(403);
    expect((await setStatus(admin.cookie, { status: 'closed' })).status).toBe(400);
    expect((await setStatus(admin.cookie, { status: 'resolved' }, h.httpUrl, 99999)).status).toBe(404);

    for (const status of ['in_progress', 'planned', 'resolved', 'rejected', 'open']) {
      const res = await setStatus(admin.cookie, { status });
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ ok: true, status });
    }
    expect((await setStatus(admin.cookie, { status: 'in_progress' })).status).toBe(200);

    const ownRes = await fetch(`${h.httpUrl}/api/bug-reports`, { headers: { cookie: user.cookie } });
    const ownRaw = await ownRes.text();
    expect(ownRaw).not.toContain('player@example.com');
    const own = JSON.parse(ownRaw) as { reports: Array<{ id: number; status: string }> };
    expect(own.reports[0]).toMatchObject({ id, status: 'in_progress' });

    const del = (cookie: string | null, origin = h.httpUrl, reportId: number | string = id) =>
      fetch(`${h.httpUrl}/api/admin/bug-reports/${reportId}`, {
        method: 'DELETE',
        headers: { ...(cookie ? { cookie } : {}), origin },
      });
    expect((await del(null)).status).toBe(401);
    expect((await del(user.cookie)).status).toBe(403);
    expect((await del(admin.cookie, 'http://evil.example')).status).toBe(403);
    expect((await del(admin.cookie, h.httpUrl, 99999)).status).toBe(404);
    expect((await del(admin.cookie)).status).toBe(200);

    const adminAfter = (await (
      await fetch(`${h.httpUrl}/api/admin/bug-reports`, { headers: { cookie: admin.cookie } })
    ).json()) as { reports: unknown[] };
    expect(adminAfter.reports).toHaveLength(0);
    const ownAfter = (await (
      await fetch(`${h.httpUrl}/api/bug-reports`, { headers: { cookie: user.cookie } })
    ).json()) as { reports: unknown[] };
    expect(ownAfter.reports).toHaveLength(0);
  });
});

describe('legal config', () => {
  it('serves legal details from environment variables', async () => {
    const h = await startServer();
    const keys = ['LEGAL_ENTITY', 'LEGAL_CONTACT_EMAIL', 'LEGAL_ADDRESS', 'LEGAL_JURISDICTION', 'LEGAL_LAST_UPDATED'] as const;
    const previous = Object.fromEntries(keys.map(k => [k, process.env[k]]));
    try {
      process.env.LEGAL_ENTITY = 'Test Operator';
      process.env.LEGAL_CONTACT_EMAIL = 'legal@test.invalid';
      process.env.LEGAL_ADDRESS = '1 Test Street';
      process.env.LEGAL_JURISDICTION = 'Testland';
      process.env.LEGAL_LAST_UPDATED = '1 January 2026';
      const res = await fetch(`${h.httpUrl}/api/legal`);
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({
        entity: 'Test Operator',
        contactEmail: 'legal@test.invalid',
        address: '1 Test Street',
        jurisdiction: 'Testland',
        lastUpdated: '1 January 2026',
      });
    } finally {
      for (const key of keys) {
        if (previous[key] === undefined) delete process.env[key];
        else process.env[key] = previous[key];
      }
    }
  });
});

describe('instance meta and counts', () => {
  it('serves version/changelog and live online/registered counts', async () => {
    const h = await startServer();
    const meta = (await (await fetch(`${h.httpUrl}/api/meta`)).json()) as {
      version: string;
      changelog: Array<{ version: string; changes: string[] }>;
    };
    expect(meta.version).toBe(pkg.version);
    expect(meta.changelog.length).toBeGreaterThan(0);
    expect(meta.changelog[0]?.changes.length).toBeGreaterThan(0);

    const before = (await (await fetch(`${h.httpUrl}/api/instance-stats`)).json()) as {
      online: number;
      registered: number;
    };
    expect(before).toEqual({ online: 0, registered: 0, queue: 0, queues: { total: 0, quicks: 0, duels: 0, drafts: 0 } });

    await signUp(h, 'count@example.com', 'Count');
    const guest = await WsClient.connect(h.wsUrl);
    const after = (await (await fetch(`${h.httpUrl}/api/instance-stats`)).json()) as {
      online: number;
      registered: number;
    };
    expect(after).toEqual({ online: 1, registered: 1, queue: 0, queues: { total: 0, quicks: 0, duels: 0, drafts: 0 } });
    guest.ws.close();
  });
});

describe('bot matches', () => {
  it('greedy bot prefers lethal damage', () => {
    const s = createMatch({ seed: 1, names: ['Human', 'Bot'] });
    s.players[0].hp = 5;
    s.players[1].hand = [
      { uid: 'b1', cardId: 'defend' },
      { uid: 'b2', cardId: 'strike' },
    ];
    s.players[1].energy = 1;
    s.active = 1;
    const planned = botPlan(s, 1);
    expect(planned.state.players[1].queued.map(c => c.cardId)).toEqual(['strike']);
  });

  it('easy bot uses a deterministic random affordable order without lookahead', () => {
    const makeState = (foeHp: number) => {
      const s = createMatch({ seed: 77, names: ['Human', 'Easy Bot'] });
      s.players[0].hp = foeHp;
      s.players[1].hand = [
        { uid: 'e1', cardId: 'strike' },
        { uid: 'e2', cardId: 'defend' },
      ];
      s.players[1].energy = 1;
      s.active = 1;
      return s;
    };
    const queuedIds = (state: ReturnType<typeof makeState>, difficulty: 'easy' | 'hard') =>
      botPlan(state, 1, difficulty).state.players[1].queued.map(c => c.cardId);

    const easyLowFoe = queuedIds(makeState(1), 'easy');
    const easyHighFoe = queuedIds(makeState(80), 'easy');
    expect(easyLowFoe).toEqual(easyHighFoe);
    expect(easyLowFoe).toHaveLength(1);
    expect(queuedIds(makeState(1), 'easy')).toEqual(easyLowFoe);

    // The greedy hard bot scores the board: a fatal Strike into a 1 HP foe is
    // worth less to it than a ward, while against a healthy foe it attacks.
    expect(queuedIds(makeState(1), 'hard')).toEqual(['defend']);
    expect(queuedIds(makeState(80), 'hard')).toEqual(['strike']);
  });

  it('plays a bot match, records stats and puts the bot on the leaderboard', async () => {
    const h = await startServer(12345, 0);
    const account = await signUp(h, 'botplayer@example.com', 'Bot Player');
    const client = await WsClient.connect(h.wsUrl, account.cookie);
    client.send({ type: 'playBot' });

    const session = await client.waitFor(isSession);
    expect(session.you).toBe(0);
    const initial = await client.waitFor(isUpdate);
    expect(initial.snapshot.planning).toBe(true);
    expect(initial.snapshot.players[1].name).toBe(BOT_NAME);

    // The bot selects and locks in on its own.
    const botReady = await client.waitFor(isUpdateWhere(s => s.ready[1]));
    expect(botReady.snapshot.ready[1]).toBe(true);

    // Human locks in: first round resolves and normal turn 2 starts with seat 0.
    client.send({ type: 'endTurn' });
    const resolved = await client.waitFor(isUpdateWhere(s => !s.planning));
    expect(resolved.snapshot.turn).toBe(2);
    expect(resolved.snapshot.active).toBe(0);

    // Human ends turn 2; the bot takes its turn and ends it.
    client.send({ type: 'endTurn' });
    const botTurn = await client.waitFor(isUpdateWhere(s => s.turn === 3 && s.active === 0));
    expect(botTurn.snapshot.active).toBe(0);

    client.send({ type: 'surrender' });
    const over = await client.waitFor(isUpdateWhere(s => s.status === 'over'));
    expect(over.snapshot.winner).toBe(1);

    const lb = (await (await fetch(`${h.httpUrl}/api/leaderboard?metric=wins`)).json()) as {
      entries: Array<{ name: string; wins: number; gamesPlayed: number }>;
    };
    expect(lb.entries.find(e => e.name === BOT_NAME)).toMatchObject({ name: BOT_NAME, wins: 1, gamesPlayed: 1 });
    expect(lb.entries.find(e => e.name === 'Bot Player')).toMatchObject({ name: 'Bot Player', wins: 0, gamesPlayed: 1 });

    const stats = (await (await fetch(`${h.httpUrl}/api/instance-stats`)).json()) as { registered: number };
    expect(stats.registered).toBe(1); // the bot is not a registered player
  });

  it('routes easy bot to its own identity and excludes both bots from users and counts', async () => {
    const h = await startServer(12345, 0);
    const account = await signUp(h, 'easyplayer@example.com', 'Easy Player');
    const client = await WsClient.connect(h.wsUrl, account.cookie);
    client.send({ type: 'playBot', difficulty: 'easy' });

    await client.waitFor(isSession);
    const initial = await client.waitFor(isUpdate);
    expect(initial.snapshot.players[0].isBot).toBe(false);
    expect(initial.snapshot.players[1]).toMatchObject({ name: BOT_EASY_NAME, isBot: true });
    const botReady = await client.waitFor(isUpdateWhere(s => s.ready[1]));
    expect(botReady.snapshot.ready[1]).toBe(true);

    client.send({ type: 'surrender' });
    const over = await client.waitFor(isUpdateWhere(s => s.status === 'over'));
    expect(over.snapshot.winner).toBe(1);

    const lb = (await (await fetch(`${h.httpUrl}/api/leaderboard?metric=wins`)).json()) as {
      entries: Array<{ name: string; wins: number; gamesPlayed: number }>;
    };
    expect(lb.entries.find(e => e.name === BOT_EASY_NAME)).toMatchObject({
      name: BOT_EASY_NAME,
      wins: 1,
      gamesPlayed: 1,
    });
    expect(lb.entries.some(e => e.name === BOT_NAME)).toBe(false);

    const stats = (await (await fetch(`${h.httpUrl}/api/instance-stats`)).json()) as { registered: number };
    expect(stats.registered).toBe(1);

    const me = (await (await fetch(`${h.httpUrl}/api/me`, { headers: { cookie: account.cookie } })).json()) as {
      isAdmin: boolean;
    };
    expect(me.isAdmin).toBe(true); // neither bot steals first-account admin promotion
    const overview = (await (
      await fetch(`${h.httpUrl}/api/admin/overview`, { headers: { cookie: account.cookie } })
    ).json()) as {
      stats: { registeredUsers: number };
      users: Array<{ name: string }>;
    };
    expect(overview.stats.registeredUsers).toBe(1);
    expect(overview.users.map(u => u.name)).toEqual(['Easy Player']);

    // Both bot accounts remain protected from admin clear/delete actions.
    for (const botId of ['bot-cardlash', 'bot-cardlash-easy']) {
      const clear = await fetch(`${h.httpUrl}/api/admin/users/${botId}/clear-avatar`, {
        method: 'POST',
        headers: { cookie: account.cookie, origin: h.httpUrl },
      });
      expect(clear.status).toBe(404);
      const del = await fetch(`${h.httpUrl}/api/admin/users/${botId}`, {
        method: 'DELETE',
        headers: { cookie: account.cookie, origin: h.httpUrl },
      });
      expect(del.status).toBe(400);
    }
  });

  it('rejects an unknown bot difficulty', async () => {
    const h = await startServer();
    const client = await WsClient.connect(h.wsUrl);
    client.send({ type: 'playBot', difficulty: 'medium' });
    const err = await client.waitFor(isError);
    expect(err.code).toBe('INVALID_MESSAGE');
  });

  it('pauses a bot match: freezes timers and bot, rejects actions, resumes', async () => {
    const h = await startServer(12345, 800);
    const account = await signUp(h, 'pauser@example.com', 'Pauser');
    const client = await WsClient.connect(h.wsUrl, account.cookie);
    client.send({ type: 'playBot' });

    await client.waitFor(isSession);
    const initial = await client.waitFor(isUpdate);
    expect(initial.snapshot.players[1].isBot).toBe(true);
    expect(initial.snapshot.players[0].isBot).toBe(false);
    expect(initial.snapshot.paused).toBe(false);
    expect(initial.snapshot.pausedRemainingMs).toBeNull();
    expect(initial.snapshot.deadline).not.toBeNull();

    client.send({ type: 'pauseBot' });
    const paused = await client.waitFor(isUpdateWhere(s => s.paused));
    expect(paused.snapshot.deadline).toBeNull();
    expect(paused.snapshot.pausedRemainingMs).not.toBeNull();
    const remaining = paused.snapshot.pausedRemainingMs ?? 0;
    expect(remaining).toBeGreaterThan(0);
    expect(remaining).toBeLessThanOrEqual(5000);

    // Actions are rejected while paused.
    client.send({ type: 'endTurn' });
    const rejected = (await client.waitFor(m => m.type === 'actionRejected')) as Extract<ServerMessage, { type: 'actionRejected' }>;
    expect(rejected.message).toMatch(/paused/i);

    // The bot stays frozen well past its normal delay.
    await new Promise(resolve => setTimeout(resolve, 1100));

    client.send({ type: 'resumeBot' });
    const resumed = await client.waitFor(isUpdateWhere(s => !s.paused));
    expect(resumed.snapshot.ready[1]).toBe(false); // bot did not act while paused
    expect(resumed.snapshot.pausedRemainingMs).toBeNull();
    expect(resumed.snapshot.deadline).not.toBeNull();
    expect((resumed.snapshot.deadline ?? 0) - resumed.snapshot.serverNow).toBeGreaterThan(0);
    expect((resumed.snapshot.deadline ?? 0) - resumed.snapshot.serverNow).toBeLessThanOrEqual(remaining + 200);

    // After resuming, the bot timer is re-armed and the bot locks in.
    const botReady = await client.waitFor(isUpdateWhere(s => s.ready[1]));
    expect(botReady.snapshot.ready[1]).toBe(true);

    // Surrender is allowed while paused.
    client.send({ type: 'pauseBot' });
    await client.waitFor(isUpdateWhere(s => s.paused));
    client.send({ type: 'surrender' });
    const over = await client.waitFor(isUpdateWhere(s => s.status === 'over'));
    expect(over.snapshot.winner).toBe(1);
    expect(over.snapshot.paused).toBe(false);
  });
});

describe('admin panel', () => {
  it('makes the first registered account admin and exposes admin-only overview/actions', async () => {
    const h = await startServer();
    const first = await signUp(h, 'first@example.com', 'First User');
    const second = await signUp(h, 'second@example.com', 'Second User');

    const meFirst = (await (await fetch(`${h.httpUrl}/api/me`, { headers: { cookie: first.cookie } })).json()) as {
      isAdmin: boolean;
    };
    const meSecond = (await (await fetch(`${h.httpUrl}/api/me`, { headers: { cookie: second.cookie } })).json()) as {
      isAdmin: boolean;
    };
    expect(meFirst.isAdmin).toBe(true);
    expect(meSecond.isAdmin).toBe(false);

    const anon = await fetch(`${h.httpUrl}/api/admin/overview`);
    expect(anon.status).toBe(401);
    const forbidden = await fetch(`${h.httpUrl}/api/admin/overview`, { headers: { cookie: second.cookie } });
    expect(forbidden.status).toBe(403);

    // Give both users stats and survey answers.
    recordMatch(h.app.db, [{ userId: first.user.id, mode: 'duels', ruleset: 'classic', classId: null, won: true, damageDealt: 10, damageBlocked: 2 }]);
    recordMatch(h.app.db, [{ userId: first.user.id, mode: 'duels', ruleset: 'classic', classId: null, won: false, damageDealt: 4, damageBlocked: 1 }]);
    recordMatch(h.app.db, [{ userId: second.user.id, mode: 'duels', ruleset: 'classic', classId: null, won: false, damageDealt: 3, damageBlocked: 0 }]);
    recordMatch(h.app.db, [{ userId: second.user.id, mode: 'duels', ruleset: 'classic', classId: null, won: true, damageDealt: 8, damageBlocked: 2 }]);
    await fetch(`${h.httpUrl}/api/survey/response`, {
      method: 'POST',
      headers: { cookie: first.cookie, 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ q1: 9, q2: 8, q3: 'Great idea', q7: 10, q8: 'More cards' }),
    });
    await fetch(`${h.httpUrl}/api/survey/response`, {
      method: 'POST',
      headers: { cookie: second.cookie, 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ q1: 7, q2: 6, q3: 'Needs polish', q7: 8 }),
    });

    const overviewRes = await fetch(`${h.httpUrl}/api/admin/overview`, { headers: { cookie: first.cookie } });
    expect(overviewRes.status).toBe(200);
    const overview = (await overviewRes.json()) as {
      stats: {
        registeredUsers: number;
        completedSurveys: number;
        skippedSurveys: number;
        averageRatings: Record<'q1' | 'q2' | 'q7', number | null>;
        ratingDistributions: Record<'q1' | 'q2' | 'q7', number[]>;
      };
      questions: Array<{ id: string; answers: Array<{ value: number | string }> }>;
      users: Array<{ id: string; name: string; email: string; isAdmin: boolean; hasAvatar: boolean; avatarUrl: string | null }>;
    };
    expect(overview.stats.registeredUsers).toBe(2);
    expect(overview.stats.completedSurveys).toBe(2);
    expect(overview.stats.averageRatings.q1).toBe(8);
    expect(overview.stats.averageRatings.q2).toBe(7);
    expect(overview.stats.averageRatings.q7).toBe(9);
    expect(overview.stats.ratingDistributions.q1[9]).toBe(1);
    expect(overview.stats.ratingDistributions.q1[7]).toBe(1);
    expect(overview.questions.find(q => q.id === 'q1')?.answers).toHaveLength(2);
    expect(overview.questions.find(q => q.id === 'q3')?.answers.map(a => a.value).sort()).toEqual([
      'Great idea',
      'Needs polish',
    ]);
    expect(overview.users).toHaveLength(2);
    expect(overview.users.some(u => u.name === BOT_NAME || u.name === BOT_EASY_NAME)).toBe(false);
    expect(overview.users.find(u => u.id === first.user.id)?.isAdmin).toBe(true);
    expect(overview.users.find(u => u.id === second.user.id)?.isAdmin).toBe(false);
    expect(overview.users.find(u => u.id === first.user.id)?.email).toBe('first@example.com');
    expect(overview.users.find(u => u.id === second.user.id)?.email).toBe('second@example.com');

    // Clear the second user's avatar.
    const png = await sharp({ create: { width: 64, height: 64, channels: 3, background: '#16a085' } })
      .png()
      .toBuffer();
    const upload = await fetch(`${h.httpUrl}/api/profile/avatar`, {
      method: 'POST',
      headers: { cookie: second.cookie, 'content-type': 'image/png', origin: h.httpUrl },
      body: png,
    });
    const uploaded = (await upload.json()) as { avatarUrl: string };
    const clear = await fetch(`${h.httpUrl}/api/admin/users/${encodeURIComponent(second.user.id)}/clear-avatar`, {
      method: 'POST',
      headers: { cookie: first.cookie, origin: h.httpUrl },
    });
    expect(clear.status).toBe(200);
    expect(await clear.json()).toMatchObject({ ok: true, cleared: true });
    expect((await fetch(`${h.httpUrl}${uploaded.avatarUrl}`)).status).toBe(404);

    // Non-admin cannot delete; admin cannot delete self; admin can delete another user.
    const nonAdminDelete = await fetch(`${h.httpUrl}/api/admin/users/${encodeURIComponent(first.user.id)}`, {
      method: 'DELETE',
      headers: { cookie: second.cookie, origin: h.httpUrl },
    });
    expect(nonAdminDelete.status).toBe(403);
    const selfDelete = await fetch(`${h.httpUrl}/api/admin/users/${encodeURIComponent(first.user.id)}`, {
      method: 'DELETE',
      headers: { cookie: first.cookie, origin: h.httpUrl },
    });
    expect(selfDelete.status).toBe(400);
    const deleted = await fetch(`${h.httpUrl}/api/admin/users/${encodeURIComponent(second.user.id)}`, {
      method: 'DELETE',
      headers: { cookie: first.cookie, origin: h.httpUrl },
    });
    expect(deleted.status).toBe(200);
    expect((await fetch(`${h.httpUrl}/api/me`, { headers: { cookie: second.cookie } })).status).toBe(401);

    const after = (await (await fetch(`${h.httpUrl}/api/admin/overview`, { headers: { cookie: first.cookie } })).json()) as {
      users: Array<{ id: string }>;
      stats: { registeredUsers: number };
    };
    expect(after.users).toHaveLength(1);
    expect(after.stats.registeredUsers).toBe(1);
  });

  it('toggles the ruleset live and pins it to games already in progress', async () => {
    const h = await startServer(12345, 0);
    const admin = await signUp(h, 'admin@example.com', 'Admin');
    const player = await signUp(h, 'player@example.com', 'Player');

    expect((await fetch(`${h.httpUrl}/api/admin/ruleset`)).status).toBe(401);
    expect((await fetch(`${h.httpUrl}/api/admin/ruleset`, { headers: { cookie: player.cookie } })).status).toBe(403);
    const read = async () =>
      (await (await fetch(`${h.httpUrl}/api/admin/ruleset`, { headers: { cookie: admin.cookie } })).json()) as { ruleset: string };
    expect((await read()).ruleset).toBe('classic');

    const post = (ruleset: unknown) =>
      fetch(`${h.httpUrl}/api/admin/ruleset`, {
        method: 'POST',
        headers: { cookie: admin.cookie, 'content-type': 'application/json', origin: h.httpUrl },
        body: JSON.stringify({ ruleset }),
      });
    expect((await post('nope')).status).toBe(400);
    expect((await post('experimental')).status).toBe(200);
    expect((await read()).ruleset).toBe('experimental');

    // A game started now pins experimental...
    const client = await WsClient.connect(h.wsUrl, player.cookie);
    client.send({ type: 'playBot', classId: 'warden' });
    await client.waitFor(isSession);
    const initial = await client.waitFor(isUpdate);
    expect(initial.snapshot.ruleset).toBe('experimental');

    // ...and flipping back does not touch it.
    expect((await post('classic')).status).toBe(200);
    const card = initial.snapshot.players[initial.snapshot.you].hand[0]!;
    client.send({ type: 'mulliganHand', cardUids: [card.uid] });
    const afterFlip = await client.waitFor(
      m => m.type === 'matchUpdate' && m.events.some(e => e.type === 'handMulliganed'),
    );
    expect(afterFlip.type === 'matchUpdate' && afterFlip.snapshot.ruleset).toBe('experimental');
    client.send({ type: 'surrender' });
    await client.waitFor(isUpdateWhere(s => s.status === 'over'));
  });
});

describe('security headers', () => {
  it('sets hardening headers on responses', async () => {
    const h = await startServer();
    const res = await fetch(`${h.httpUrl}/healthz`);
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('x-frame-options')).toBe('DENY');
    expect(res.headers.get('content-security-policy')).toContain("default-src 'self'");
  });
});

describe('game modes: queues and timers', () => {
  it('matches players only within the same mode queue and reports per-mode counts', async () => {
    const h = await startServer();
    const alice = await signUp(h, 'alice@example.com', 'Alice');
    const bob = await signUp(h, 'bob@example.com', 'Bob');
    const a = await WsClient.connect(h.wsUrl, alice.cookie);
    const b = await WsClient.connect(h.wsUrl, bob.cookie);

    a.send({ type: 'queueJoin', mode: 'quicks' });
    const aWaiting = await a.waitFor(isQueue);
    expect(aWaiting).toMatchObject({ inQueue: true, mode: 'quicks', waiting: 1 });
    expect(aWaiting.queues).toEqual({ total: 1, quicks: 1, duels: 0, drafts: 0 });

    // Bob joins Duels: the two must NOT be paired together.
    b.send({ type: 'queueJoin', mode: 'duels' });
    const bWaiting = await b.waitFor(isQueue);
    expect(bWaiting).toMatchObject({ inQueue: true, mode: 'duels', waiting: 1 });
    expect(bWaiting.queues).toEqual({ total: 2, quicks: 1, duels: 1, drafts: 0 });
    // Alice sees the updated per-mode counts too (broadcast to everyone in a queue).
    const aCounts = await a.waitFor(m => m.type === 'queueState' && m.queues.total === 2);
    expect(aCounts.type === 'queueState' && aCounts.queues).toEqual({ total: 2, quicks: 1, duels: 1, drafts: 0 });

    const stats = (await (await fetch(`${h.httpUrl}/api/instance-stats`)).json()) as {
      queue: number;
      queues: { total: number; quicks: number; duels: number; drafts: number };
    };
    expect(stats.queue).toBe(2);
    expect(stats.queues).toEqual({ total: 2, quicks: 1, duels: 1, drafts: 0 });

    // A third player joins Quicks -> only Alice and Carol are paired, in a Quicks match.
    const carol = await signUp(h, 'carol@example.com', 'Carol');
    const c = await WsClient.connect(h.wsUrl, carol.cookie);
    c.send({ type: 'queueJoin', mode: 'quicks' });
    const session = await a.waitFor(isSession);
    await c.waitFor(isSession);
    const update = await a.waitFor(isUpdate);
    expect(update.initial).toBe(true);
    expect(update.snapshot.mode).toBe('quicks');
    expect(session.you).toBe(0);

    // Bob is still waiting alone in Duels.
    const stats2 = (await (await fetch(`${h.httpUrl}/api/instance-stats`)).json()) as {
      queue: number;
      queues: { total: number; quicks: number; duels: number; drafts: number };
    };
    expect(stats2.queues).toEqual({ total: 1, quicks: 0, duels: 1, drafts: 0 });
  });

  it('runs Quick play with a 32-card deck and a 90-second turn timer', async () => {
    // realTimers: the server uses each mode's own timer (Quick play 90s, Duels 120s).
    const h = await startServer({ seed: 12345, realTimers: true });
    const alice = await signUp(h, 'alice@example.com', 'Alice');
    const bob = await signUp(h, 'bob@example.com', 'Bob');
    const a = await WsClient.connect(h.wsUrl, alice.cookie);
    const b = await WsClient.connect(h.wsUrl, bob.cookie);

    a.send({ type: 'queueJoin', mode: 'quicks' });
    await a.waitFor(isQueue);
    b.send({ type: 'queueJoin', mode: 'quicks' });
    await a.waitFor(isSession);
    await b.waitFor(isSession);
    const aUpdate = await a.waitFor(isUpdate);
    await b.waitFor(isUpdate);

    expect(aUpdate.snapshot.mode).toBe('quicks');
    expect(aUpdate.snapshot.turnTimeMs).toBe(90_000);
    const me = aUpdate.snapshot.players[aUpdate.snapshot.you];
    const totalCards = me.hand.length + me.drawCount + me.discardCount;
    expect(totalCards).toBe(32);
    // Deadline is ~90s away.
    const remaining = (aUpdate.snapshot.deadline ?? 0) - aUpdate.snapshot.serverNow;
    expect(remaining).toBeGreaterThan(85_000);
    expect(remaining).toBeLessThanOrEqual(90_000);

    // Bot in Quick play also gets the 90s timer.
    a.send({ type: 'surrender' });
    await a.waitFor(isUpdateWhere(s => s.status === 'over'));
  });

  it('runs a Drafts bot match: 8 rounds of 4-of-9 picks, then a 32-card match', async () => {
    const h = await startServer({ seed: 12345, botDelayMs: 5, realTimers: true });
    const account = await signUp(h, 'drafter@example.com', 'Drafter');
    const client = await WsClient.connect(h.wsUrl, account.cookie);
    client.send({ type: 'playBot', mode: 'drafts' });
    await client.waitFor(isSession);

    const isDraft = (m: ServerMessage): m is Extract<ServerMessage, { type: 'draftState' }> => m.type === 'draftState';
    const isDraftAt = (round: number) => (m: ServerMessage): m is Extract<ServerMessage, { type: 'draftState' }> =>
      m.type === 'draftState' && m.draft.round === round;
    let draft = (await client.waitFor(isDraft)).draft;
    expect(draft.round).toBe(1);
    expect(draft.totalRounds).toBe(8);
    expect(draft.offer).toHaveLength(9);
    expect(draft.picksPerRound).toBe(4);
    expect(draft.deck).toEqual([]);
    expect(draft.deckSize).toBe(32);

    // Reject an invalid pick (wrong count).
    client.send({ type: 'draftPick', cardIds: draft.offer.slice(0, 3) });
    const rejected = await client.waitFor(m => m.type === 'actionRejected');
    expect(rejected.type).toBe('actionRejected');

    for (let round = 1; round <= 8; round++) {
      expect(draft.round).toBe(round);
      expect(draft.offer).toHaveLength(9);
      expect(draft.waiting).toBe(false);
      client.send({ type: 'draftPick', cardIds: draft.offer.slice(0, 4) });
      if (round < 8) {
        // Each seat advances independently: our next offer arrives without waiting for the bot.
        draft = (await client.waitFor(isDraftAt(round + 1))).draft;
        expect(draft.deck).toHaveLength(round * 4);
        expect(draft.offer).toHaveLength(9);
      }
    }

    // After the 8th round, the match starts with a 32-card deck.
    const initial = await client.waitFor(isUpdate);
    expect(initial.snapshot.mode).toBe('drafts');
    expect(initial.snapshot.planning).toBe(true);
    const me = initial.snapshot.players[0];
    expect(me.hand.length + me.drawCount + me.discardCount).toBe(32);
    expect(initial.snapshot.turnTimeMs).toBe(120_000);

    // Round 1 is simultaneous: wait for the bot to lock in, then lock in ourselves.
    let latest = initial.snapshot;
    if (!latest.ready[1]) latest = (await client.waitFor(isUpdateWhere(s => s.ready[1]))).snapshot;
    expect(latest.ready[1]).toBe(true);
    client.send({ type: 'endTurn' });
    await client.waitFor(isUpdateWhere(s => !s.planning && s.turn === 2));

    // Surrendering ends the match and records it for the winner (the bot).
    client.send({ type: 'surrender' });
    const over = await client.waitFor(isUpdateWhere(s => s.status === 'over'));
    expect(over.snapshot.winner).toBe(1);

    // The match counts on the Drafts leaderboard only.
    const draftsLb = (await (await fetch(`${h.httpUrl}/api/leaderboard?metric=wins&mode=drafts`)).json()) as {
      entries: Array<{ name: string; wins: number; gamesPlayed: number }>;
    };
    expect(draftsLb.entries.find(e => e.name === BOT_NAME)).toMatchObject({ name: BOT_NAME, wins: 1, gamesPlayed: 1 });
    expect(draftsLb.entries.find(e => e.name === 'Drafter')).toMatchObject({ name: 'Drafter', wins: 0, gamesPlayed: 1 });
    const duelsLb = (await (await fetch(`${h.httpUrl}/api/leaderboard?metric=wins&mode=duels`)).json()) as { entries: unknown[] };
    expect(duelsLb.entries).toEqual([]);
  });

  it('runs the experimental draft: 10 rounds of 3-of-15, then the class round', async () => {
    const h = await startServer({ seed: 12345, botDelayMs: 5, realTimers: true });
    const account = await signUp(h, 'expdrafter@example.com', 'Experimental Drafter');
    const flip = await fetch(`${h.httpUrl}/api/admin/ruleset`, {
      method: 'POST',
      headers: { cookie: account.cookie, 'content-type': 'application/json', origin: h.httpUrl },
      body: JSON.stringify({ ruleset: 'experimental' }),
    });
    expect(flip.status).toBe(200);
    const client = await WsClient.connect(h.wsUrl, account.cookie);
    client.send({ type: 'playBot', mode: 'drafts', classId: 'warden' });
    await client.waitFor(isSession);

    const isDraft = (m: ServerMessage): m is Extract<ServerMessage, { type: 'draftState' }> => m.type === 'draftState';
    const isDraftAt = (round: number) => (m: ServerMessage): m is Extract<ServerMessage, { type: 'draftState' }> =>
      m.type === 'draftState' && m.draft.round === round;
    let draft = (await client.waitFor(isDraft)).draft;
    expect(draft.totalRounds).toBe(11);
    expect(draft.offer).toHaveLength(15);
    expect(draft.picksPerRound).toBe(3);
    expect(draft.deckSize).toBe(34);
    expect(draft.classRound).toBe(false);

    for (let round = 1; round <= 10; round++) {
      expect(draft.round).toBe(round);
      expect(draft.offer).toHaveLength(15);
      client.send({ type: 'draftPick', cardIds: draft.offer.slice(0, 3) });
      draft = (await client.waitFor(isDraftAt(round + 1))).draft;
    }

    // Round 11 is the class round: all eight Warden cards, pick four.
    expect(draft.classRound).toBe(true);
    expect(draft.offer).toHaveLength(8);
    expect(draft.picksPerRound).toBe(4);
    expect(draft.deck).toHaveLength(30);
    expect([...draft.offer].sort()).toEqual([...CLASS_CARDS.warden].sort());
    client.send({ type: 'draftPick', cardIds: draft.offer.slice(0, 4) });

    const initial = await client.waitFor(isUpdate);
    expect(initial.snapshot.ruleset).toBe('experimental');
    const me = initial.snapshot.players[0];
    expect(me.classId).toBe('warden');
    expect(me.hand.length + me.drawCount + me.discardCount).toBe(34);
    client.send({ type: 'surrender' });
    await client.waitFor(isUpdateWhere(s => s.status === 'over'));
  });

  it('rejects draft picks during a live match and game actions during a draft', async () => {
    const h = await startServer({ seed: 12345, botDelayMs: 5, realTimers: true });
    const account = await signUp(h, 'wrongphase@example.com', 'Wrong Phase');
    const client = await WsClient.connect(h.wsUrl, account.cookie);
    client.send({ type: 'playBot', mode: 'drafts' });
    await client.waitFor(isSession);
    const isDraft = (m: ServerMessage): m is Extract<ServerMessage, { type: 'draftState' }> => m.type === 'draftState';
    const isDraftAt = (round: number) => (m: ServerMessage): m is Extract<ServerMessage, { type: 'draftState' }> =>
      m.type === 'draftState' && m.draft.round === round;
    const draft = (await client.waitFor(isDraft)).draft;

    // Game actions are rejected while drafting.
    client.send({ type: 'endTurn' });
    const rejected = await client.waitFor(m => m.type === 'actionRejected');
    expect(rejected.type).toBe('actionRejected');

    // Draft picks outside the 9 offered cards are rejected.
    const offer = new Set(draft.offer);
    const outside = (['strike', 'defend', 'sunder', 'cleave', 'flurry', 'ruin'] as const)
      .filter(id => !offer.has(id))
      .slice(0, 4);
    expect(outside).toHaveLength(4);
    client.send({ type: 'draftPick', cardIds: outside });
    const bad = await client.waitFor(m => m.type === 'actionRejected');
    expect(bad.type).toBe('actionRejected');

    // Complete the draft, then a draft pick is rejected because the match is live.
    let latest = draft;
    for (let round = 1; round <= 8; round++) {
      client.send({ type: 'draftPick', cardIds: latest.offer.slice(0, 4) });
      if (round < 8) {
        latest = (await client.waitFor(isDraftAt(round + 1))).draft;
      }
    }
    await client.waitFor(isUpdate);
    client.send({ type: 'draftPick', cardIds: ['strike', 'strike', 'strike', 'strike'] });
    const late = await client.waitFor(m => m.type === 'actionRejected');
    expect(late.type).toBe('actionRejected');
  });

  it('keeps separate wins leaderboards per mode across real matches', async () => {
    const h = await startServer();
    const alice = await signUp(h, 'alice@example.com', 'Alice');
    const bob = await signUp(h, 'bob@example.com', 'Bob');

    // Quick play match: the seat-0 player (Alice) surrenders; seat 1 (Bob) wins.
    const a1 = await WsClient.connect(h.wsUrl, alice.cookie);
    const b1 = await WsClient.connect(h.wsUrl, bob.cookie);
    a1.send({ type: 'queueJoin', mode: 'quicks' });
    await a1.waitFor(isQueue);
    b1.send({ type: 'queueJoin', mode: 'quicks' });
    const aSession = await a1.waitFor(isSession);
    await b1.waitFor(isSession);
    await a1.waitFor(isUpdate);
    await b1.waitFor(isUpdate);
    expect(aSession.name).toBe('Alice');
    expect(aSession.you).toBe(0);
    a1.send({ type: 'surrender' });
    await b1.waitFor(isUpdateWhere(s => s.status === 'over'));

    // Duels bot match: Bob surrenders to the hard bot.
    const bobDuel = await WsClient.connect(h.wsUrl, bob.cookie);
    bobDuel.send({ type: 'playBot', mode: 'duels', difficulty: 'hard' });
    await bobDuel.waitFor(isSession);
    await bobDuel.waitFor(isUpdate);
    bobDuel.send({ type: 'surrender' });
    await bobDuel.waitFor(isUpdateWhere(s => s.status === 'over'));

    const quickBoard = (await (await fetch(`${h.httpUrl}/api/leaderboard?metric=wins&mode=quicks`)).json()) as {
      mode: string;
      entries: Array<{ name: string; wins: number; gamesPlayed: number }>;
    };
    expect(quickBoard.mode).toBe('quicks');
    expect(quickBoard.entries.map(e => [e.name, e.wins, e.gamesPlayed])).toEqual([
      ['Bob', 1, 1],
      ['Alice', 0, 1],
    ]);

    const duelBoard = (await (await fetch(`${h.httpUrl}/api/leaderboard?metric=wins&mode=duels`)).json()) as {
      entries: Array<{ name: string; wins: number }>;
    };
    expect(duelBoard.entries.some(e => e.name === 'Alice')).toBe(false);
    expect(duelBoard.entries.find(e => e.name === BOT_NAME)?.wins).toBe(1);
    expect(duelBoard.entries.find(e => e.name === 'Bob')?.wins).toBe(0);

    const draftBoard = (await (await fetch(`${h.httpUrl}/api/leaderboard?metric=wins&mode=drafts`)).json()) as {
      entries: unknown[];
    };
    expect(draftBoard.entries).toEqual([]);

    // /api/me exposes the per-mode breakdown.
    const me = (await (await fetch(`${h.httpUrl}/api/me`, { headers: { cookie: alice.cookie } })).json()) as {
      stats: { gamesPlayed: number; wins: number };
      modeStats: Record<string, { gamesPlayed: number; wins: number }>;
    };
    expect(me.modeStats.quicks).toEqual({ gamesPlayed: 1, wins: 0, damageDealt: 0, damageBlocked: 0 });
    expect(me.modeStats.duels).toEqual({ gamesPlayed: 0, wins: 0, damageDealt: 0, damageBlocked: 0 });
    expect(me.modeStats.drafts).toEqual({ gamesPlayed: 0, wins: 0, damageDealt: 0, damageBlocked: 0 });
  });

  it('forfeits a draft when a player leaves so the opponent gets the win', async () => {
    const h = await startServer();
    const alice = await signUp(h, 'draftleaver@example.com', 'Leaver');
    const bob = await signUp(h, 'draftstayer@example.com', 'Stayer');
    const a = await WsClient.connect(h.wsUrl, alice.cookie);
    const b = await WsClient.connect(h.wsUrl, bob.cookie);
    const isDraft = (m: ServerMessage): m is Extract<ServerMessage, { type: 'draftState' }> => m.type === 'draftState';
    a.send({ type: 'queueJoin', mode: 'drafts' });
    await a.waitFor(isQueue);
    b.send({ type: 'queueJoin', mode: 'drafts' });
    await a.waitFor(isSession);
    await b.waitFor(isSession);
    await a.waitFor(isDraft);
    await b.waitFor(isDraft);
    a.send({ type: 'leaveRoom' });
    const over = await b.waitFor(isUpdateWhere(s => s.status === 'over'));
    expect(over.snapshot.winner).toBe(1);
    expect(over.snapshot.reason).toBe('forfeit');

    // The forfeit goes through the normal match path: stats and analytics are recorded.
    const stats = h.app.db.prepare("SELECT COUNT(*) AS n FROM user_mode_stats WHERE mode = 'drafts' AND games_played = 1").get() as { n: number };
    expect(stats.n).toBe(2);
    const analytics = h.app.db.prepare('SELECT end_reason, draft, first_round, winner_seat FROM analytics_matches').all() as Array<{
      end_reason: string;
      draft: number;
      first_round: number;
      winner_seat: number;
    }>;
    expect(analytics).toHaveLength(1);
    expect(analytics[0]).toMatchObject({ end_reason: 'forfeit', draft: 1, first_round: 1, winner_seat: 1 });
  });

  it('starts a draft match only after both players have picked all 32 cards', async () => {
    const h = await startServer();
    const alice = await signUp(h, 'draftwait-a@example.com', 'Alice');
    const bob = await signUp(h, 'draftwait-b@example.com', 'Bob');
    const a = await WsClient.connect(h.wsUrl, alice.cookie);
    const b = await WsClient.connect(h.wsUrl, bob.cookie);
    const isDraft = (m: ServerMessage): m is Extract<ServerMessage, { type: 'draftState' }> => m.type === 'draftState';
    const isDraftAt = (round: number) => (m: ServerMessage): m is Extract<ServerMessage, { type: 'draftState' }> =>
      m.type === 'draftState' && m.draft.round === round;
    a.send({ type: 'queueJoin', mode: 'drafts' });
    await a.waitFor(isQueue);
    b.send({ type: 'queueJoin', mode: 'drafts' });
    await a.waitFor(isSession);
    await b.waitFor(isSession);
    let draftA = (await a.waitFor(isDraft)).draft;
    await b.waitFor(isDraft);

    // Alice drafts all 8 rounds immediately; Bob has picked nothing yet.
    for (let round = 1; round <= 8; round++) {
      a.send({ type: 'draftPick', cardIds: draftA.offer.slice(0, 4) });
      if (round < 8) {
        draftA = (await a.waitFor(isDraftAt(round + 1))).draft;
      }
    }
    const waiting = (await a.waitFor(isDraft)).draft;
    expect(waiting.waiting).toBe(true);
    expect(waiting.deck).toHaveLength(32);

    // Bob is still on round 1 with his full offer; the match has not started.
    const draftB0 = (await b.waitFor(isDraft)).draft;
    expect(draftB0.round).toBe(1);
    expect(draftB0.offer).toHaveLength(9);
    expect(draftB0.waiting).toBe(false);

    let draftB = draftB0;
    for (let round = 1; round <= 8; round++) {
      b.send({ type: 'draftPick', cardIds: draftB.offer.slice(0, 4) });
      if (round < 8) {
        draftB = (await b.waitFor(isDraftAt(round + 1))).draft;
      }
    }
    const initialA = await a.waitFor(isUpdate);
    const initialB = await b.waitFor(isUpdate);
    expect(initialA.snapshot.mode).toBe('drafts');
    expect(initialB.snapshot.mode).toBe('drafts');
    const aliceMe = initialA.snapshot.players[0];
    expect(aliceMe.hand.length + aliceMe.drawCount + aliceMe.discardCount).toBe(32);
    const bobMe = initialB.snapshot.players[1];
    expect(bobMe.hand.length + bobMe.drawCount + bobMe.discardCount).toBe(32);
  });

  it('resumes an in-progress draft with the saved seat token', async () => {
    const h = await startServer();
    const alice = await signUp(h, 'draftresume-a@example.com', 'Alice');
    const bob = await signUp(h, 'draftresume-b@example.com', 'Bob');
    const a = await WsClient.connect(h.wsUrl, alice.cookie);
    const b = await WsClient.connect(h.wsUrl, bob.cookie);
    const isDraft = (m: ServerMessage): m is Extract<ServerMessage, { type: 'draftState' }> => m.type === 'draftState';
    a.send({ type: 'queueJoin', mode: 'drafts' });
    await a.waitFor(isQueue);
    b.send({ type: 'queueJoin', mode: 'drafts' });
    const aSession = await a.waitFor(isSession);
    await b.waitFor(isSession);
    const before = (await a.waitFor(isDraft)).draft;

    a.ws.close();
    // Give the server a moment to notice the close before resuming.
    await new Promise(resolve => setTimeout(resolve, 50));

    const a2 = await WsClient.connect(h.wsUrl, alice.cookie);
    a2.send({ type: 'joinRoom', code: aSession.code, name: 'ignored-on-resume', token: aSession.token });
    expect((await a2.waitFor(isSession)).you).toBe(0);
    const resumed = (await a2.waitFor(isDraft)).draft;
    expect(resumed.round).toBe(before.round);
    expect(resumed.offer).toEqual(before.offer);
    expect(resumed.deck).toEqual(before.deck);
  });
});

describe('anonymous gameplay analytics', () => {
  it('records a bot match (human side only) and serves it to admins', async () => {
    const h = await startServer(12345, 0);
    const admin = await signUp(h, 'analytics-admin@example.com', 'Analytics Admin');
    const client = await WsClient.connect(h.wsUrl, admin.cookie);
    client.send({ type: 'playBot', mode: 'duels' });
    await client.waitFor(isSession);
    const initial = await client.waitFor(isUpdate);
    await client.waitFor(isUpdateWhere(s => s.ready[1]));
    client.send({ type: 'placeCard', cardUid: initial.snapshot.players[0].hand[0]!.uid });
    await client.waitFor(isUpdateWhere(s => s.players[0].queuedCount > 0));
    client.send({ type: 'endTurn' });
    const round2 = await client.waitFor(isUpdateWhere(s => !s.planning));
    client.send({ type: 'placeCard', cardUid: round2.snapshot.players[0].hand[0]!.uid });
    await client.waitFor(isUpdateWhere(s => s.players[0].queuedCount > 0));
    client.send({ type: 'endTurn' });
    await client.waitFor(isUpdateWhere(s => s.turn === 3 && s.active === 0));
    client.send({ type: 'surrender' });
    await client.waitFor(isUpdateWhere(s => s.status === 'over'));

    const sum = (await (await fetch(`${h.httpUrl}/api/admin/analytics`, { headers: { cookie: admin.cookie } })).json()) as AnalyticsSummaryPayload;
    expect(sum.totals.matches).toBe(1);
    expect(sum.totals.botMatches).toBe(1);
    expect(sum.totals.endReasons.surrender).toBe(1);
    expect(sum.cards.reduce((n, c) => n + c.plays, 0)).toBeGreaterThan(0);
    // Bot-seat plays are excluded from the aggregate tables.
    const seats = h.app.db.prepare('SELECT DISTINCT seat FROM analytics_plays').all() as Array<{ seat: number }>;
    expect(seats.map(row => row.seat)).toEqual([0]);

    const list = (await (await fetch(`${h.httpUrl}/api/admin/analytics/matches`, { headers: { cookie: admin.cookie } })).json()) as AnalyticsMatchesPayload;
    expect(list.total).toBe(1);
    expect(list.matches[0]!.seatTypes).toEqual(['human', 'bot']);
    const detailRes = await fetch(`${h.httpUrl}/api/admin/analytics/matches/${list.matches[0]!.id}`, { headers: { cookie: admin.cookie } });
    expect(detailRes.status).toBe(200);
    const detail = (await detailRes.json()) as AnalyticsMatchDetail;
    expect(detail.timeline.length).toBeGreaterThan(0);
    expect(detail.match.seats[1].recorded).toBe(false);

    const quick = (await (await fetch(`${h.httpUrl}/api/admin/analytics?mode=quicks`, { headers: { cookie: admin.cookie } })).json()) as AnalyticsSummaryPayload;
    expect(quick.totals.matches).toBe(0);

    const exportRes = await fetch(`${h.httpUrl}/api/admin/analytics/export?timeline=1`, { headers: { cookie: admin.cookie } });
    expect(exportRes.status).toBe(200);
    const exported = (await exportRes.json()) as { counts: { matches: number; plays: number; timeline: number }; matches: unknown[]; timeline: unknown[]; filters: { timeline: boolean } };
    expect(exported.filters.timeline).toBe(true);
    expect(exported.counts.matches).toBe(1);
    expect(exported.matches).toHaveLength(1);
    expect(exported.counts.plays).toBeGreaterThan(0);
    expect(exported.timeline.length).toBeGreaterThan(0);
    const quickExport = (await (await fetch(`${h.httpUrl}/api/admin/analytics/export?mode=quicks`, { headers: { cookie: admin.cookie } })).json()) as { counts: { matches: number }; timeline?: unknown[] };
    expect(quickExport.counts.matches).toBe(0);
    expect(quickExport.timeline).toBeUndefined();
    expect((await fetch(`${h.httpUrl}/api/admin/analytics/export`)).status).toBe(401);

    expect((await fetch(`${h.httpUrl}/api/admin/analytics`)).status).toBe(401);
    const other = await signUp(h, 'other-analytics@example.com', 'Other');
    expect((await fetch(`${h.httpUrl}/api/admin/analytics`, { headers: { cookie: other.cookie } })).status).toBe(403);
  });

  it('records human draft picks and excludes bot picks', async () => {
    const h = await startServer({ seed: 12345, botDelayMs: 5, realTimers: true });
    const admin = await signUp(h, 'draft-analytics@example.com', 'Draft Analytics');
    const client = await WsClient.connect(h.wsUrl, admin.cookie);
    client.send({ type: 'playBot', mode: 'drafts' });
    await client.waitFor(isSession);
    const isDraft = (m: ServerMessage): m is Extract<ServerMessage, { type: 'draftState' }> => m.type === 'draftState';
    const isDraftAt = (round: number) => (m: ServerMessage): m is Extract<ServerMessage, { type: 'draftState' }> =>
      m.type === 'draftState' && m.draft.round === round;
    let draft = (await client.waitFor(isDraft)).draft;
    for (let round = 1; round <= 8; round++) {
      client.send({ type: 'draftPick', cardIds: draft.offer.slice(0, 4) });
      if (round < 8) draft = (await client.waitFor(isDraftAt(round + 1))).draft;
    }
    await client.waitFor(isUpdate);
    const rows = h.app.db.prepare('SELECT seat, round, offer, picks FROM analytics_draft_picks').all() as Array<{ seat: number; round: number; offer: string; picks: string }>;
    expect(rows).toHaveLength(8);
    expect(new Set(rows.map(r => r.seat))).toEqual(new Set([0]));
    expect(JSON.parse(rows[0]!.offer)).toHaveLength(9);
    expect(JSON.parse(rows[0]!.picks)).toHaveLength(4);
  });
});
