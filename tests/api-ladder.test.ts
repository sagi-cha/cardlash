import { mkdtempSync, rmSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { CARDS } from '../shared/cards';
import { CLASS_CARDS } from '../shared/classes';
import type { ClassId } from '../shared/types';
import type {
  DailyPayload,
  DeckCard,
  DecksPayload,
  DeckSummary,
  LeaderboardPayload,
  MatchHistoryPayload,
  PlayerProfilePayload,
  PlayerSearchPayload,
  RatingPayload,
  ReplayPayload,
  SeasonPayload,
} from '../shared/competitive';
import { STANDARD_POOL } from '../shared/pools';
import { createAppServer, type CardlashServer } from '../server/app';
import { BOT_USER_ID } from '../server/bot';
import { recordDailyAttempt } from '../server/daily';
import { QUEUE_LOCK_MESSAGE } from '../server/queue';
import { currentSeason, recordRankedMatch } from '../server/rating';
import { recordReplay } from '../server/replays';
import { getWinsRank, recordMatch } from '../server/stats';

/* ================= harness ================= */

interface Harness {
  app: CardlashServer;
  httpUrl: string;
  dir: string;
}

interface Account {
  cookie: string;
  user: { id: string; name: string; email: string };
}

const servers: Harness[] = [];

afterEach(async () => {
  for (const harness of servers.splice(0)) {
    await harness.app.close();
    rmSync(harness.dir, { recursive: true, force: true });
  }
});

async function startServer(): Promise<Harness> {
  const dir = mkdtempSync(join(tmpdir(), 'cardlash-ladder-'));
  const app = createAppServer({ dataDir: dir, seed: () => 1, turnTimeMs: 5000 });
  await app.ready;
  await new Promise<void>(resolve => app.server.listen(0, '127.0.0.1', () => resolve()));
  const { port } = app.server.address() as AddressInfo;
  const harness = { app, httpUrl: `http://127.0.0.1:${port}`, dir };
  servers.push(harness);
  return harness;
}

async function signUp(harness: Harness, name: string): Promise<Account> {
  const email = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}@example.com`;
  const res = await fetch(`${harness.httpUrl}/api/auth/sign-up/email`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password: 'password123', name }),
  });
  expect(res.status).toBe(200);
  const cookie = res.headers
    .getSetCookie()
    .map(entry => entry.split(';')[0])
    .join('; ');
  const me = await fetch(`${harness.httpUrl}/api/me`, { headers: { cookie } });
  const data = (await me.json()) as { user: { id: string; name: string; email: string } };
  return { cookie, user: data.user };
}

interface RequestOptions {
  method?: string;
  cookie?: string;
  body?: unknown;
  /** Send the same-origin header (default true). */
  origin?: boolean;
}

function api(harness: Harness, path: string, options: RequestOptions = {}): Promise<Response> {
  const headers: Record<string, string> = {};
  if (options.cookie) headers.cookie = options.cookie;
  if (options.body !== undefined) headers['content-type'] = 'application/json';
  if (options.origin !== false) headers.origin = harness.httpUrl;
  return fetch(`${harness.httpUrl}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
}

async function readJson<T>(res: Response): Promise<T> {
  return (await res.json()) as T;
}

/** A legal 40-card deck: the 36 cheapest pool cards and the 4 cheapest class cards, two copies each. */
function cheapestDeck(classId: ClassId): DeckCard[] {
  const byCost = (a: string, b: string) => CARDS[a as keyof typeof CARDS].cost - CARDS[b as keyof typeof CARDS].cost;
  const cards: DeckCard[] = [];
  let poolCount = 0;
  for (const cardId of [...STANDARD_POOL].sort(byCost)) {
    if (poolCount >= 36) break;
    cards.push({ cardId, copies: 2 });
    poolCount += 2;
  }
  let classCount = 0;
  for (const cardId of [...CLASS_CARDS[classId]].sort(byCost)) {
    if (classCount >= 4) break;
    cards.push({ cardId, copies: 2 });
    classCount += 2;
  }
  return cards;
}

/* ================= seasons and rating ================= */

describe('seasons and rating API', () => {
  it('serves the current season and a public rating payload', async () => {
    const h = await startServer();
    const guest = await readJson<SeasonPayload>(await fetch(`${h.httpUrl}/api/season`));
    expect(guest.season.id).toMatch(/^\d{4}-(winter|spring|summer|fall)$/);
    expect(guest.current).toBeNull();

    const alice = await signUp(h, 'Alice');
    const signed = await readJson<SeasonPayload>(await api(h, '/api/season', { cookie: alice.cookie }));
    expect(signed.current).toBe(signed.season.id);

    const before = await readJson<RatingPayload>(await fetch(`${h.httpUrl}/api/rating/Alice`));
    expect(before).toMatchObject({ username: 'Alice', rating: 1000, rank: null, badges: [], history: [] });
    expect(before.season.id).toBe(guest.season.id);

    expect((await fetch(`${h.httpUrl}/api/rating/Nobody`)).status).toBe(404);
    expect((await fetch(`${h.httpUrl}/api/rating/Cardlash%20Bot`)).status).toBe(404);
  });

  it('ranks the ladder after a recorded result and lists it in the rating leaderboard', async () => {
    const h = await startServer();
    const alice = await signUp(h, 'Alice');
    const bob = await signUp(h, 'Bob');
    recordRankedMatch(h.app.db, { matchId: 'ranked-1', winnerId: alice.user.id, loserId: bob.user.id });

    const winner = await readJson<RatingPayload>(await fetch(`${h.httpUrl}/api/rating/alice`));
    expect(winner.rating).toBe(1050);
    expect(winner.peak).toBe(1050);
    expect(winner.rank).toBe(1);
    expect(winner.history).toEqual([
      expect.objectContaining({ season: currentSeason().id, rating: 1050, peak: 1050, wins: 1, losses: 0 }),
    ]);

    const loser = await readJson<RatingPayload>(await fetch(`${h.httpUrl}/api/rating/Bob`));
    expect(loser.rating).toBe(950);
    expect(loser.rank).toBe(2);

    const board = await readJson<LeaderboardPayload>(await fetch(`${h.httpUrl}/api/leaderboard?type=rating`));
    expect(board).toMatchObject({ type: 'rating', mode: null, season: currentSeason().id });
    expect(board.entries.map(entry => entry.username)).toEqual(['Alice', 'Bob']);
    expect(board.entries[0]).toMatchObject({ rank: 1, value: 1050, gamesPlayed: 1 });
  });
});

/* ================= decks ================= */

describe('decks API', () => {
  it('creates, updates, selects and deletes saved decks and round-trips deck codes', async () => {
    const h = await startServer();
    const alice = await signUp(h, 'Deck Owner');
    const cards = cheapestDeck('warden');
    const body = { name: 'Wall', classId: 'warden', cards, isPublic: true };

    expect((await fetch(`${h.httpUrl}/api/decks`)).status).toBe(401);

    const empty = await readJson<DecksPayload>(await api(h, '/api/decks', { cookie: alice.cookie }));
    expect(empty).toEqual({ decks: [], maxDecks: 10, activeDeckId: null });

    const crossOrigin = await api(h, '/api/decks', { method: 'POST', cookie: alice.cookie, body, origin: false });
    expect(crossOrigin.status).toBe(403);

    const invalid = await api(h, '/api/decks', {
      method: 'POST',
      cookie: alice.cookie,
      body: { ...body, cards: cards.slice(0, 2) },
    });
    expect(invalid.status).toBe(400);
    const invalidBody = await readJson<{ errors: Array<{ code: string }> }>(invalid);
    expect(invalidBody.errors.some(error => error.code === 'size')).toBe(true);

    const createdRes = await api(h, '/api/decks', { method: 'POST', cookie: alice.cookie, body });
    expect(createdRes.status).toBe(200);
    const created = (await readJson<{ deck: DeckSummary }>(createdRes)).deck;
    expect(created).toMatchObject({ name: 'Wall', classId: 'warden', isPublic: true });
    expect(created.cards.length).toBeGreaterThan(0);

    const encodedRes = await api(h, '/api/decks/encode', { method: 'POST', cookie: alice.cookie, body });
    expect(encodedRes.status).toBe(200);
    const { code } = await readJson<{ code: string }>(encodedRes);
    const decodedRes = await api(h, '/api/decks/decode', { method: 'POST', cookie: alice.cookie, body: { code } });
    expect(decodedRes.status).toBe(200);
    expect(await readJson(decodedRes)).toEqual({ classId: 'warden', cards: created.cards });

    const updatedRes = await api(h, `/api/decks/${created.id}`, {
      method: 'PUT',
      cookie: alice.cookie,
      body: { ...body, name: 'Bigger Wall', isPublic: false },
    });
    expect(updatedRes.status).toBe(200);
    expect((await readJson<{ deck: DeckSummary }>(updatedRes)).deck).toMatchObject({ name: 'Bigger Wall', isPublic: false });

    const patchedRes = await api(h, `/api/decks/${created.id}`, {
      method: 'PATCH',
      cookie: alice.cookie,
      body: { isPublic: true },
    });
    expect(patchedRes.status).toBe(200);
    expect((await readJson<{ deck: DeckSummary }>(patchedRes)).deck).toMatchObject({
      name: 'Bigger Wall',
      isPublic: true,
      cards: created.cards,
    });
    const badPatch = await api(h, `/api/decks/${created.id}`, {
      method: 'PATCH',
      cookie: alice.cookie,
      body: { isPublic: 'yes' },
    });
    expect(badPatch.status).toBe(400);
    expect((await api(h, '/api/decks/missing', { method: 'PATCH', cookie: alice.cookie, body: { isPublic: true } })).status).toBe(404);

    const single = await readJson<{ deck: DeckSummary }>(await api(h, `/api/decks/${created.id}`, { cookie: alice.cookie }));
    expect(single.deck.id).toBe(created.id);

    const activeRes = await api(h, '/api/decks/active', { method: 'POST', cookie: alice.cookie, body: { deckId: created.id } });
    expect(await readJson(activeRes)).toEqual({ ok: true, activeDeckId: created.id });
    const withActive = await readJson<DecksPayload>(await api(h, '/api/decks', { cookie: alice.cookie }));
    expect(withActive.activeDeckId).toBe(created.id);
    const cleared = await api(h, '/api/decks/active', { method: 'POST', cookie: alice.cookie, body: { deckId: null } });
    expect(await readJson(cleared)).toEqual({ ok: true, activeDeckId: null });

    const bob = await signUp(h, 'Other Player');
    expect((await api(h, `/api/decks/${created.id}`, { method: 'DELETE', cookie: bob.cookie })).status).toBe(404);
    expect((await api(h, `/api/decks/${created.id}`, { method: 'DELETE', cookie: alice.cookie })).status).toBe(200);
    expect((await api(h, `/api/decks/${created.id}`, { cookie: alice.cookie })).status).toBe(404);
  });
});

/* ================= players ================= */

describe('players API', () => {
  it('searches players by prefix and serves a public profile', async () => {
    const h = await startServer();
    const alice = await signUp(h, 'Alice');
    await signUp(h, 'Bob');
    await signUp(h, 'Alicia');
    expect(
      (await api(h, '/api/profile/class', { method: 'PUT', cookie: alice.cookie, body: { classId: 'oracle' } })).status,
    ).toBe(200);

    const search = await readJson<PlayerSearchPayload>(await fetch(`${h.httpUrl}/api/players?q=ali`));
    expect(search.players.map(entry => entry.username).sort()).toEqual(['Alice', 'Alicia']);
    expect(search.players.find(entry => entry.username === 'Alice')).toMatchObject({
      userId: alice.user.id,
      classId: 'oracle',
      rating: null,
    });

    const bots = await readJson<PlayerSearchPayload>(await fetch(`${h.httpUrl}/api/players?q=Cardlash`));
    expect(bots.players).toEqual([]);

    const profile = await readJson<PlayerProfilePayload>(await fetch(`${h.httpUrl}/api/players/Alice`));
    expect(profile).toMatchObject({ username: 'Alice', favoriteClass: 'oracle', badges: [] });
    expect(profile.rating?.rating).toBe(1000);
    expect(profile.stats.overall.gamesPlayed).toBe(0);
    expect(profile.classes).toEqual([]);
    expect(profile.decks).toEqual([]);
    expect(profile.history).toEqual([]);

    expect((await fetch(`${h.httpUrl}/api/players/Nobody`)).status).toBe(404);
    expect((await fetch(`${h.httpUrl}/api/players/Cardlash%20Bot`)).status).toBe(404);
  });
});

/* ================= player identity ================= */

describe('player identity', () => {
  it('rejects duplicate display names case-insensitively at signup and on update', async () => {
    const h = await startServer();
    const alice = await signUp(h, 'Alice');
    const bob = await signUp(h, 'Bob');

    const duplicate = await fetch(`${h.httpUrl}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        email: `duplicate-${Date.now()}@example.com`,
        password: 'password123',
        name: 'alice',
      }),
    });
    expect(duplicate.status).toBe(409);

    const rename = await api(h, '/api/auth/update-user', { method: 'POST', cookie: bob.cookie, body: { name: 'ALICE' } });
    expect(rename.status).toBe(409);
    expect(await readJson<{ error: string }>(rename)).toEqual({ error: 'That username is already taken.' });

    const ownName = await api(h, '/api/auth/update-user', { method: 'POST', cookie: alice.cookie, body: { name: 'Alice' } });
    expect(ownName.status).toBe(200);
    const free = await api(h, '/api/auth/update-user', { method: 'POST', cookie: bob.cookie, body: { name: 'Bobby' } });
    expect(free.status).toBe(200);
  });

  it('installs the unique-name and case-insensitive search indexes on the user table', async () => {
    const h = await startServer();
    await signUp(h, 'Alice');
    const indexes = (
      h.app.db
        .prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'user'")
        .all() as Array<{ name: string }>
    ).map(row => row.name);
    expect(indexes).toEqual(expect.arrayContaining(['user_name_unique_idx', 'user_name_nocase_idx']));
  });
});

/* ================= leaderboards and daily ================= */

describe('leaderboards and daily API', () => {
  it('serves rating, wins and daily boards while keeping the legacy wins shape', async () => {
    const h = await startServer();
    const alice = await signUp(h, 'Alice');
    recordMatch(h.app.db, [
      { userId: alice.user.id, mode: 'duels', classId: 'warden', won: true, damageDealt: 9, damageBlocked: 3 },
    ]);
    recordMatch(h.app.db, [
      { userId: BOT_USER_ID, mode: 'duels', classId: null, won: true, damageDealt: 30, damageBlocked: 10 },
    ]);
    recordDailyAttempt(h.app.db, {
      userId: alice.user.id,
      date: new Date().toISOString().slice(0, 10),
      won: true,
      rounds: 4,
      damage: 6,
      hpLeft: 10,
    });
    recordDailyAttempt(h.app.db, {
      userId: alice.user.id,
      date: new Date().toISOString().slice(0, 10),
      won: false,
      rounds: 1,
      damage: 1,
      hpLeft: 0,
    });

    const wins = await readJson<LeaderboardPayload>(await fetch(`${h.httpUrl}/api/leaderboard?type=wins&mode=duels`));
    expect(wins).toMatchObject({ type: 'wins', mode: 'duels', season: null });
    expect(wins.entries.map(entry => entry.username)).toEqual(['Alice']);

    const legacy = await readJson<{ metric: string; mode: string; modes: string[]; entries: Array<{ name: string; wins: number }> }>(
      await fetch(`${h.httpUrl}/api/leaderboard?metric=wins&mode=duels`),
    );
    expect(legacy.metric).toBe('wins');
    expect(legacy.mode).toBe('duels');
    expect(legacy.modes).toContain('ranked');
    expect(legacy.entries).toEqual([expect.objectContaining({ name: 'Alice', wins: 1 })]);

    const daily = await readJson<LeaderboardPayload>(await fetch(`${h.httpUrl}/api/leaderboard?type=daily`));
    expect(daily).toMatchObject({ type: 'daily', mode: null, season: null });
    expect(daily.entries[0]).toMatchObject({
      username: 'Alice',
      value: 100 + 4 * 5 + 6 + 10 * 2,
      gamesPlayed: 2,
    });

    expect((await fetch(`${h.httpUrl}/api/leaderboard?type=nope`)).status).toBe(400);
    expect((await fetch(`${h.httpUrl}/api/leaderboard?type=wins&mode=nope`)).status).toBe(400);
  });

  it('serves the daily config and the account best score', async () => {
    const h = await startServer();
    const guest = await readJson<DailyPayload>(await fetch(`${h.httpUrl}/api/daily`));
    expect(guest.bestScore).toBeNull();
    expect(guest.attempts).toBe(0);
    expect(guest.classes).toHaveLength(2);

    const alice = await signUp(h, 'Alice');
    recordDailyAttempt(h.app.db, { userId: alice.user.id, date: guest.date, won: false, rounds: 3, damage: 4, hpLeft: 0 });
    recordDailyAttempt(h.app.db, { userId: alice.user.id, date: guest.date, won: true, rounds: 4, damage: 6, hpLeft: 10 });

    const mine = await readJson<DailyPayload>(await api(h, '/api/daily', { cookie: alice.cookie }));
    expect(mine).toMatchObject({ date: guest.date, seed: guest.seed, classes: guest.classes, attempts: 2 });
    expect(mine.bestScore).toBe(100 + 4 * 5 + 6 + 10 * 2);
  });
});

/* ================= wins rank ================= */

describe('wins rank', () => {
  it('is unranked until the account has played the mode', async () => {
    const h = await startServer();
    const alice = await signUp(h, 'Alice');
    expect(getWinsRank(h.app.db, alice.user.id, 'duels')).toBeNull();
    recordMatch(h.app.db, [
      { userId: alice.user.id, mode: 'duels', classId: 'warden', won: true, damageDealt: 1, damageBlocked: 0 },
    ]);
    expect(getWinsRank(h.app.db, alice.user.id, 'duels')).toEqual({ rank: 1, wins: 1 });
  });
});

/* ================= replays and match history ================= */

describe('replays and match history API', () => {
  it('serves a replay by share link without auth and match history by username', async () => {
    const h = await startServer();
    const alice = await signUp(h, 'Alice');
    const bob = await signUp(h, 'Bob');
    recordReplay(h.app.db, {
      matchId: 'match-shared',
      mode: 'duels',
      version: 'test',
      startedAt: 1,
      endedAt: 2,
      seed: 7,
      firstSeat: 0,
      seats: [
        { classId: 'warden', isBot: false },
        { classId: 'assassin', isBot: false },
      ],
      timeline: [],
      winner: 0,
      reason: 'hp',
      owners: [
        { userId: alice.user.id, seat: 0 },
        { userId: bob.user.id, seat: 1 },
      ],
    });

    const shared = await fetch(`${h.httpUrl}/api/replays/match-shared`);
    expect(shared.status).toBe(200);
    const replay = await readJson<ReplayPayload>(shared);
    expect(replay.matchId).toBe('match-shared');
    expect(replay.seats[0]).toMatchObject({ name: 'Alice', classId: 'warden', isBot: false });
    expect(replay.result).toEqual({ winner: 0, reason: 'hp' });
    expect((await fetch(`${h.httpUrl}/api/replays/missing`)).status).toBe(404);

    recordRankedMatch(h.app.db, { matchId: 'match-shared', winnerId: alice.user.id, loserId: bob.user.id });

    const history = await readJson<MatchHistoryPayload>(await fetch(`${h.httpUrl}/api/matches?user=Alice`));
    expect(history.matches).toHaveLength(1);
    expect(history.matches[0]).toMatchObject({
      matchId: 'match-shared',
      opponent: 'Bob',
      result: 'win',
      ratingDelta: 50,
      replayId: 'match-shared',
    });
    const bobHistory = await readJson<MatchHistoryPayload>(await fetch(`${h.httpUrl}/api/matches?user=bob`));
    expect(bobHistory.matches[0]).toMatchObject({ result: 'loss', ratingDelta: -50 });
    expect((await fetch(`${h.httpUrl}/api/matches?user=Nobody`)).status).toBe(404);
    expect((await fetch(`${h.httpUrl}/api/matches`)).status).toBe(401);
  });
});

/* ================= queue locks ================= */

describe('queue locks', () => {
  it('rejects class, deck and account-setting changes while the account is queued', async () => {
    const h = await startServer();
    const alice = await signUp(h, 'Queued Player');
    const cards = cheapestDeck('warden');
    const createdRes = await api(h, '/api/decks', {
      method: 'POST',
      cookie: alice.cookie,
      body: { name: 'Locked', classId: 'warden', cards, isPublic: false },
    });
    const deckId = (await readJson<{ deck: DeckSummary }>(createdRes)).deck.id;

    h.app.rooms.isQueued = () => true;
    try {
      const classChange = await api(h, '/api/profile/class', {
        method: 'PUT',
        cookie: alice.cookie,
        body: { classId: 'warden' },
      });
      expect(classChange.status).toBe(409);
      expect(await readJson<{ error: string }>(classChange)).toEqual({ error: QUEUE_LOCK_MESSAGE });

      const deckBody = { name: 'Locked', classId: 'warden', cards, isPublic: true };
      const locked: Array<Promise<Response>> = [
        api(h, '/api/decks', { method: 'POST', cookie: alice.cookie, body: deckBody }),
        api(h, `/api/decks/${deckId}`, { method: 'PUT', cookie: alice.cookie, body: deckBody }),
        api(h, `/api/decks/${deckId}`, { method: 'PATCH', cookie: alice.cookie, body: { isPublic: true } }),
        api(h, `/api/decks/${deckId}`, { method: 'DELETE', cookie: alice.cookie }),
        api(h, '/api/decks/active', { method: 'POST', cookie: alice.cookie, body: { deckId } }),
      ];
      for (const res of await Promise.all(locked)) {
        expect(res.status).toBe(409);
        expect(await readJson<{ error: string }>(res)).toEqual({ error: QUEUE_LOCK_MESSAGE });
      }

      const avatar = await fetch(`${h.httpUrl}/api/profile/avatar`, {
        method: 'POST',
        headers: { cookie: alice.cookie, origin: h.httpUrl, 'content-type': 'image/png' },
      });
      expect(avatar.status).toBe(409);

      const settings: Array<[string, unknown]> = [
        ['/api/auth/update-user', { name: 'Renamed' }],
        ['/api/auth/change-email', { newEmail: 'next@example.com' }],
        ['/api/auth/change-password', { currentPassword: 'password123', newPassword: 'password456' }],
      ];
      for (const [path, body] of settings) {
        expect((await api(h, path, { method: 'POST', cookie: alice.cookie, body })).status).toBe(409);
      }
    } finally {
      h.app.rooms.isQueued = () => false;
    }

    const allowed = await api(h, '/api/auth/update-user', {
      method: 'POST',
      cookie: alice.cookie,
      body: { name: 'Renamed' },
    });
    expect(allowed.status).toBe(200);
  });
});

/* ================= GDPR ================= */

describe('GDPR export and deletion', () => {
  it('exports and deletes ladder data while keeping the anonymous replay log', async () => {
    const h = await startServer();
    const alice = await signUp(h, 'Alice');
    const bob = await signUp(h, 'Bob');
    recordRankedMatch(h.app.db, { matchId: 'match-gdpr', winnerId: alice.user.id, loserId: bob.user.id });
    recordDailyAttempt(h.app.db, {
      userId: alice.user.id,
      date: new Date().toISOString().slice(0, 10),
      won: true,
      rounds: 2,
      damage: 3,
      hpLeft: 5,
    });
    const createdRes = await api(h, '/api/decks', {
      method: 'POST',
      cookie: alice.cookie,
      body: { name: 'Keep', classId: 'warden', cards: cheapestDeck('warden'), isPublic: false },
    });
    const deckId = (await readJson<{ deck: DeckSummary }>(createdRes)).deck.id;
    await api(h, '/api/decks/active', { method: 'POST', cookie: alice.cookie, body: { deckId } });
    recordReplay(h.app.db, {
      matchId: 'match-gdpr',
      mode: 'duels',
      version: 'test',
      startedAt: 1,
      endedAt: 2,
      seed: 9,
      firstSeat: 0,
      seats: [
        { classId: 'warden', isBot: false },
        { classId: 'assassin', isBot: false },
      ],
      timeline: [],
      winner: 0,
      reason: 'hp',
      owners: [
        { userId: alice.user.id, seat: 0 },
        { userId: bob.user.id, seat: 1 },
      ],
    });
    h.app.db
      .prepare(
        `INSERT INTO season_badges (user_id, season, label, rank, percentile, theme, awarded_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(alice.user.id, '2025-fall', '#1', 1, 1, 'fall', Date.now());

    const exportRes = await fetch(`${h.httpUrl}/api/account/export`, { headers: { cookie: alice.cookie } });
    expect(exportRes.status).toBe(200);
    const exported = await readJson<{
      ratings: unknown[];
      ratingHistory: unknown[];
      seasonBadges: unknown[];
      decks: unknown[];
      activeDeckId: string | null;
      dailyScores: unknown[];
      replayOwnership: unknown[];
      matchHistory: Array<{ matchId: string; opponent: string; result: string; ratingDelta: number | null }>;
    }>(exportRes);
    expect(exported.ratings).toHaveLength(1);
    expect(exported.ratingHistory).toHaveLength(1);
    expect(exported.seasonBadges).toHaveLength(1);
    expect(exported.decks).toHaveLength(1);
    expect(exported.activeDeckId).toBe(deckId);
    expect(exported.dailyScores).toHaveLength(1);
    expect(exported.replayOwnership).toEqual([expect.objectContaining({ matchId: 'match-gdpr', seat: 0 })]);
    expect(exported.matchHistory).toEqual([
      expect.objectContaining({
        matchId: 'match-gdpr',
        opponent: 'Bob',
        result: 'win',
        ratingDelta: expect.any(Number),
      }),
    ]);

    const deleted = await fetch(`${h.httpUrl}/api/account`, {
      method: 'DELETE',
      headers: { cookie: alice.cookie, origin: h.httpUrl },
    });
    expect(deleted.status).toBe(200);

    const owned: Array<[string, string]> = [
      ['ratings', 'user_id'],
      ['rating_history', 'user_id'],
      ['season_badges', 'user_id'],
      ['decks', 'user_id'],
      ['user_active_deck', 'user_id'],
      ['daily_scores', 'user_id'],
      ['replay_owners', 'user_id'],
    ];
    for (const [table, column] of owned) {
      const row = h.app.db.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE ${column} = ?`).get(alice.user.id) as {
        n: number;
      };
      expect(row.n, table).toBe(0);
    }
    const replay = h.app.db.prepare('SELECT COUNT(*) AS n FROM replays WHERE match_id = ?').get('match-gdpr') as {
      n: number;
    };
    expect(replay.n).toBe(1);
  });

  it('removes ladder data through the admin deletion path', async () => {
    const h = await startServer();
    const admin = await signUp(h, 'Admin');
    const victim = await signUp(h, 'Victim');
    recordRankedMatch(h.app.db, { matchId: 'ranked-admin', winnerId: victim.user.id, loserId: admin.user.id });
    recordDailyAttempt(h.app.db, {
      userId: victim.user.id,
      date: new Date().toISOString().slice(0, 10),
      won: false,
      rounds: 1,
      damage: 2,
      hpLeft: 0,
    });
    recordReplay(h.app.db, {
      matchId: 'match-admin',
      mode: 'duels',
      version: 'test',
      startedAt: 1,
      endedAt: 2,
      seed: 11,
      firstSeat: 1,
      seats: [
        { classId: 'warden', isBot: false },
        { classId: 'oracle', isBot: false },
      ],
      timeline: [],
      winner: 1,
      reason: 'hp',
      owners: [{ userId: victim.user.id, seat: 0 }],
    });

    const res = await api(h, `/api/admin/users/${victim.user.id}`, { method: 'DELETE', cookie: admin.cookie });
    expect(res.status).toBe(200);

    const rating = h.app.db.prepare('SELECT COUNT(*) AS n FROM ratings WHERE user_id = ?').get(victim.user.id) as {
      n: number;
    };
    const daily = h.app.db.prepare('SELECT COUNT(*) AS n FROM daily_scores WHERE user_id = ?').get(victim.user.id) as {
      n: number;
    };
    const ownership = h.app.db
      .prepare('SELECT COUNT(*) AS n FROM replay_owners WHERE user_id = ?')
      .get(victim.user.id) as { n: number };
    expect(rating.n).toBe(0);
    expect(daily.n).toBe(0);
    expect(ownership.n).toBe(0);
    const replay = h.app.db.prepare('SELECT COUNT(*) AS n FROM replays WHERE match_id = ?').get('match-admin') as {
      n: number;
    };
    expect(replay.n).toBe(1);
  });
});
