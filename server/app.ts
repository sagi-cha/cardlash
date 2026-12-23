import { createReadStream, statSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { extname, normalize, resolve, sep } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';

import { fromNodeHeaders, toNodeHandler } from 'better-auth/node';
import { getMigrations } from 'better-auth/db/migration';
import sharp from 'sharp';
import { WebSocketServer } from 'ws';

import { createAuth, isUsernameTaken, USERNAME_TAKEN_MESSAGE, type Auth } from './auth';
import { deleteAccount, exportAccount } from './account';
import { clearAvatar, ensureAdmin, getAdminOverview, isAdmin } from './admin';
import { BOT_EASY_USER_ID, BOT_USER_ID, ensureBotUser, isBotUserId } from './bot';
import { openDatabase } from './db';
import {
  createDeck,
  decodeDeckCode,
  deleteDeck,
  encodeDeckCode,
  getDeck,
  getDecksPayload,
  listPublicDecks,
  parseDeckVisibility,
  parseDeckWrite,
  setActiveDeck,
  toDeckSummary,
  updateDeck,
  updateDeckVisibility,
} from './decks';
import { getDailyBest, getDailyBoard, getDailyConfig, utcDateKey } from './daily';
import { deleteCardIdea, isIdeaStatus, listCardIdeas, parseCardIdea, saveCardIdea, updateCardIdeaStatus, voteCardIdea } from './ideas';
import { getLegalConfig } from './legal';
import {
  getAnalyticsExport,
  getAnalyticsMatchDetail,
  getAnalyticsSummary,
  insertAnalyticsDraftPick,
  insertAnalyticsMatch,
  listAnalyticsMatches,
} from './analytics';
import { getMeta } from './meta';
import { createPlayerIdentityIndexes } from './migrations/14-player-identity';
import { MULTI_QUEUE_MODES, QUEUE_LOCK_MESSAGE } from './queue';
import { SlidingWindowRateLimiter } from './rateLimit';
import {
  currentSeason,
  ensureSeason,
  getCurrentRating,
  getLadderRank,
  getPeakRating,
  getRatingHistory,
  getRatingLeaderboard,
  getRatingRow,
  getSeasonBadges,
  START_RATING,
} from './rating';
import { RoomManager, type RoomManagerOptions } from './rooms';
import {
  createBugReport,
  deleteBugReport,
  isBugReportStatus,
  listAllBugReports,
  listUserBugReports,
  parseBugReport,
  updateBugReportStatus,
} from './reports';
import { getReplay, listMatchHistory } from './replays';
import {
  avatarUrlFor,
  GAME_MODES,
  getActiveClass,
  getAvatar,
  getLeaderboard,
  getSeatHistory,
  getUserClassStats,
  getUserCount,
  getUserModeStats,
  getUserStats,
  getWinsRank,
  isGameMode,
  isLeaderboardMetric,
  recordMatch,
  recordSeatHistory,
  saveAvatar,
  setActiveClass,
  type PlayerStats,
} from './stats';
import { getSurveyStatus, parseSurveyAnswers, skipSurvey, submitSurvey } from './survey';
import { isClassId } from '../shared/classes';
import type {
  DailyPayload,
  LeaderboardEntry,
  LeaderboardPayload,
  LeaderboardType,
  MatchHistoryPayload,
  ModeRecord,
  PlayerProfilePayload,
  PlayerProfileStats,
  PlayerSearchEntry,
  PlayerSearchPayload,
  RatingPayload,
  SeasonPayload,
  SeasonSummary,
} from '../shared/competitive';

export interface AppServerOptions extends RoomManagerOptions {
  /** Directory containing the built client (index.html + assets). Defaults to `dist/client`. */
  staticDir?: string;
  /** Directory for the SQLite database and auth secret. `:memory:` for ephemeral. */
  dataDir?: string;
  /** Override the persisted auth secret (tests). */
  authSecret?: string;
  /** Public origin for Better Auth. */
  baseURL?: string;
  /** Redirect plain HTTP requests to HTTPS (also triggered by X-Forwarded-Proto: http). */
  forceHttps?: boolean;
  /** Maximum accepted avatar upload size in bytes (default 5 MB). */
  maxAvatarUploadBytes?: number;
}

export interface CardlashServer {
  server: Server;
  rooms: RoomManager;
  auth: Auth;
  db: DatabaseSync;
  /** Resolves once auth tables are migrated. */
  ready: Promise<void>;
  /** Stop timers, drop sockets, close the HTTP server and database. */
  close(): Promise<void>;
}

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
};

const MAX_AVATAR_BYTES = 1024 * 1024;
const DEFAULT_MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const AVATAR_SIZE = 256;
const AVATAR_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
const AVATAR_RATE_WINDOW_MS = 10 * 60 * 1000;
const AVATAR_RATE_MAX = 20;
const IDEA_BODY_LIMIT_BYTES = 300 * 1024;
const DECK_BODY_LIMIT_BYTES = 64 * 1024;
const PLAYER_SEARCH_LIMIT = 20;
const HOUR_MS = 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

/** Better Auth endpoints that change settings could affect a queued match. */
const QUEUE_LOCKED_AUTH_PATHS: ReadonlySet<string> = new Set([
  '/api/auth/update-user',
  '/api/auth/change-email',
  '/api/auth/change-password',
]);

function setSecurityHeaders(res: ServerResponse): void {
  res.setHeader('x-content-type-options', 'nosniff');
  res.setHeader('x-frame-options', 'DENY');
  res.setHeader('referrer-policy', 'same-origin');
  res.setHeader('strict-transport-security', 'max-age=31536000; includeSubDomains');
  res.setHeader(
    'content-security-policy',
    "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self' ws: wss:; font-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
  );
}

function firstHeader(req: IncomingMessage, name: string): string | undefined {
  const value = req.headers[name];
  const raw = Array.isArray(value) ? value[0] : value;
  return raw?.split(',')[0]?.trim().toLowerCase() || undefined;
}

/** Host header only (never X-Forwarded-Host), validated so it cannot inject into a redirect. */
function requestHost(req: IncomingMessage): string | undefined {
  const raw = req.headers.host?.trim().toLowerCase();
  if (!raw) return undefined;
  if (!/^(?:[a-z0-9.-]+|\[[0-9a-f:]+\])(?::\d{1,5})?$/.test(raw)) return undefined;
  return raw;
}

/** Hostnames this request is allowed to claim as its own origin. */
function allowedOriginHosts(req: IncomingMessage, baseURL?: string): Set<string> {
  const hosts = new Set<string>();
  const host = requestHost(req);
  if (host) hosts.add(host);
  if (baseURL) {
    try {
      hosts.add(new URL(baseURL).host.toLowerCase());
    } catch {
      // ignore malformed base URL
    }
  }
  return hosts;
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(payload),
    'cache-control': 'no-store',
  });
  res.end(payload);
}

function serveStatic(staticDir: string, req: IncomingMessage, res: ServerResponse): void {
  const method = req.method ?? 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    res.writeHead(405, { allow: 'GET, HEAD' });
    res.end();
    return;
  }

  let pathname: string;
  try {
    pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
  } catch {
    res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Bad request');
    return;
  }

  const rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const root = resolve(staticDir);
  const file = resolve(root, normalize(rel));
  if (file !== root && !file.startsWith(root + sep)) {
    res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  let stats;
  try {
    stats = statSync(file);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }
  if (!stats.isFile()) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }

  const ext = extname(file).toLowerCase();
  res.writeHead(200, {
    'content-type': MIME_TYPES[ext] ?? 'application/octet-stream',
    'content-length': stats.size,
    'cache-control': pathname.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
  });
  if (method === 'HEAD') {
    res.end();
    return;
  }
  createReadStream(file)
    .on('error', () => res.destroy())
    .pipe(res);
}

function readBody(req: IncomingMessage, maxBytes: number): Promise<Buffer> {
  return new Promise((resolveBody, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    let settled = false;
    const fail = (err: Error) => {
      if (settled) return;
      settled = true;
      reject(err);
    };
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > maxBytes) {
        fail(Object.assign(new Error('Payload too large'), { status: 413 }));
        req.resume();
        return;
      }
      if (!settled) chunks.push(chunk);
    });
    req.on('end', () => {
      if (settled) return;
      settled = true;
      resolveBody(Buffer.concat(chunks));
    });
    req.on('error', fail);
    req.on('aborted', () => fail(new Error('Request aborted')));
  });
}

/**
 * Read a JSON body and replay it for a downstream handler. Better Auth's node
 * adapter falls back to `req.body` once the stream is consumed.
 */
async function peekJsonBody(req: IncomingMessage, maxBytes: number): Promise<unknown> {
  const raw = (await readBody(req, maxBytes)).toString('utf8');
  (req as IncomingMessage & { body?: string }).body = raw;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return undefined;
  }
}

/** CSRF guard: state-changing browser requests must carry a matching Origin header. */
function sameOrigin(req: IncomingMessage, baseURL?: string): boolean {
  const origin = req.headers.origin;
  if (!origin) return false;
  try {
    const parsed = new URL(origin);
    return allowedOriginHosts(req, baseURL).has(parsed.host.toLowerCase());
  } catch {
    return false;
  }
}

function detectImageType(buf: Buffer): 'png' | 'jpeg' | 'webp' | 'gif' | null {
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return 'png';
  }
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpeg';
  if (buf.length >= 6) {
    const head = buf.subarray(0, 6).toString('ascii');
    if (head === 'GIF87a' || head === 'GIF89a') return 'gif';
  }
  if (buf.length >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') {
    return 'webp';
  }
  return null;
}

async function compressAvatar(buf: Buffer): Promise<Buffer> {
  const input = { limitInputPixels: 4096 * 4096, animated: false, failOn: 'error' as const };
  const meta = await sharp(buf, input).metadata();
  if (!meta.width || !meta.height) throw new Error('Invalid image dimensions');

  let quality = 82;
  let out = await sharp(buf, input)
    .rotate()
    .resize(AVATAR_SIZE, AVATAR_SIZE, { fit: 'cover' })
    .webp({ quality, effort: 4 })
    .toBuffer();
  while (out.length > MAX_AVATAR_BYTES && quality > 20) {
    quality -= 10;
    out = await sharp(buf, input)
      .rotate()
      .resize(AVATAR_SIZE, AVATAR_SIZE, { fit: 'cover' })
      .webp({ quality, effort: 4 })
      .toBuffer();
  }
  if (out.length > MAX_AVATAR_BYTES) {
    out = await sharp(buf, input)
      .rotate()
      .resize(128, 128, { fit: 'cover' })
      .webp({ quality: 50, effort: 4 })
      .toBuffer();
  }
  if (out.length > MAX_AVATAR_BYTES) throw new Error('Image could not be compressed under 1 MB');
  return out;
}

interface NamedUser {
  id: string;
  name: string;
}

/** One account by display name, case-insensitively (names are unique). */
function findUserByName(db: DatabaseSync, username: string): NamedUser | null {
  const row = db
    .prepare('SELECT id, name FROM user WHERE name = ? COLLATE NOCASE LIMIT 1')
    .get(username) as NamedUser | undefined;
  return row ?? null;
}

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, match => `\\${match}`);
}

function isLeaderboardType(value: unknown): value is LeaderboardType {
  return value === 'rating' || value === 'wins' || value === 'daily';
}

function toModeRecord(stats: PlayerStats): ModeRecord {
  return {
    gamesPlayed: stats.gamesPlayed,
    wins: stats.wins,
    losses: stats.gamesPlayed - stats.wins,
    damageDealt: stats.damageDealt,
    damageBlocked: stats.damageBlocked,
  };
}

function toProfileStats(db: DatabaseSync, userId: string): PlayerProfileStats {
  const { overall, modes } = getUserModeStats(db, userId);
  const unranked: PlayerStats = { gamesPlayed: 0, wins: 0, damageDealt: 0, damageBlocked: 0 };
  for (const mode of MULTI_QUEUE_MODES) {
    unranked.gamesPlayed += modes[mode].gamesPlayed;
    unranked.wins += modes[mode].wins;
    unranked.damageDealt += modes[mode].damageDealt;
    unranked.damageBlocked += modes[mode].damageBlocked;
  }
  const modeRecords: PlayerProfileStats['modes'] = {};
  for (const mode of GAME_MODES) modeRecords[mode] = toModeRecord(modes[mode]);
  return {
    overall: toModeRecord(overall),
    modes: modeRecords,
    ranked: toModeRecord(modes.ranked),
    unranked: toModeRecord(unranked),
  };
}

function toRatingPayload(db: DatabaseSync, player: NamedUser, season: SeasonSummary): RatingPayload {
  const row = getRatingRow(db, player.id, season.id);
  return {
    username: player.name,
    rating: row?.rating ?? START_RATING,
    peak: getPeakRating(db, player.id),
    rank: getLadderRank(db, player.id, season.id),
    season,
    history: getRatingHistory(db, player.id).map(entry => ({
      season: entry.season,
      rating: entry.rating,
      peak: entry.peak,
      wins: entry.wins,
      losses: entry.losses,
    })),
    badges: getSeasonBadges(db, player.id),
  };
}

function toPlayerSearchEntry(db: DatabaseSync, player: NamedUser, season: SeasonSummary): PlayerSearchEntry {
  const entry: PlayerSearchEntry = {
    userId: player.id,
    username: player.name,
    avatarUrl: avatarUrlFor(db, player.id),
    rating: null,
    classId: getActiveClass(db, player.id),
  };
  const row = getRatingRow(db, player.id, season.id);
  if (row === null || row.games === 0) return entry;
  return { ...entry, rating: row.rating, rank: getLadderRank(db, player.id, season.id) };
}

function avatarUrlForVersion(userId: string, version: number | null): string | null {
  return version == null ? null : `/api/avatar/${encodeURIComponent(userId)}?v=${version}`;
}

/** Build the HTTP + WebSocket server without binding a port (tests call listen on port 0). */
export function createAppServer(options: AppServerOptions = {}): CardlashServer {
  const staticDir = options.staticDir ?? resolve(process.cwd(), 'dist/client');
  const dataDir =
    options.dataDir ?? (process.env.NODE_ENV === 'test' ? ':memory:' : process.env.DATA_DIR ?? resolve(process.cwd(), 'data'));
  const { db, secret } = openDatabase(dataDir, options.authSecret);
  const publicBaseURL = options.baseURL ?? process.env.BETTER_AUTH_URL;
  const auth = createAuth(db, { secret, baseURL: publicBaseURL });
  // Better Auth rows keyed by client IP (rate limits) or holding a session's IP
  // and user agent are pruned at startup and then hourly while the server runs.
  const pruneAuthRows = (): void => {
    try {
      db.prepare('DELETE FROM rateLimit WHERE lastRequest < ?').run(Date.now() - 24 * 60 * 60 * 1000);
    } catch {
      // table absent on a fresh database before rate limiting is used
    }
    // Verification and session rows store their expiry as an ISO timestamp.
    const nowIso = new Date().toISOString();
    try {
      db.prepare('DELETE FROM verification WHERE expiresAt < ?').run(nowIso);
    } catch {
      // best effort
    }
    try {
      db.prepare('DELETE FROM session WHERE expiresAt < ?').run(nowIso);
    } catch {
      // best effort
    }
  };
  const pruneTimer = setInterval(pruneAuthRows, HOUR_MS);
  pruneTimer.unref();
  const ready = (async () => {
    const migrations = await getMigrations(auth.options);
    await migrations.runMigrations();
    // The name indexes live on Better Auth's user table, which only exists
    // after its migrations (our migration 14 covers existing databases).
    createPlayerIdentityIndexes(db);
    ensureBotUser(db);
    ensureAdmin(db);
    // Email verification is disabled: clear legacy verified flags so changeEmail works without a mailer.
    const verificationReset = db
      .prepare("SELECT 1 AS ok FROM app_meta WHERE key = 'email_verification_off'")
      .get();
    if (!verificationReset) {
      db.exec('UPDATE user SET emailVerified = 0');
      db.prepare("INSERT INTO app_meta (key, value) VALUES ('email_verification_off', '1')").run();
    }
    pruneAuthRows();
  })();

  const rooms = new RoomManager({
    ...options,
    db,
    recordMatch: records => recordMatch(db, records),
    recordAnalytics: record => {
      try {
        insertAnalyticsMatch(db, record, getMeta().version);
      } catch (err) {
        console.error('Failed to persist analytics:', err);
      }
    },
    recordDraftPick: pick => {
      try {
        insertAnalyticsDraftPick(db, pick, getMeta().version);
      } catch (err) {
        console.error('Failed to persist draft analytics:', err);
      }
    },
    avatarUrl: userId => avatarUrlFor(db, userId),
    playerRank: (userId, mode) => {
      try {
        return getWinsRank(db, userId, mode);
      } catch {
        return null;
      }
    },
    playerRating: userId => getCurrentRating(db, userId).rating,
    seatHistory: {
      lastFirst: (userA, userB) => getSeatHistory(db, userA, userB),
      recordFirst: (userA, userB, firstUserId) => recordSeatHistory(db, userA, userB, firstUserId),
    },
  });
  const wss = new WebSocketServer({ noServer: true, maxPayload: 16 * 1024 });
  const maxUploadBytes = options.maxAvatarUploadBytes ?? DEFAULT_MAX_UPLOAD_BYTES;
  const avatarUploadLimiter = new SlidingWindowRateLimiter({ windowMs: AVATAR_RATE_WINDOW_MS, max: AVATAR_RATE_MAX });
  const ideaCreateLimiter = new SlidingWindowRateLimiter({ windowMs: HOUR_MS, max: 20 });
  const ideaVoteLimiter = new SlidingWindowRateLimiter({ windowMs: MINUTE_MS, max: 120 });
  const ideaDeleteLimiter = new SlidingWindowRateLimiter({ windowMs: MINUTE_MS, max: 30 });
  const bugReportLimiter = new SlidingWindowRateLimiter({ windowMs: HOUR_MS, max: 30 });
  const surveyLimiter = new SlidingWindowRateLimiter({ windowMs: HOUR_MS, max: 30 });
  const accountExportLimiter = new SlidingWindowRateLimiter({ windowMs: HOUR_MS, max: 30 });
  const accountDeleteLimiter = new SlidingWindowRateLimiter({ windowMs: HOUR_MS, max: 10 });

  const enforceRateLimit = (res: ServerResponse, limiter: SlidingWindowRateLimiter, key: string): boolean => {
    if (limiter.allow(key)) return false;
    sendJson(res, 429, { error: 'Too many requests, try again later.' });
    return true;
  };

  /** Queue lock: class, deck and account settings are frozen while matchmaking. */
  const rejectWhenQueued = (res: ServerResponse, userId: string): boolean => {
    if (!rooms.isQueued(userId)) return false;
    sendJson(res, 409, { error: QUEUE_LOCK_MESSAGE });
    return true;
  };

  const handleAvatarUpload = async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
    if (req.method !== 'POST') {
      sendJson(res, 405, { error: 'Method not allowed' });
      return;
    }
    if (!sameOrigin(req, publicBaseURL)) {
      sendJson(res, 403, { error: 'Cross-origin request rejected' });
      return;
    }
    const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
    if (!session?.user) {
      sendJson(res, 401, { error: 'Sign in required' });
      return;
    }
    if (rejectWhenQueued(res, session.user.id)) return;
    if (enforceRateLimit(res, avatarUploadLimiter, session.user.id)) return;
    const contentType = (req.headers['content-type'] ?? '').split(';')[0].trim().toLowerCase();
    if (!AVATAR_TYPES.has(contentType)) {
      sendJson(res, 415, { error: 'Only PNG, JPEG, WebP or GIF images are allowed' });
      return;
    }
    const declared = Number(req.headers['content-length']);
    if (Number.isFinite(declared) && declared > maxUploadBytes) {
      sendJson(res, 413, { error: 'Image is too large (max 5 MB)' });
      req.resume();
      return;
    }
    let body: Buffer;
    try {
      body = await readBody(req, maxUploadBytes);
    } catch (err) {
      const status = (err as { status?: number }).status ?? 400;
      sendJson(res, status, { error: status === 413 ? 'Image is too large (max 5 MB)' : 'Could not read upload' });
      return;
    }
    if (body.length === 0) {
      sendJson(res, 400, { error: 'Empty upload' });
      return;
    }
    const detected = detectImageType(body);
    if (!detected) {
      sendJson(res, 400, { error: 'File is not a valid image' });
      return;
    }
    let compressed: Buffer;
    try {
      compressed = await compressAvatar(body);
    } catch {
      sendJson(res, 400, { error: 'File is not a valid image' });
      return;
    }
    const version = saveAvatar(db, session.user.id, compressed);
    sendJson(res, 200, {
      avatarUrl: `/api/avatar/${encodeURIComponent(session.user.id)}?v=${version}`,
      bytes: compressed.length,
    });
  };

  const handleApi = async (req: IncomingMessage, res: ServerResponse, url: URL): Promise<boolean> => {
    const pathname = url.pathname;
    if (!pathname.startsWith('/api/')) return false;
    await ready;

    if (pathname === '/api/legal') {
      if (req.method !== 'GET') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return true;
      }
      sendJson(res, 200, getLegalConfig());
      return true;
    }

    if (pathname === '/api/meta') {
      if (req.method !== 'GET') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return true;
      }
      sendJson(res, 200, getMeta());
      return true;
    }

    if (pathname === '/api/instance-stats') {
      if (req.method !== 'GET') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return true;
      }
      sendJson(res, 200, {
        online: rooms.onlineCount(),
        registered: getUserCount(db),
        queue: rooms.queueCount(),
        queues: rooms.queueCounts(),
      });
      return true;
    }

    if (
      pathname === '/api/admin/overview' ||
      pathname.startsWith('/api/admin/analytics') ||
      pathname === '/api/admin/bug-reports' ||
      pathname.startsWith('/api/admin/bug-reports/') ||
      pathname.startsWith('/api/admin/users/')
    ) {
      ensureAdmin(db);
      const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
      if (!session?.user) {
        sendJson(res, 401, { error: 'Not signed in' });
        return true;
      }
      if (!isAdmin(db, session.user.id)) {
        sendJson(res, 403, { error: 'Admin access required' });
        return true;
      }
      if (pathname === '/api/admin/overview') {
        if (req.method !== 'GET') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return true;
        }
        sendJson(res, 200, getAdminOverview(db));
        return true;
      }
      if (pathname === '/api/admin/analytics/export') {
        if (req.method !== 'GET') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return true;
        }
        const num = (key: string): number | null => {
          const raw = url.searchParams.get(key);
          if (raw == null || raw === '') return null;
          const n = Number(raw);
          return Number.isFinite(n) ? n : null;
        };
        sendJson(
          res,
          200,
          getAnalyticsExport(
            db,
            {
              mode: url.searchParams.get('mode'),
              version: url.searchParams.get('version'),
              from: num('from'),
              to: num('to'),
            },
            url.searchParams.get('timeline') === '1',
          ),
        );
        return true;
      }

      if (pathname === '/api/admin/analytics') {
        if (req.method !== 'GET') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return true;
        }
        const num = (key: string): number | null => {
          const raw = url.searchParams.get(key);
          if (raw == null || raw === '') return null;
          const n = Number(raw);
          return Number.isFinite(n) ? n : null;
        };
        const filters = {
          mode: url.searchParams.get('mode'),
          version: url.searchParams.get('version'),
          from: num('from'),
          to: num('to'),
        };
        sendJson(res, 200, getAnalyticsSummary(db, filters));
        return true;
      }

      if (pathname === '/api/admin/analytics/matches') {
        if (req.method !== 'GET') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return true;
        }
        const num = (key: string): number | null => {
          const raw = url.searchParams.get(key);
          if (raw == null || raw === '') return null;
          const n = Number(raw);
          return Number.isFinite(n) ? n : null;
        };
        const sort = url.searchParams.get('sort');
        const dir = url.searchParams.get('dir');
        const seat = url.searchParams.get('seat');
        sendJson(
          res,
          200,
          listAnalyticsMatches(
            db,
            {
              mode: url.searchParams.get('mode'),
              version: url.searchParams.get('version'),
              from: num('from'),
              to: num('to'),
            },
            {
              sort: sort === 'duration' || sort === 'rounds' ? sort : 'ended',
              dir: dir === 'asc' ? 'asc' : 'desc',
              page: num('page') ?? 1,
              pageSize: num('pageSize') ?? 25,
              endReason: url.searchParams.get('endReason'),
              seat: seat === 'bot' || seat === 'human' ? seat : null,
            },
          ),
        );
        return true;
      }

      const analyticsMatch = pathname.match(/^\/api\/admin\/analytics\/matches\/([^/]+)$/);
      if (analyticsMatch) {
        if (req.method !== 'GET') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return true;
        }
        let id: string;
        try {
          id = decodeURIComponent(analyticsMatch[1]!);
        } catch {
          sendJson(res, 400, { error: 'Bad request' });
          return true;
        }
        const detail = getAnalyticsMatchDetail(db, id);
        if (!detail) {
          sendJson(res, 404, { error: 'Match not found' });
          return true;
        }
        sendJson(res, 200, detail);
        return true;
      }

      if (pathname === '/api/admin/bug-reports') {
        if (req.method !== 'GET') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return true;
        }
        sendJson(res, 200, { reports: listAllBugReports(db) });
        return true;
      }
      const reportStatusMatch = pathname.match(/^\/api\/admin\/bug-reports\/(\d+)\/status$/);
      if (reportStatusMatch) {
        if (req.method !== 'POST') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return true;
        }
        if (!sameOrigin(req, publicBaseURL)) {
          sendJson(res, 403, { error: 'Cross-origin request rejected' });
          return true;
        }
        let raw: unknown;
        try {
          const body = await readBody(req, 16 * 1024);
          raw = JSON.parse(body.toString('utf8')) as unknown;
        } catch {
          sendJson(res, 400, { error: 'Invalid status payload.' });
          return true;
        }
        const status = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>).status : undefined;
        if (!isBugReportStatus(status)) {
          sendJson(res, 400, { error: 'Invalid status.' });
          return true;
        }
        const result = updateBugReportStatus(db, Number(reportStatusMatch[1]), status);
        if (!result.ok) {
          sendJson(res, 404, { error: result.error });
          return true;
        }
        sendJson(res, 200, { ok: true, status });
        return true;
      }
      const reportDeleteMatch = pathname.match(/^\/api\/admin\/bug-reports\/(\d+)$/);
      if (reportDeleteMatch) {
        if (req.method !== 'DELETE') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return true;
        }
        if (!sameOrigin(req, publicBaseURL)) {
          sendJson(res, 403, { error: 'Cross-origin request rejected' });
          return true;
        }
        if (!deleteBugReport(db, Number(reportDeleteMatch[1]))) {
          sendJson(res, 404, { error: 'Bug report not found.' });
          return true;
        }
        sendJson(res, 200, { ok: true });
        return true;
      }
      if (pathname.startsWith('/api/admin/bug-reports/')) {
        sendJson(res, 404, { error: 'Not found' });
        return true;
      }

      const rest = pathname.slice('/api/admin/users/'.length);
      const clearMatch = rest.match(/^([^/]+)\/clear-avatar$/);
      const deleteMatch = rest.match(/^([^/]+)$/);
      if (clearMatch) {
        if (req.method !== 'POST') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return true;
        }
        if (!sameOrigin(req, publicBaseURL)) {
          sendJson(res, 403, { error: 'Cross-origin request rejected' });
          return true;
        }
        let userId: string;
        try {
          userId = decodeURIComponent(clearMatch[1]!);
        } catch {
          sendJson(res, 400, { error: 'Bad request' });
          return true;
        }
        if (isBotUserId(userId)) {
          sendJson(res, 404, { error: 'User not found' });
          return true;
        }
        sendJson(res, 200, { ok: true, cleared: clearAvatar(db, userId) });
        return true;
      }
      if (deleteMatch) {
        if (req.method !== 'DELETE') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return true;
        }
        if (!sameOrigin(req, publicBaseURL)) {
          sendJson(res, 403, { error: 'Cross-origin request rejected' });
          return true;
        }
        let userId: string;
        try {
          userId = decodeURIComponent(deleteMatch[1]!);
        } catch {
          sendJson(res, 400, { error: 'Bad request' });
          return true;
        }
        if (isBotUserId(userId)) {
          sendJson(res, 400, { error: 'Cannot delete a bot account.' });
          return true;
        }
        if (userId === session.user.id) {
          sendJson(res, 400, { error: 'You cannot delete your own admin account here.' });
          return true;
        }
        rooms.purgeUser(userId);
        if (!deleteAccount(db, userId)) {
          sendJson(res, 404, { error: 'User not found' });
          return true;
        }
        sendJson(res, 200, { ok: true });
        return true;
      }
      sendJson(res, 404, { error: 'Not found' });
      return true;
    }

    if (pathname === '/api/me') {
      if (req.method !== 'GET') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return true;
      }
      const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
      if (!session?.user) {
        sendJson(res, 401, { error: 'Not signed in' });
        return true;
      }
      ensureAdmin(db);
      const modeStats = getUserModeStats(db, session.user.id);
      sendJson(res, 200, {
        user: { id: session.user.id, name: session.user.name, email: session.user.email },
        stats: getUserStats(db, session.user.id),
        modeStats: modeStats.modes,
        classStats: getUserClassStats(db, session.user.id),
        activeClass: getActiveClass(db, session.user.id),
        avatarUrl: avatarUrlFor(db, session.user.id),
        isAdmin: isAdmin(db, session.user.id),
      });
      return true;
    }

    if (pathname === '/api/season') {
      if (req.method !== 'GET') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return true;
      }
      const season = currentSeason();
      ensureSeason(db, season);
      const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
      sendJson(res, 200, { season, current: session?.user ? season.id : null } satisfies SeasonPayload);
      return true;
    }

    const ratingMatch = pathname.match(/^\/api\/rating\/([^/]+)$/);
    if (ratingMatch) {
      if (req.method !== 'GET') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return true;
      }
      let username: string;
      try {
        username = decodeURIComponent(ratingMatch[1]!);
      } catch {
        sendJson(res, 400, { error: 'Bad request' });
        return true;
      }
      const player = findUserByName(db, username);
      if (!player || isBotUserId(player.id)) {
        sendJson(res, 404, { error: 'Player not found' });
        return true;
      }
      const season = currentSeason();
      ensureSeason(db, season);
      sendJson(res, 200, toRatingPayload(db, player, season));
      return true;
    }

    if (pathname === '/api/players') {
      if (req.method !== 'GET') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return true;
      }
      const query = (url.searchParams.get('q') ?? '').trim().slice(0, 64);
      if (!query) {
        sendJson(res, 200, { players: [] } satisfies PlayerSearchPayload);
        return true;
      }
      const season = currentSeason();
      ensureSeason(db, season);
      const rows = db
        .prepare(
          `SELECT id, name FROM user
           WHERE id != ? AND id != ? AND name LIKE ? ESCAPE '\\'
           ORDER BY name COLLATE NOCASE ASC
           LIMIT ?`,
        )
        .all(
          BOT_USER_ID,
          BOT_EASY_USER_ID,
          `${escapeLikePattern(query)}%`,
          PLAYER_SEARCH_LIMIT,
        ) as unknown as NamedUser[];
      sendJson(res, 200, { players: rows.map(row => toPlayerSearchEntry(db, row, season)) } satisfies PlayerSearchPayload);
      return true;
    }

    const playerMatch = pathname.match(/^\/api\/players\/([^/]+)$/);
    if (playerMatch) {
      if (req.method !== 'GET') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return true;
      }
      let username: string;
      try {
        username = decodeURIComponent(playerMatch[1]!);
      } catch {
        sendJson(res, 400, { error: 'Bad request' });
        return true;
      }
      const player = findUserByName(db, username);
      if (!player || isBotUserId(player.id)) {
        sendJson(res, 404, { error: 'Player not found' });
        return true;
      }
      const season = currentSeason();
      ensureSeason(db, season);
      const classStats = getUserClassStats(db, player.id);
      sendJson(res, 200, {
        userId: player.id,
        username: player.name,
        avatarUrl: avatarUrlFor(db, player.id),
        favoriteClass: classStats[0]?.classId ?? getActiveClass(db, player.id),
        rating: toRatingPayload(db, player, season),
        badges: getSeasonBadges(db, player.id),
        stats: toProfileStats(db, player.id),
        classes: classStats.map(row => ({
          classId: row.classId,
          gamesPlayed: row.gamesPlayed,
          wins: row.wins,
          losses: row.gamesPlayed - row.wins,
        })),
        decks: listPublicDecks(db, player.id).map(toDeckSummary),
        history: listMatchHistory(db, player.id),
      } satisfies PlayerProfilePayload);
      return true;
    }

    if (pathname === '/api/decks' || pathname.startsWith('/api/decks/')) {
      const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
      if (!session?.user) {
        sendJson(res, 401, { error: 'Not signed in' });
        return true;
      }
      const userId = session.user.id;
      const readJson = async (limit: number): Promise<unknown | undefined> => {
        try {
          const body = await readBody(req, limit);
          return JSON.parse(body.toString('utf8')) as unknown;
        } catch {
          return undefined;
        }
      };

      if (pathname === '/api/decks') {
        if (req.method === 'GET') {
          sendJson(res, 200, getDecksPayload(db, userId));
          return true;
        }
        if (req.method !== 'POST') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return true;
        }
        if (!sameOrigin(req, publicBaseURL)) {
          sendJson(res, 403, { error: 'Cross-origin request rejected' });
          return true;
        }
        if (rejectWhenQueued(res, userId)) return true;
        const raw = await readJson(DECK_BODY_LIMIT_BYTES);
        if (raw === undefined) {
          sendJson(res, 400, { error: 'Invalid deck payload.' });
          return true;
        }
        const parsed = parseDeckWrite(raw);
        if (!parsed.ok) {
          sendJson(res, 400, { errors: parsed.errors });
          return true;
        }
        const result = createDeck(db, userId, parsed.input);
        if (!result.ok) {
          sendJson(res, 400, { errors: result.errors });
          return true;
        }
        sendJson(res, 200, { ok: true, deck: toDeckSummary(result.deck) });
        return true;
      }

      if (pathname === '/api/decks/encode' || pathname === '/api/decks/decode') {
        if (req.method !== 'POST') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return true;
        }
        if (!sameOrigin(req, publicBaseURL)) {
          sendJson(res, 403, { error: 'Cross-origin request rejected' });
          return true;
        }
        const raw = await readJson(DECK_BODY_LIMIT_BYTES);
        if (raw === undefined) {
          sendJson(res, 400, { error: 'Invalid deck payload.' });
          return true;
        }
        if (pathname === '/api/decks/encode') {
          const parsed = parseDeckWrite(raw);
          if (!parsed.ok) {
            sendJson(res, 400, { errors: parsed.errors });
            return true;
          }
          sendJson(res, 200, { code: encodeDeckCode(parsed.input.classId, parsed.input.cards) });
          return true;
        }
        const code = typeof raw === 'object' && raw !== null ? (raw as { code?: unknown }).code : undefined;
        if (typeof code !== 'string' || code.trim() === '') {
          sendJson(res, 400, { error: 'Deck code required.' });
          return true;
        }
        const decoded = decodeDeckCode(code.trim());
        if (!decoded.ok) {
          sendJson(res, 400, { errors: decoded.errors });
          return true;
        }
        sendJson(res, 200, { classId: decoded.classId, cards: decoded.cards });
        return true;
      }

      if (pathname === '/api/decks/active') {
        if (req.method !== 'POST') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return true;
        }
        if (!sameOrigin(req, publicBaseURL)) {
          sendJson(res, 403, { error: 'Cross-origin request rejected' });
          return true;
        }
        if (rejectWhenQueued(res, userId)) return true;
        const raw = await readJson(16 * 1024);
        const deckId = typeof raw === 'object' && raw !== null ? (raw as { deckId?: unknown }).deckId : undefined;
        if (deckId !== null && typeof deckId !== 'string') {
          sendJson(res, 400, { error: 'deckId must be a deck id or null.' });
          return true;
        }
        if (!setActiveDeck(db, userId, deckId)) {
          sendJson(res, 404, { error: 'Deck not found.' });
          return true;
        }
        sendJson(res, 200, { ok: true, activeDeckId: deckId });
        return true;
      }

      const deckMatch = pathname.match(/^\/api\/decks\/([^/]+)$/);
      if (deckMatch) {
        let deckId: string;
        try {
          deckId = decodeURIComponent(deckMatch[1]!);
        } catch {
          sendJson(res, 400, { error: 'Bad request' });
          return true;
        }
        if (req.method === 'GET') {
          const deck = getDeck(db, userId, deckId);
          if (!deck) {
            sendJson(res, 404, { error: 'Deck not found.' });
            return true;
          }
          sendJson(res, 200, { deck: toDeckSummary(deck) });
          return true;
        }
        if (req.method !== 'PUT' && req.method !== 'PATCH' && req.method !== 'DELETE') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return true;
        }
        if (!sameOrigin(req, publicBaseURL)) {
          sendJson(res, 403, { error: 'Cross-origin request rejected' });
          return true;
        }
        if (rejectWhenQueued(res, userId)) return true;
        if (req.method === 'DELETE') {
          if (!deleteDeck(db, userId, deckId)) {
            sendJson(res, 404, { error: 'Deck not found.' });
            return true;
          }
          sendJson(res, 200, { ok: true });
          return true;
        }
        if (req.method === 'PATCH') {
          const raw = await readJson(16 * 1024);
          if (raw === undefined) {
            sendJson(res, 400, { error: 'Invalid deck payload.' });
            return true;
          }
          const parsed = parseDeckVisibility(raw);
          if (!parsed.ok) {
            sendJson(res, 400, { errors: parsed.errors });
            return true;
          }
          const result = updateDeckVisibility(db, userId, deckId, parsed.isPublic);
          if (!result.ok) {
            sendJson(res, 404, { errors: result.errors });
            return true;
          }
          sendJson(res, 200, { ok: true, deck: toDeckSummary(result.deck) });
          return true;
        }
        const raw = await readJson(DECK_BODY_LIMIT_BYTES);
        if (raw === undefined) {
          sendJson(res, 400, { error: 'Invalid deck payload.' });
          return true;
        }
        const parsed = parseDeckWrite(raw);
        if (!parsed.ok) {
          sendJson(res, 400, { errors: parsed.errors });
          return true;
        }
        const result = updateDeck(db, userId, deckId, parsed.input);
        if (!result.ok) {
          const notFound = result.errors.some(error => error.code === 'notFound');
          sendJson(res, notFound ? 404 : 400, { errors: result.errors });
          return true;
        }
        sendJson(res, 200, { ok: true, deck: toDeckSummary(result.deck) });
        return true;
      }

      sendJson(res, 404, { error: 'Not found' });
      return true;
    }

    if (pathname === '/api/daily') {
      if (req.method !== 'GET') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return true;
      }
      const date = utcDateKey(Date.now());
      const config = getDailyConfig(date);
      const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
      const best = session?.user
        ? getDailyBest(db, session.user.id, date)
        : { bestScore: null, attempts: 0 };
      sendJson(res, 200, {
        date,
        seed: config.seed,
        classes: config.classes,
        bestScore: best.bestScore,
        attempts: best.attempts,
      } satisfies DailyPayload);
      return true;
    }

    const replayMatch = pathname.match(/^\/api\/replays\/([^/]+)$/);
    if (replayMatch) {
      if (req.method !== 'GET') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return true;
      }
      let matchId: string;
      try {
        matchId = decodeURIComponent(replayMatch[1]!);
      } catch {
        sendJson(res, 400, { error: 'Bad request' });
        return true;
      }
      const replay = matchId.length > 0 && matchId.length <= 128 ? getReplay(db, matchId) : null;
      if (!replay) {
        sendJson(res, 404, { error: 'Replay not found' });
        return true;
      }
      sendJson(res, 200, replay);
      return true;
    }

    if (pathname === '/api/matches') {
      if (req.method !== 'GET') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return true;
      }
      const userParam = url.searchParams.get('user');
      let playerId: string;
      if (userParam) {
        const player = findUserByName(db, userParam);
        if (!player || isBotUserId(player.id)) {
          sendJson(res, 404, { error: 'Player not found' });
          return true;
        }
        playerId = player.id;
      } else {
        const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
        if (!session?.user) {
          sendJson(res, 401, { error: 'Not signed in' });
          return true;
        }
        playerId = session.user.id;
      }
      sendJson(res, 200, { matches: listMatchHistory(db, playerId) } satisfies MatchHistoryPayload);
      return true;
    }

    if (pathname === '/api/leaderboard') {
      if (req.method !== 'GET') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return true;
      }
      const typeParam = url.searchParams.get('type');
      if (typeParam !== null) {
        if (!isLeaderboardType(typeParam)) {
          sendJson(res, 400, { error: 'Unknown leaderboard type' });
          return true;
        }
        const season = currentSeason();
        if (typeParam === 'rating') {
          ensureSeason(db, season);
          const entries: LeaderboardEntry[] = getRatingLeaderboard(db, season.id, 50).map(row => ({
            rank: row.rank,
            userId: row.userId,
            username: row.name,
            avatarUrl: avatarUrlFor(db, row.userId),
            value: row.rating,
            gamesPlayed: row.games,
            season: season.id,
          }));
          sendJson(res, 200, { type: typeParam, mode: null, season: season.id, entries } satisfies LeaderboardPayload);
          return true;
        }
        if (typeParam === 'wins') {
          const modeParam = url.searchParams.get('mode') ?? 'duels';
          if (!isGameMode(modeParam)) {
            sendJson(res, 400, { error: 'Unknown game mode' });
            return true;
          }
          const entries: LeaderboardEntry[] = getLeaderboard(db, modeParam, 50).map(row => ({
            rank: row.rank,
            userId: row.userId,
            username: row.name,
            avatarUrl: avatarUrlForVersion(row.userId, row.avatarVersion),
            value: row.value,
            gamesPlayed: row.gamesPlayed,
            season: null,
          }));
          sendJson(res, 200, { type: typeParam, mode: modeParam, season: null, entries } satisfies LeaderboardPayload);
          return true;
        }
        const date = utcDateKey(Date.now());
        const entries: LeaderboardEntry[] = getDailyBoard(db, date).map(row => ({
          rank: row.rank,
          userId: row.userId,
          username: row.name,
          avatarUrl: avatarUrlForVersion(row.userId, row.avatarVersion),
          value: row.score,
          gamesPlayed: row.attempts,
          season: null,
        }));
        sendJson(res, 200, { type: typeParam, mode: null, season: null, entries } satisfies LeaderboardPayload);
        return true;
      }

      const metric = url.searchParams.get('metric') ?? 'wins';
      if (!isLeaderboardMetric(metric)) {
        sendJson(res, 400, { error: 'Unknown leaderboard metric. Only wins are ranked.' });
        return true;
      }
      const modeParam = url.searchParams.get('mode') ?? 'duels';
      if (!isGameMode(modeParam)) {
        sendJson(res, 400, { error: 'Unknown game mode' });
        return true;
      }
      const rows = getLeaderboard(db, modeParam, 50);
      sendJson(res, 200, {
        metric,
        mode: modeParam,
        modes: GAME_MODES,
        entries: rows.map(row => ({
          rank: row.rank,
          userId: row.userId,
          name: row.name,
          avatarUrl: avatarUrlForVersion(row.userId, row.avatarVersion),
          value: row.value,
          gamesPlayed: row.gamesPlayed,
          wins: row.wins,
          damageDealt: row.damageDealt,
          damageBlocked: row.damageBlocked,
        })),
      });
      return true;
    }

    if (pathname === '/api/survey/status') {
      if (req.method !== 'GET') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return true;
      }
      const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
      if (!session?.user) {
        sendJson(res, 401, { error: 'Not signed in' });
        return true;
      }
      sendJson(res, 200, getSurveyStatus(db, session.user.id));
      return true;
    }

    if (pathname === '/api/survey/skip' || pathname === '/api/survey/response') {
      const isResponse = pathname === '/api/survey/response';
      if (req.method !== 'POST' && !(isResponse && req.method === 'DELETE')) {
        sendJson(res, 405, { error: 'Method not allowed' });
        return true;
      }
      if (!sameOrigin(req, publicBaseURL)) {
        sendJson(res, 403, { error: 'Cross-origin request rejected' });
        return true;
      }
      const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
      if (!session?.user) {
        sendJson(res, 401, { error: 'Not signed in' });
        return true;
      }
      if (enforceRateLimit(res, surveyLimiter, session.user.id)) return true;
      if (pathname === '/api/survey/skip') {
        const result = skipSurvey(db, session.user.id);
        if (!result.ok) {
          sendJson(res, 400, { error: result.error });
          return true;
        }
        sendJson(res, 200, { ok: true });
        return true;
      }
      if (req.method === 'DELETE') {
        // Withdrawing consent removes the stored answers entirely.
        const result = db.prepare('DELETE FROM user_survey WHERE user_id = ?').run(session.user.id);
        sendJson(res, 200, { ok: true, deleted: Number(result.changes) > 0 });
        return true;
      }
      let raw: unknown;
      try {
        const body = await readBody(req, 64 * 1024);
        raw = JSON.parse(body.toString('utf8')) as unknown;
      } catch {
        sendJson(res, 400, { error: 'Invalid survey payload.' });
        return true;
      }
      const parsed = parseSurveyAnswers(raw);
      if (!parsed.ok) {
        sendJson(res, 400, { error: parsed.error });
        return true;
      }
      const result = submitSurvey(db, session.user.id, parsed.answers);
      if (!result.ok) {
        sendJson(res, 400, { error: result.error });
        return true;
      }
      sendJson(res, 200, { ok: true });
      return true;
    }

    if (pathname === '/api/card-ideas' || pathname.startsWith('/api/card-ideas/')) {

      if (pathname === '/api/card-ideas') {
        if (req.method === 'GET') {
          const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
          const voterKey = session?.user ? `user:${session.user.id}` : null;
          sendJson(res, 200, { ideas: listCardIdeas(db, voterKey, session?.user?.id ?? null) });
          return true;
        }
        if (req.method !== 'POST') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return true;
        }
        if (!sameOrigin(req, publicBaseURL)) {
          sendJson(res, 403, { error: 'Cross-origin request rejected' });
          return true;
        }
        const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
        if (!session?.user) {
          sendJson(res, 401, { error: 'Sign in to submit a card idea.' });
          return true;
        }
        if (enforceRateLimit(res, ideaCreateLimiter, session.user.id)) return true;
        let raw: unknown;
        try {
          const body = await readBody(req, IDEA_BODY_LIMIT_BYTES);
          raw = JSON.parse(body.toString('utf8')) as unknown;
        } catch {
          sendJson(res, 400, { error: 'Invalid card idea.' });
          return true;
        }
        const parsed = parseCardIdea(raw);
        if (!parsed.ok) {
          sendJson(res, 400, { error: parsed.error });
          return true;
        }
        const id = saveCardIdea(db, session.user.id, parsed.idea);
        sendJson(res, 200, { ok: true, id });
        return true;
      }

      const voteMatch = pathname.match(/^\/api\/card-ideas\/(\d+)\/vote$/);
      if (voteMatch) {
        if (req.method !== 'POST') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return true;
        }
        if (!sameOrigin(req, publicBaseURL)) {
          sendJson(res, 403, { error: 'Cross-origin request rejected' });
          return true;
        }
        const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
        if (!session?.user) {
          sendJson(res, 401, { error: 'Sign in to vote.' });
          return true;
        }
        if (enforceRateLimit(res, ideaVoteLimiter, session.user.id)) return true;
        let raw: unknown;
        try {
          const body = await readBody(req, 16 * 1024);
          raw = JSON.parse(body.toString('utf8')) as unknown;
        } catch {
          sendJson(res, 400, { error: 'Invalid vote.' });
          return true;
        }
        const payload = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
        const value = payload.value;
        if (value !== -1 && value !== 0 && value !== 1) {
          sendJson(res, 400, { error: 'Invalid vote.' });
          return true;
        }
        const result = voteCardIdea(db, Number(voteMatch[1]), `user:${session.user.id}`, value);
        if (!result.ok) {
          sendJson(res, 404, { error: result.error });
          return true;
        }
        sendJson(res, 200, { ok: true, score: result.score, myVote: result.myVote });
        return true;
      }

      const deleteMatch = pathname.match(/^\/api\/card-ideas\/(\d+)$/);
      if (deleteMatch) {
        if (req.method !== 'DELETE') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return true;
        }
        if (!sameOrigin(req, publicBaseURL)) {
          sendJson(res, 403, { error: 'Cross-origin request rejected' });
          return true;
        }
        const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
        if (!session?.user) {
          sendJson(res, 401, { error: 'Sign in to delete an idea.' });
          return true;
        }
        if (enforceRateLimit(res, ideaDeleteLimiter, session.user.id)) return true;
        ensureAdmin(db);
        const result = deleteCardIdea(db, Number(deleteMatch[1]), session.user.id, isAdmin(db, session.user.id));
        if (!result.ok) {
          sendJson(res, result.status, { error: result.error });
          return true;
        }
        sendJson(res, 200, { ok: true });
        return true;
      }

      sendJson(res, 404, { error: 'Not found' });
      return true;
    }

    if (pathname === '/api/bug-reports') {
      if (req.method !== 'GET' && req.method !== 'POST') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return true;
      }
      if (req.method === 'POST' && !sameOrigin(req, publicBaseURL)) {
        sendJson(res, 403, { error: 'Cross-origin request rejected' });
        return true;
      }
      const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
      if (!session?.user) {
        sendJson(res, 401, { error: req.method === 'POST' ? 'Sign in to report a bug.' : 'Not signed in' });
        return true;
      }
      if (req.method === 'GET') {
        sendJson(res, 200, { reports: listUserBugReports(db, session.user.id) });
        return true;
      }
      if (enforceRateLimit(res, bugReportLimiter, session.user.id)) return true;
      let raw: unknown;
      try {
        const body = await readBody(req, 16 * 1024);
        raw = JSON.parse(body.toString('utf8')) as unknown;
      } catch {
        sendJson(res, 400, { error: 'Invalid bug report.' });
        return true;
      }
      const parsed = parseBugReport(raw);
      if (!parsed.ok) {
        sendJson(res, 400, { error: parsed.error });
        return true;
      }
      const id = createBugReport(db, session.user.id, parsed.body);
      sendJson(res, 200, { ok: true, id });
      return true;
    }

    if (pathname.startsWith('/api/admin/card-ideas/')) {
      ensureAdmin(db);
      const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
      if (!session?.user) {
        sendJson(res, 401, { error: 'Not signed in' });
        return true;
      }
      if (!isAdmin(db, session.user.id)) {
        sendJson(res, 403, { error: 'Admin access required' });
        return true;
      }
      const match = pathname.match(/^\/api\/admin\/card-ideas\/(\d+)\/status$/);
      if (!match) {
        sendJson(res, 404, { error: 'Not found' });
        return true;
      }
      if (req.method !== 'POST') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return true;
      }
      if (!sameOrigin(req, publicBaseURL)) {
        sendJson(res, 403, { error: 'Cross-origin request rejected' });
        return true;
      }
      let raw: unknown;
      try {
        const body = await readBody(req, 16 * 1024);
        raw = JSON.parse(body.toString('utf8')) as unknown;
      } catch {
        sendJson(res, 400, { error: 'Invalid status payload.' });
        return true;
      }
      const status = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>).status : undefined;
      if (!isIdeaStatus(status)) {
        sendJson(res, 400, { error: 'Invalid status.' });
        return true;
      }
      const result = updateCardIdeaStatus(db, Number(match[1]), status);
      if (!result.ok) {
        sendJson(res, 404, { error: result.error });
        return true;
      }
      sendJson(res, 200, { ok: true, status });
      return true;
    }

    if (pathname === '/api/account/export' || pathname === '/api/account') {
      const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
      if (!session?.user) {
        sendJson(res, 401, { error: 'Not signed in' });
        return true;
      }
      if (pathname === '/api/account/export') {
        if (req.method !== 'GET') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return true;
        }
        if (enforceRateLimit(res, accountExportLimiter, session.user.id)) return true;
        const data = exportAccount(db, session.user.id, rooms.activeMatchExportFor(session.user.id));
        if (!data) {
          sendJson(res, 404, { error: 'Account not found' });
          return true;
        }
        const payload = JSON.stringify(data, null, 2);
        res.writeHead(200, {
          'content-type': 'application/json; charset=utf-8',
          'content-length': Buffer.byteLength(payload),
          'content-disposition': 'attachment; filename="cardlash-account.json"',
          'cache-control': 'no-store',
        });
        res.end(payload);
        return true;
      }
      if (req.method !== 'DELETE') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return true;
      }
      if (!sameOrigin(req, publicBaseURL)) {
        sendJson(res, 403, { error: 'Cross-origin request rejected' });
        return true;
      }
      if (enforceRateLimit(res, accountDeleteLimiter, session.user.id)) return true;
      rooms.purgeUser(session.user.id);
      if (!deleteAccount(db, session.user.id)) {
        sendJson(res, 404, { error: 'Account not found' });
        return true;
      }
      sendJson(res, 200, { ok: true });
      return true;
    }

    if (pathname === '/api/profile/class') {
      if (req.method !== 'PUT') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return true;
      }
      const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
      if (!session?.user) {
        sendJson(res, 401, { error: 'Not signed in' });
        return true;
      }
      if (!sameOrigin(req, publicBaseURL)) {
        sendJson(res, 403, { error: 'Cross-origin request rejected' });
        return true;
      }
      if (rejectWhenQueued(res, session.user.id)) return true;
      let raw: unknown;
      try {
        const body = await readBody(req, 4096);
        raw = JSON.parse(body.toString('utf8'));
      } catch {
        sendJson(res, 400, { error: 'Invalid JSON body' });
        return true;
      }
      const classId = (raw as { classId?: unknown } | null)?.classId;
      if (!isClassId(classId)) {
        sendJson(res, 400, { error: 'Unknown class' });
        return true;
      }
      setActiveClass(db, session.user.id, classId);
      sendJson(res, 200, { classId });
      return true;
    }

    if (pathname === '/api/profile/avatar') {
      await handleAvatarUpload(req, res);
      return true;
    }

    if (pathname.startsWith('/api/avatar/')) {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return true;
      }
      let userId: string;
      try {
        userId = decodeURIComponent(pathname.slice('/api/avatar/'.length));
      } catch {
        sendJson(res, 400, { error: 'Bad request' });
        return true;
      }
      if (!userId || userId.length > 128) {
        sendJson(res, 404, { error: 'Not found' });
        return true;
      }
      const avatar = getAvatar(db, userId);
      if (!avatar) {
        sendJson(res, 404, { error: 'Not found' });
        return true;
      }
      const data = Buffer.from(avatar.data);
      res.writeHead(200, {
        'content-type': 'image/webp',
        'content-length': data.length,
        'cache-control': url.searchParams.has('v') ? 'public, max-age=31536000, immutable' : 'no-cache',
        'content-security-policy': "default-src 'none'; sandbox",
        'cross-origin-resource-policy': 'same-origin',
      });
      if (req.method === 'HEAD') res.end();
      else res.end(data);
      return true;
    }

    sendJson(res, 404, { error: 'Not found' });
    return true;
  };

  const forceHttps = options.forceHttps ?? process.env.FORCE_HTTPS === '1';
  const server = createServer((req, res) => {
    setSecurityHeaders(res);
    let url: URL;
    try {
      url = new URL(req.url ?? '/', 'http://localhost');
    } catch {
      sendJson(res, 400, { error: 'Bad request' });
      return;
    }
    const forwardedProto = firstHeader(req, 'x-forwarded-proto');
    const secure = forwardedProto === 'https';
    if (!secure && url.pathname !== '/healthz' && (forwardedProto === 'http' || forceHttps)) {
      const host = requestHost(req);
      if (host) {
        res.writeHead(301, { location: `https://${host}${req.url ?? '/'}` });
        res.end();
        return;
      }
    }
    if (url.pathname === '/healthz') {
      res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' });
      res.end('ok');
      return;
    }
    if (url.pathname === '/api/auth' || url.pathname.startsWith('/api/auth/')) {
      void ready
        .then(async () => {
          if (QUEUE_LOCKED_AUTH_PATHS.has(url.pathname)) {
            const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
            if (session?.user && rooms.isQueued(session.user.id)) {
              sendJson(res, 409, { error: QUEUE_LOCK_MESSAGE });
              return;
            }
            // Display names identify accounts, so a rename must not take
            // another account's name. The body is replayed for Better Auth.
            if (url.pathname === '/api/auth/update-user' && session?.user) {
              let body: unknown;
              try {
                body = await peekJsonBody(req, 16 * 1024);
              } catch {
                sendJson(res, 400, { error: 'Invalid request body' });
                return;
              }
              const name = typeof body === 'object' && body !== null ? (body as { name?: unknown }).name : undefined;
              if (typeof name === 'string' && name !== '' && isUsernameTaken(db, name, session.user.id)) {
                sendJson(res, 409, { error: USERNAME_TAKEN_MESSAGE });
                return;
              }
            }
          }
          toNodeHandler(auth)(req, res);
        })
        .catch(() => {
          if (!res.headersSent) sendJson(res, 500, { error: 'Auth unavailable' });
        });
      return;
    }
    if (url.pathname.startsWith('/api/')) {
      void handleApi(req, res, url).catch(err => {
        console.error('API error:', err);
        if (!res.headersSent) sendJson(res, 500, { error: 'Server error' });
        else res.end();
      });
      return;
    }
    serveStatic(staticDir, req, res);
  });

  server.on('upgrade', (req, socket, head) => {
    let pathname = '';
    try {
      pathname = new URL(req.url ?? '/', 'http://localhost').pathname;
    } catch {
      // fall through to reject
    }
    if (pathname !== '/ws') {
      socket.write('HTTP/1.1 404 Not Found\r\nConnection: close\r\n\r\n');
      socket.destroy();
      return;
    }
    // Browsers always send Origin on WebSocket handshakes; reject foreign
    // origins. Non-browser clients that omit Origin are still accepted.
    if (req.headers.origin !== undefined) {
      let originOk = false;
      try {
        const originHost = new URL(req.headers.origin).host.toLowerCase();
        originOk = allowedOriginHosts(req, publicBaseURL).has(originHost);
      } catch {
        originOk = false;
      }
      if (!originOk) {
        socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
        socket.destroy();
        return;
      }
    }
    void (async () => {
      await ready.catch(() => undefined);
      let user: { id: string; name: string } | null = null;
      try {
        const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
        if (session?.user) user = { id: session.user.id, name: session.user.name };
      } catch {
        // treat as guest
      }
      if (socket.destroyed) return;
      try {
        wss.handleUpgrade(req, socket, head, ws => {
          rooms.connect(ws, user);
        });
      } catch {
        socket.destroy();
      }
    })();
  });

  return {
    server,
    rooms,
    auth,
    db,
    ready,
    close(): Promise<void> {
      clearInterval(pruneTimer);
      rooms.dispose();
      for (const client of wss.clients) {
        try {
          client.terminate();
        } catch {
          // already gone
        }
      }
      return new Promise(resolveClose => {
        wss.close(() => {
          const finish = () => {
            void ready
              .catch(() => undefined)
              .then(() => {
                try {
                  db.close();
                } catch {
                  // already closed
                }
                resolveClose();
              });
          };
          if (!server.listening) {
            finish();
            return;
          }
          server.close(() => finish());
          server.closeAllConnections();
        });
      });
    },
  };
}
