import { createReadStream, statSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { extname, normalize, resolve, sep } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';

import { fromNodeHeaders, toNodeHandler } from 'better-auth/node';
import { getMigrations } from 'better-auth/db/migration';
import sharp from 'sharp';
import { WebSocketServer } from 'ws';

import { createAuth, type Auth } from './auth';
import { deleteAccount, exportAccount } from './account';
import { clearAvatar, ensureAdmin, getAdminOverview, isAdmin } from './admin';
import { ensureBotUser, isBotUserId } from './bot';
import { getRuleset, openDatabase, setRuleset } from './db';
import { deleteCardIdea, isIdeaStatus, listCardIdeas, parseCardIdea, saveCardIdea, updateCardIdeaStatus, voteCardIdea } from './ideas';
import { getLegalConfig } from './legal';
import {
  getAnalyticsExport,
  getAnalyticsMatchDetail,
  getAnalyticsOptions,
  getAnalyticsSummary,
  insertAnalyticsDraftPick,
  insertAnalyticsMatch,
  listAnalyticsMatches,
} from './analytics';
import { getMeta } from './meta';
import { SlidingWindowRateLimiter } from './rateLimit';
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
  getUserRulesetStats,
  getUserStats,
  getWinsRank,
  isGameMode,
  isLeaderboardMetric,
  recordMatch,
  recordSeatHistory,
  saveAvatar,
  setActiveClass,
} from './stats';
import { getSurveyStatus, parseSurveyAnswers, skipSurvey, submitSurvey } from './survey';
import { isClassId } from '../shared/classes';
import { isRulesetId, RULESETS } from '../shared/types';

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
const HOUR_MS = 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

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

/** Build the HTTP + WebSocket server without binding a port (tests call listen on port 0). */
export function createAppServer(options: AppServerOptions = {}): CardlashServer {
  const staticDir = options.staticDir ?? resolve(process.cwd(), 'dist/client');
  const dataDir =
    options.dataDir ?? (process.env.NODE_ENV === 'test' ? ':memory:' : process.env.DATA_DIR ?? resolve(process.cwd(), 'data'));
  const { db, secret } = openDatabase(dataDir, options.authSecret);
  const publicBaseURL = options.baseURL ?? process.env.BETTER_AUTH_URL;
  const auth = createAuth(db, { secret, baseURL: publicBaseURL });
  const ready = (async () => {
    const migrations = await getMigrations(auth.options);
    await migrations.runMigrations();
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
    // Prune stale Better Auth rate-limit rows: they are keyed by client IP and
    // have no other retention mechanism.
    try {
      db.prepare('DELETE FROM rateLimit WHERE lastRequest < ?').run(Date.now() - 24 * 60 * 60 * 1000);
    } catch {
      // table absent on a fresh database before rate limiting is used
    }
    try {
      db.prepare('DELETE FROM verification WHERE expiresAt < ?').run(Date.now());
    } catch {
      // best effort
    }
  })();

  const rooms = new RoomManager({
    ...options,
    activeRuleset: () => getRuleset(db),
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
    playerRank: (userId, mode, ruleset) => getWinsRank(db, userId, mode, ruleset),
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
      pathname === '/api/admin/ruleset' ||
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
      if (pathname === '/api/admin/ruleset') {
        if (req.method === 'GET') {
          sendJson(res, 200, { ruleset: getRuleset(db) });
          return true;
        }
        if (req.method !== 'POST') {
          sendJson(res, 405, { error: 'Method not allowed' });
          return true;
        }
        const body = await readBody(req, 4096);
        let raw: unknown;
        try {
          raw = JSON.parse(body.toString('utf8'));
        } catch {
          sendJson(res, 400, { error: 'Invalid JSON' });
          return true;
        }
        const value = (raw as { ruleset?: unknown } | null)?.ruleset;
        if (value !== 'classic' && value !== 'experimental') {
          sendJson(res, 400, { error: 'ruleset must be classic or experimental' });
          return true;
        }
        setRuleset(db, value);
        sendJson(res, 200, { ruleset: value });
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

      if (pathname === '/api/admin/analytics' || pathname === '/api/admin/analytics/options') {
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
        if (pathname === '/api/admin/analytics/options') {
          sendJson(res, 200, getAnalyticsOptions(db));
          return true;
        }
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
        rulesetStats: getUserRulesetStats(db, session.user.id),
        classStats: getUserClassStats(db, session.user.id),
        activeClass: getActiveClass(db, session.user.id),
        avatarUrl: avatarUrlFor(db, session.user.id),
        isAdmin: isAdmin(db, session.user.id),
      });
      return true;
    }

    if (pathname === '/api/leaderboard') {
      if (req.method !== 'GET') {
        sendJson(res, 405, { error: 'Method not allowed' });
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
      const rulesetParam = url.searchParams.get('ruleset') ?? 'classic';
      if (!isRulesetId(rulesetParam)) {
        sendJson(res, 400, { error: 'Unknown ruleset' });
        return true;
      }
      const rows = getLeaderboard(db, modeParam, rulesetParam, 50);
      sendJson(res, 200, {
        metric,
        mode: modeParam,
        ruleset: rulesetParam,
        rulesets: RULESETS,
        modes: GAME_MODES,
        entries: rows.map(row => ({
          rank: row.rank,
          userId: row.userId,
          name: row.name,
          avatarUrl: row.avatarVersion == null ? null : `/api/avatar/${encodeURIComponent(row.userId)}?v=${row.avatarVersion}`,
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
        const data = exportAccount(db, session.user.id);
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
        .then(() => toNodeHandler(auth)(req, res))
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
