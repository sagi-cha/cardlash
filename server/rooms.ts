import { randomBytes, randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { WebSocket, type RawData } from 'ws';
import { MAX_NAME_LENGTH, RECONNECT_GRACE_MS, ROOM_CODE_LENGTH } from '../shared/cards';
import { CLASS_IDS, isClassId } from '../shared/classes';
import { applyAction, createDraftMatch, createMatch, timeoutMatch } from '../shared/engine';
import { draftConfig, draftOfferFor, draftPicksFor, type RoomDraft } from './draft';
import {
  DRAFT_CLASS_ROUND,
  DRAFT_ROUNDS,
  MODE_INFO,
  isGameMode,
} from '../shared/modes';
import { STANDARD_POOL } from '../shared/pools';
import { shuffleWithRng } from '../shared/rng';
import { anonymizeReplayState, parseReplayInitial, replayMatches } from '../shared/replayRunner';
import { redactEventsFor, toSnapshot } from '../shared/view';
import type { BotDifficulty, ClientMessage, DraftView, ErrorCode, QueueCounts, ServerMessage } from '../shared/protocol';
import type { ActiveMatchSummary, ClockSeconds, MatchDeckSummary, QueueJoinMessage } from '../shared/competitive';
import type { CardId, ClassId, GameAction, GameEvent, GameMode, GameState, PlayerIndex } from '../shared/types';
import { accumulateEvents, getActiveClass, type MatchRecord, type MatchStats } from './stats';
import { MatchAnalytics, type AnalyticsMatchInit, type AnalyticsMatchRecord, type StoredDraftPick } from './analytics';
import type { AnalyticsSeatType } from '../shared/analytics';
import { botPlan, botProfile } from './bot';
import { getDailyConfig, recordDailyAttempt, utcDateKey } from './daily';
import { expandDeckForMatch, getActiveDeck, validateDeck, type SavedDeck } from './decks';
import { MatchStore, MATCH_RECORD_VERSION, type MatchTrailEntry, type StoredDraft, type StoredMatch, type StoredSeat } from './matchStore';
import { getMeta } from './meta';
import { recordRankedMatch, type RatingChange } from './rating';
import { recordReplay, type ReplaySeatDescriptor } from './replays';
import {
  CLOCK_BROADCAST_MS,
  clockRemainingMs,
  clockStateFor,
  createMatchClock,
  expiredSeat,
  startMatchClock,
  stopMatchClock,
  type MatchClock,
} from './clock';
import {
  MatchQueue,
  canWiden,
  isQueueMode,
  isTimedClock,
  parseQueueModes,
  type QueueEntry,
  type QueuedMatch,
} from './queue';

export interface RoomManagerOptions {
  /** Turn timer override in ms. When omitted, each mode uses its own timer (Quick play 90s, Duels/Drafts 120s). */
  turnTimeMs?: number;
  /** How long a disconnected player has to reconnect before forfeiting (default 60s). */
  graceMs?: number;
  /** Match seed generator (injectable for tests). */
  seed?: () => number;
  /** Persist completed match stats (authenticated seats only). */
  recordMatch?: (records: readonly MatchRecord[]) => void;
  /** Anonymous gameplay analytics: one record per finished match (bot seats excluded from aggregates). */
  recordAnalytics?: (record: AnalyticsMatchRecord) => void;
  /** Anonymous draft pick: written as soon as a non-bot seat locks in its picks. */
  recordDraftPick?: (pick: StoredDraftPick) => void;
  /** Resolve a user's avatar URL for match snapshots. */
  avatarUrl?: (userId: string) => string | null;
  /** Resolve a user's wins total and wins-leaderboard placement for match snapshots. */
  playerRank?: (userId: string, mode: GameMode) => { rank: number; wins: number } | null;
  /** Remember the opening seat per account pair so repeat pairings can alternate it. */
  seatHistory?: {
    lastFirst(userA: string, userB: string): string | null;
    recordFirst(userA: string, userB: string, firstUserId: string): void;
  };
  /** Delay before the bot acts (default 500ms). */
  botDelayMs?: number;
  /** Elo lookup for ranked matchmaking (defaults to 1000). */
  playerRating?: (userId: string) => number | null;
  /** Matchmaking randomness (injectable for tests). */
  queueRandom?: () => number;
  /**
   * Database for live-match persistence and the competitive record hooks
   * (daily attempts, replays, ratings, saved decks). Without it the room
   * manager runs in memory only.
   */
  db?: DatabaseSync;
}

const ROOM_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CLEANUP_EXTRA_MS = 10_000;
/** Backstop for restored turn-timer matches: a day without a single write means nothing to resume. */
const MAX_UNCLOCKED_MATCH_AGE_MS = 24 * 60 * 60 * 1000;
const SEAT_INDEXES: readonly PlayerIndex[] = [0, 1];
const WS_RATE_CAPACITY = 100;
const WS_RATE_REFILL_PER_MS = 20 / 1000;
const MAX_FAILED_JOINS = 10;
/** Ping interval for dead-connection detection (half-open sockets never fire 'close'). */
const HEARTBEAT_MS = 30_000;
/** Parser bounds: one 16 kB frame is not a validation strategy. */
const MAX_CODE_INPUT = 32;
const MAX_TOKEN_INPUT = 200;
const MAX_CARD_UID_INPUT = 100;
const MAX_CARD_LIST_INPUT = 64;
const MAX_MATCH_ID_INPUT = 100;

interface Seat {
  token: string;
  name: string;
  userId: string | null;
  avatarUrl: string | null;
  conn: Conn | null;
  disconnectTimer: NodeJS.Timeout | null;
  graceDeadline: number | null;
  isBot?: boolean;
  classId: ClassId | null;
}

interface Conn {
  id: number;
  ws: WebSocket;
  roomCode: string | null;
  seat: PlayerIndex | null;
  userId: string | null;
  userName: string | null;
  tokens: number;
  lastRefill: number;
  failedJoins: number;
}

/** One active match as shown in an account export (GDPR), with its clocks. */
interface ActiveMatchExport {
  matchId: string;
  mode: GameMode;
  opponent: string;
  startedAt: number;
  /** Remaining chess-clock time per seat in ms, null for turn-timer matches. */
  clock: { yourMs: number; oppMs: number } | null;
}

/** Class from a client message, ignoring anything unknown. */
function parseClassField(value: unknown): ClassId | null {
  return isClassId(value) ? value : null;
}

function parseModeField(value: unknown): GameMode | undefined | null {
  if (value === undefined || value === null) return undefined;
  return isGameMode(value) ? value : null;
}

/** Optional class field: undefined when absent, null when invalid. */
function parseOptionalClass(value: unknown): ClassId | undefined | null {
  if (value === undefined || value === null) return undefined;
  return isClassId(value) ? value : null;
}

type RoomStatus = 'waiting' | 'playing' | 'over';

interface Room {
  code: string;
  /** Game mode played in this room (Duels for private room-code rooms). */
  mode: GameMode;
  status: RoomStatus;
  seats: [Seat, Seat | null];
  /** Rematch votes for the finished match (both seats must accept). */
  rematch: [boolean, boolean];
  state: GameState | null;
  /** Engine state the current match started from (exact replay); persisted once. */
  initialState: GameState | null;
  /** Live draft phase for Drafts rooms; null otherwise. */
  draft: RoomDraft | null;
  seq: number;
  turnTimer: NodeJS.Timeout | null;
  deadline: number | null;
  cleanupTimer: NodeJS.Timeout | null;
  botTimer: NodeJS.Timeout | null;
  /** Human-paused bot match: timers are frozen until resume. */
  paused: boolean;
  /** Turn time left (ms) when paused, null when not paused or no timer. */
  pausedRemainingMs: number | null;
  /** Difficulty for a bot match, null for human-only rooms. */
  botDifficulty: BotDifficulty | null;
  /** Per-seat damage totals for the current match. */
  stats: [MatchStats, MatchStats];
  statsRecorded: boolean;
  /** Anonymous analytics session for the live match (null outside a live match). */
  analytics: MatchAnalytics | null;
  /** Anonymous id shared by a draft's picks and the match that follows it. */
  analyticsDraftId: string | null;
  /** Match-clock length for timed/ranked rooms (persisted), null for turn-timer matches. */
  clockSeconds: ClockSeconds | null;
  /** Chess clock while a clocked match is live (persisted); null otherwise. */
  clock: MatchClock | null;
  /** Runtime timeout for the running clock (not persisted). */
  clockTimer: NodeJS.Timeout | null;
  /** Runtime 5s clock broadcast while the clock runs (not persisted). */
  clockTickTimer: NodeJS.Timeout | null;
  /** Stable id for the current match game (replay key, active-match lookup). */
  matchId: string;
  /** Epoch ms when the current match started. */
  startedAt: number;
  /** UTC date key when this match is a daily attempt, else null. */
  dailyDate: string | null;
  /** Saved custom decks for timed/ranked seats (kept so the opponent can inspect them). */
  decks: [SavedDeck | null, SavedDeck | null];
}

/** One engine state change as recorded in the replay trail. */
type EngineCommit =
  | { kind: 'action'; actions: readonly GameAction[] }
  | { kind: 'timeout'; loser: PlayerIndex };

/* ================= validation helpers ================= */

export function cleanName(raw: string): string {
  const stripped = raw
    .replace(/\p{C}/gu, ' ')
    .replace(/\s+/gu, ' ')
    .trim();
  // Truncate by code point so surrogate pairs (emoji) are never split.
  return Array.from(stripped).slice(0, MAX_NAME_LENGTH).join('').trim();
}

export function normalizeCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, ROOM_CODE_LENGTH);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isBoundedString(value: unknown, max: number): value is string {
  return typeof value === 'string' && value.length <= max;
}

function isBoundedStringList(value: unknown, maxItems: number, maxLength: number): value is string[] {
  return Array.isArray(value) && value.length <= maxItems && value.every(item => isBoundedString(item, maxLength));
}

export function parseClientMessage(raw: string): ClientMessage | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(parsed) || typeof parsed.type !== 'string') return null;
  switch (parsed.type) {
    case 'createRoom': {
      const classId = parseOptionalClass(parsed.classId);
      if (classId === null) return null;
      return classId === undefined ? { type: 'createRoom' } : { type: 'createRoom', classId };
    }
    case 'joinRoom': {
      if (!isBoundedString(parsed.code, MAX_CODE_INPUT)) return null;
      const classId = parseOptionalClass(parsed.classId);
      if (classId === null) return null;
      const msg: ClientMessage = { type: 'joinRoom', code: parsed.code };
      if (classId !== undefined) msg.classId = classId;
      if (isBoundedString(parsed.token, MAX_TOKEN_INPUT) && parsed.token.length > 0) msg.token = parsed.token;
      return msg;
    }
    case 'placeCard':
      return isBoundedString(parsed.cardUid, MAX_CARD_UID_INPUT) ? { type: 'placeCard', cardUid: parsed.cardUid } : null;
    case 'unplaceCard':
      return isBoundedString(parsed.cardUid, MAX_CARD_UID_INPUT) ? { type: 'unplaceCard', cardUid: parsed.cardUid } : null;
    case 'moveQueued':
      return isBoundedString(parsed.cardUid, MAX_CARD_UID_INPUT) && typeof parsed.toIndex === 'number' && Number.isInteger(parsed.toIndex)
        ? { type: 'moveQueued', cardUid: parsed.cardUid, toIndex: parsed.toIndex }
        : null;
    case 'mulliganHand':
      return isBoundedStringList(parsed.cardUids, MAX_CARD_LIST_INPUT, MAX_CARD_UID_INPUT)
        ? { type: 'mulliganHand', cardUids: parsed.cardUids }
        : null;
    case 'endTurn':
      return { type: 'endTurn' };
    case 'surrender':
      return { type: 'surrender' };
    case 'leaveRoom':
      return { type: 'leaveRoom' };
    case 'rematch':
      return { type: 'rematch' };
    case 'queueJoin': {
      const legacyMode = parsed.mode;
      const modes: GameMode[] | null = parsed.modes !== undefined
        ? parseQueueModes(parsed.modes)
        : legacyMode !== undefined
          ? (isQueueMode(legacyMode) ? [legacyMode] : null)
          : ['duels'];
      if (!modes) return null;
      const widen = parsed.widen;
      if (widen !== undefined && typeof widen !== 'boolean') return null;
      const clock = parsed.clock;
      if (clock !== undefined && !isTimedClock(clock)) return null;
      const classId = parseOptionalClass(parsed.classId);
      if (classId === null) return null;
      const msg: ClientMessage = { type: 'queueJoin', modes };
      if (widen !== undefined) msg.widen = widen;
      if (clock !== undefined) msg.clock = clock;
      if (classId !== undefined) msg.classId = classId;
      return msg;
    }
    case 'queueLeave':
      return { type: 'queueLeave' };
    case 'rejoinMatch':
      return isBoundedString(parsed.matchId, MAX_MATCH_ID_INPUT) && parsed.matchId.length > 0
        ? { type: 'rejoinMatch', matchId: parsed.matchId }
        : null;
    case 'resignMatch':
      return isBoundedString(parsed.matchId, MAX_MATCH_ID_INPUT) && parsed.matchId.length > 0
        ? { type: 'resignMatch', matchId: parsed.matchId }
        : null;
    case 'playDaily':
      return { type: 'playDaily' };
    case 'playBot': {
      const mode = parseModeField(parsed.mode);
      if (mode === null) return null;
      const classId = parseOptionalClass(parsed.classId);
      if (classId === null) return null;
      if (parsed.difficulty == null) {
        const msg: ClientMessage = mode === undefined ? { type: 'playBot' } : { type: 'playBot', mode };
        if (classId !== undefined) msg.classId = classId;
        return msg;
      }
      if (parsed.difficulty === 'easy' || parsed.difficulty === 'hard') {
        const msg: ClientMessage = { type: 'playBot', difficulty: parsed.difficulty };
        if (mode !== undefined) msg.mode = mode;
        if (classId !== undefined) msg.classId = classId;
        return msg;
      }
      return null;
    }
    case 'pauseBot':
      return { type: 'pauseBot' };
    case 'resumeBot':
      return { type: 'resumeBot' };
    case 'draftPick':
      return isBoundedStringList(parsed.cardIds, MAX_CARD_LIST_INPUT, MAX_CARD_UID_INPUT)
        ? { type: 'draftPick', cardIds: parsed.cardIds }
        : null;
    default:
      return null;
  }
}

function rawToString(data: RawData): string {
  if (Array.isArray(data)) return Buffer.concat(data).toString('utf8');
  if (Buffer.isBuffer(data)) return data.toString('utf8');
  if (data instanceof ArrayBuffer) return Buffer.from(data).toString('utf8');
  return Buffer.from(data as ArrayBuffer).toString('utf8');
}

/* ================= room manager ================= */

export class RoomManager {
  private readonly rooms = new Map<string, Room>();
  /** Same rooms keyed by match id (rejoin/resign lookups). */
  private readonly roomsByMatchId = new Map<string, Room>();
  private readonly conns = new Map<number, Conn>();
  /** One entry per account across all matchmaking queues (ranked included, never combined). */
  private readonly queue = new MatchQueue<Conn>();
  private connSeq = 0;
  private readonly turnTimeForMode: Record<GameMode, number>;
  private readonly graceMs: number;
  private readonly seed: () => number;
  private readonly recordMatch: ((records: readonly MatchRecord[]) => void) | undefined;
  private readonly recordAnalytics: ((record: AnalyticsMatchRecord) => void) | undefined;
  private readonly recordDraftPick: ((pick: StoredDraftPick) => void) | undefined;
  private readonly avatarUrl: ((userId: string) => string | null) | undefined;
  private readonly playerRank: ((userId: string, mode: GameMode) => { rank: number; wins: number } | null) | undefined;
  private readonly seatHistory: RoomManagerOptions['seatHistory'] | undefined;
  private readonly botDelayMs: number;
  private readonly playerRating: ((userId: string) => number | null) | undefined;
  private readonly queueRandom: () => number;
  private readonly db: DatabaseSync | null;
  private readonly matchStore: MatchStore | null;

  constructor(options: RoomManagerOptions = {}) {
    this.turnTimeForMode = options.turnTimeMs != null
      ? { quicks: options.turnTimeMs, duels: options.turnTimeMs, drafts: options.turnTimeMs, timed: options.turnTimeMs, ranked: options.turnTimeMs }
      : {
          quicks: MODE_INFO.quicks.turnTimeMs,
          duels: MODE_INFO.duels.turnTimeMs,
          drafts: MODE_INFO.drafts.turnTimeMs,
          timed: MODE_INFO.timed.turnTimeMs,
          ranked: MODE_INFO.ranked.turnTimeMs,
        };
    this.graceMs = options.graceMs ?? RECONNECT_GRACE_MS;
    this.seed = options.seed ?? (() => randomBytes(4).readUInt32LE(0));
    this.recordMatch = options.recordMatch;
    this.recordAnalytics = options.recordAnalytics;
    this.recordDraftPick = options.recordDraftPick;
    this.avatarUrl = options.avatarUrl;
    this.playerRank = options.playerRank;
    this.seatHistory = options.seatHistory;
    this.botDelayMs = options.botDelayMs ?? 500;
    this.playerRating = options.playerRating;
    this.queueRandom = options.queueRandom ?? (() => randomBytes(4).readUInt32BE(0) / 0x1_0000_0000);
    this.db = options.db ?? null;
    this.matchStore = this.db ? new MatchStore(this.db) : null;
    if (this.matchStore) this.rehydrateMatches();
  }

  /** Turn timer for a mode: an explicit override wins; otherwise the mode's own timer. */
  private turnTimeFor(mode: GameMode): number {
    return this.turnTimeForMode[mode];
  }

  /** A fresh room with every lifecycle field at its default. */
  private emptyRoom(
    code: string,
    mode: GameMode,
    status: RoomStatus,
    seats: [Seat, Seat | null],
    botDifficulty: BotDifficulty | null = null,
  ): Room {
    return {
      code,
      mode,
      status,
      seats,
      rematch: [false, false],
      state: null,
      initialState: null,
      draft: null,
      seq: 0,
      turnTimer: null,
      deadline: null,
      cleanupTimer: null,
      botTimer: null,
      paused: false,
      pausedRemainingMs: null,
      botDifficulty,
      stats: [
        { damageDealt: 0, damageBlocked: 0 },
        { damageDealt: 0, damageBlocked: 0 },
      ],
      statsRecorded: false,
      analytics: null,
      analyticsDraftId: null,
      clockSeconds: null,
      clock: null,
      clockTimer: null,
      clockTickTimer: null,
      matchId: randomUUID(),
      startedAt: Date.now(),
      dailyDate: null,
      decks: [null, null],
    };
  }

  /** Attach a freshly accepted WebSocket connection. */
  connect(ws: WebSocket, user?: { id: string; name: string } | null): void {
    const userName = user ? cleanName(user.name) || 'Player' : null;
    const conn: Conn = {
      id: ++this.connSeq,
      ws,
      roomCode: null,
      seat: null,
      userId: user?.id ?? null,
      userName,
      tokens: WS_RATE_CAPACITY,
      lastRefill: Date.now(),
      failedJoins: 0,
    };
    this.conns.set(conn.id, conn);
    if (user) this.send(conn, { type: 'activeMatches', matches: this.activeMatchesFor(user.id) });
    let alive = true;
    const heartbeat = setInterval(() => {
      if (ws.readyState !== WebSocket.OPEN) return;
      if (!alive) {
        ws.terminate();
        return;
      }
      alive = false;
      ws.ping();
    }, HEARTBEAT_MS);
    heartbeat.unref();
    ws.on('pong', () => {
      alive = true;
    });
    ws.on('message', data => {
      try {
        this.onRaw(conn, data);
      } catch (err) {
        // One bad handler must never take the whole server (or the socket) down.
        console.error('Failed to handle message:', err);
        this.sendError(conn, 'INVALID_MESSAGE', 'Something went wrong. Try again.');
      }
    });
    ws.on('close', () => {
      clearInterval(heartbeat);
      this.onClose(conn);
    });
    ws.on('error', () => {
      // 'close' follows; nothing else to do.
    });
  }

  /** Clear every timer and drop all sockets (used on shutdown and by tests). */
  dispose(): void {
    for (const room of [...this.rooms.values()]) {
      this.clearTimers(room);
    }
    this.rooms.clear();
    this.roomsByMatchId.clear();
    this.queue.clear();
    for (const conn of this.conns.values()) {
      conn.roomCode = null;
      conn.seat = null;
      try {
        conn.ws.terminate();
      } catch {
        // already closed
      }
    }
    this.conns.clear();
  }

  /**
   * Remove an account from this instance before its rows are deleted: queue
   * entries, rooms (live matches end as a resignation so the opponent gets a
   * result), persisted live-match rows and sockets.
   */
  purgeUser(userId: string): void {
    while (this.queue.leaveByUser(userId)) {
      // One entry per account; the loop also covers duplicates from old connections.
    }
    this.broadcastQueueState();
    for (const room of [...this.rooms.values()]) {
      const seatIndex = SEAT_INDEXES.find(i => room.seats[i]?.userId === userId);
      if (seatIndex !== undefined) this.purgeSeat(room, seatIndex);
    }
    this.matchStore?.deleteForUser(userId);
    for (const conn of [...this.conns.values()]) {
      if (conn.userId !== userId) continue;
      conn.roomCode = null;
      conn.seat = null;
      this.conns.delete(conn.id);
      try {
        conn.ws.close(4003, 'Account deleted');
      } catch {
        // already closed
      }
    }
  }

  /** Leave one room on behalf of an account: resign a live match, otherwise close or detach. */
  private purgeSeat(room: Room, seatIndex: PlayerIndex): void {
    const conn = room.seats[seatIndex]?.conn ?? null;
    if (room.status === 'waiting') {
      for (const i of SEAT_INDEXES) {
        if (i === seatIndex) continue;
        this.send(room.seats[i]?.conn ?? null, {
          type: 'error',
          code: 'ROOM_NOT_FOUND',
          message: 'The room was closed.',
        });
      }
      this.deleteRoom(room);
      return;
    }
    if (room.status === 'playing' && this.inDraft(room)) {
      this.forfeitDraft(room, seatIndex);
      if (conn) this.detachConn(conn);
      this.maybeCleanup(room);
      return;
    }
    if (room.status === 'playing' && room.state) {
      const action: GameAction = { type: 'surrender', side: seatIndex };
      const result = applyAction(room.state, action);
      if (conn) this.detachConn(conn);
      if (result.ok) this.commit(room, result.state, result.events, { kind: 'action', actions: [action] });
      this.maybeCleanup(room);
      return;
    }
    // Finished match: drop this seat's rematch vote and let the opponent keep the result.
    room.rematch[seatIndex] = false;
    if (conn) this.detachConn(conn);
    this.broadcastRematchState(room);
    this.maybeCleanup(room);
  }

  /** Players currently connected to this instance: unique accounts plus guest connections. */
  onlineCount(): number {
    const users = new Set<string>();
    let guests = 0;
    for (const conn of this.conns.values()) {
      if (conn.userId) users.add(conn.userId);
      else guests += 1;
    }
    return users.size + guests;
  }

  /** Total number of players currently waiting in matchmaking (each account once). */
  queueCount(): number {
    return this.queue.size;
  }

  /** Waiting players per game mode (plus the total). */
  queueCounts(): QueueCounts {
    return { total: this.queue.size, ...this.queue.counts() };
  }

  /** True while this account waits in any matchmaking queue (locks class, deck and account changes). */
  isQueued(userId: string): boolean {
    return this.queue.isUserQueued(userId);
  }

  /* ---------- incoming messages ---------- */

  private onRaw(conn: Conn, data: RawData): void {
    if (!this.takeToken(conn)) {
      this.sendError(conn, 'RATE_LIMITED', 'Too many messages. Slow down.');
      return;
    }
    const msg = parseClientMessage(rawToString(data));
    if (!msg) {
      this.sendError(conn, 'INVALID_MESSAGE', 'Unrecognized message.');
      return;
    }
    switch (msg.type) {
      case 'createRoom':
        this.onCreateRoom(conn, msg.classId);
        return;
      case 'joinRoom':
        this.onJoinRoom(conn, msg.code, msg.token, msg.classId);
        return;
      case 'placeCard':
        this.onPlaceCard(conn, msg.cardUid);
        return;
      case 'unplaceCard':
        this.onUnplaceCard(conn, msg.cardUid);
        return;
      case 'moveQueued':
        this.onMoveQueued(conn, msg.cardUid, msg.toIndex);
        return;
      case 'mulliganHand':
        this.onMulliganHand(conn, msg.cardUids);
        return;
      case 'endTurn':
        this.onEndTurn(conn);
        return;
      case 'surrender':
        this.onSurrender(conn);
        return;
      case 'leaveRoom':
        this.onLeaveRoom(conn);
        return;
      case 'rematch':
        this.onRematch(conn);
        return;
      case 'queueJoin':
        this.onQueueJoin(conn, msg);
        return;
      case 'queueLeave':
        this.onQueueLeave(conn);
        return;
      case 'rejoinMatch':
        this.onRejoinMatch(conn, msg.matchId);
        return;
      case 'resignMatch':
        this.onResignMatch(conn, msg.matchId);
        return;
      case 'playDaily':
        this.onPlayDaily(conn);
        return;
      case 'playBot':
        this.onPlayBot(conn, msg.difficulty ?? 'hard', msg.mode ?? 'duels', msg.classId);
        return;
      case 'pauseBot':
        this.onPauseBot(conn);
        return;
      case 'resumeBot':
        this.onResumeBot(conn);
        return;
      case 'draftPick':
        this.onDraftPick(conn, msg.cardIds);
        return;
    }
  }

  private takeToken(conn: Conn): boolean {
    const now = Date.now();
    conn.tokens = Math.min(WS_RATE_CAPACITY, conn.tokens + (now - conn.lastRefill) * WS_RATE_REFILL_PER_MS);
    conn.lastRefill = now;
    if (conn.tokens < 1) return false;
    conn.tokens -= 1;
    return true;
  }

  private failedJoin(conn: Conn, code: ErrorCode = 'ROOM_NOT_FOUND', message = 'No room with that code. Check the code and try again.'): void {
    conn.failedJoins += 1;
    if (conn.failedJoins >= MAX_FAILED_JOINS) {
      this.sendError(conn, 'RATE_LIMITED', 'Too many failed room attempts.');
      try {
        conn.ws.close(4008, 'Too many failed join attempts');
      } catch {
        // already closed
      }
      return;
    }
    this.sendError(conn, code, message);
  }

  private onCreateRoom(conn: Conn, rawClass?: unknown): void {
    if (!conn.userId) {
      this.sendError(conn, 'SIGN_IN_REQUIRED', 'Sign in to start a duel.');
      return;
    }
    if (conn.roomCode) {
      this.sendError(conn, 'INVALID_MESSAGE', 'You are already in a room.');
      return;
    }
    if (conn.userId && this.userInActiveRoom(conn.userId)) {
      this.sendError(conn, 'INVALID_MESSAGE', 'You are already in a match.');
      return;
    }
    if (this.removeFromQueue(conn)) this.broadcastQueueState();
    const name = conn.userName || 'Player';
    const code = this.makeCode();
    const seat0: Seat = {
      token: randomUUID(),
      name,
      userId: conn.userId,
      avatarUrl: conn.userId ? this.resolveAvatarUrl(conn.userId) : null,
      conn: null,
      disconnectTimer: null,
      graceDeadline: null,
      classId: parseClassField(rawClass),
    };
    const room = this.emptyRoom(code, 'duels', 'waiting', [seat0, null]);
    this.registerRoom(room);
    this.bindSeat(room, 0, conn);
    this.send(conn, { type: 'session', code, you: 0, token: seat0.token, name: seat0.name });
    this.send(conn, { type: 'waiting', code, you: 0 });
  }

  private onJoinRoom(conn: Conn, rawCode: string, token?: string, rawClass?: unknown): void {
    if (!conn.userId) {
      this.sendError(conn, 'SIGN_IN_REQUIRED', 'Sign in to join a duel.');
      return;
    }
    if (conn.roomCode) {
      this.sendError(conn, 'INVALID_MESSAGE', 'You are already in a room.');
      return;
    }
    if (this.removeFromQueue(conn)) this.broadcastQueueState();
    const code = normalizeCode(rawCode);
    const room = this.rooms.get(code);
    if (!room) {
      this.failedJoin(conn);
      return;
    }

    // Resume an existing seat when the token matches (reconnect / page reload).
    if (token) {
      const seatIndex = SEAT_INDEXES.find(i => {
        const seat = room.seats[i];
        return seat != null && seat.token === token;
      });
      if (seatIndex !== undefined) {
        const seat = room.seats[seatIndex];
        if (!seat) return;
        // A seat token resumes that seat only for the account that owns it.
        if (seat.userId !== conn.userId) {
          this.failedJoin(conn, 'NOT_IN_ROOM', 'That seat belongs to another account.');
          return;
        }
        conn.failedJoins = 0;
        this.bindSeat(room, seatIndex, conn);
        this.resumeSeat(room, seatIndex, conn);
        return;
      }
    }

    // One account, one seat: never let a second tab take the other seat (or
    // another room) while this account is already in one.
    if (conn.userId && this.userInActiveRoom(conn.userId)) {
      this.sendError(conn, 'INVALID_MESSAGE', 'You are already in a match.');
      return;
    }

    // Otherwise join as the second seat of a room that is still waiting.
    if (room.status !== 'waiting' || room.seats[1] !== null) {
      this.failedJoin(conn, 'ROOM_FULL', 'That room already has two duelists.');
      return;
    }
    const name = conn.userName || 'Player';
    const seat1: Seat = {
      token: randomUUID(),
      name,
      userId: conn.userId,
      avatarUrl: conn.userId ? this.resolveAvatarUrl(conn.userId) : null,
      conn: null,
      disconnectTimer: null,
      graceDeadline: null,
      classId: parseClassField(rawClass),
    };
    room.seats[1] = seat1;
    conn.failedJoins = 0;
    this.bindSeat(room, 1, conn);
    this.send(conn, { type: 'session', code: room.code, you: 1, token: seat1.token, name: seat1.name });
    this.beginRoom(room);
  }

  /* ---------- matchmaking queues ---------- */

  private queueStateFor(entry: QueueEntry<Conn> | null, queues: QueueCounts = this.queueCounts()): ServerMessage {
    const now = Date.now();
    return {
      type: 'queueState',
      inQueue: entry !== null,
      modes: entry ? [...entry.modes] : [],
      mode: entry?.modes[0] ?? null,
      waiting: entry ? queues.total : 0,
      elapsedMs: entry ? Math.max(0, now - entry.joinedAt) : 0,
      canWiden: entry ? canWiden(entry, now) : false,
      queues,
    };
  }

  private onQueueJoin(conn: Conn, msg: QueueJoinMessage & { classId?: ClassId }): void {
    if (!conn.userId) {
      this.sendError(conn, 'NOT_AUTHENTICATED', 'Sign in to join the queue.');
      return;
    }
    if (conn.roomCode) {
      this.sendError(conn, 'INVALID_MESSAGE', 'You are already in a room.');
      return;
    }
    if (this.userInActiveRoom(conn.userId)) {
      this.sendError(conn, 'INVALID_MESSAGE', 'You are already in a match.');
      return;
    }
    const queueClass = msg.classId ?? (this.db ? getActiveClass(this.db, conn.userId) : null);
    const deckError = this.queueDeckError(conn.userId, msg.modes, queueClass);
    if (deckError) {
      this.sendError(conn, 'ILLEGAL_ACTION', deckError);
      return;
    }
    const ranked = msg.modes.includes('ranked');
    const entry: QueueEntry<Conn> = {
      conn,
      userId: conn.userId,
      name: conn.userName || 'Player',
      classId: queueClass,
      modes: [...msg.modes],
      widen: msg.widen === true,
      clock: msg.modes.includes('timed') ? msg.clock ?? null : null,
      rating: ranked ? this.ratingFor(conn.userId) ?? 1000 : null,
      joinedAt: Date.now(),
    };
    const replaced = this.queue.join(entry);
    if (replaced && replaced.conn !== conn) this.send(replaced.conn, this.queueStateFor(null));
    this.tryMatchQueues();
    this.broadcastQueueState();
  }

  private onQueueLeave(conn: Conn): void {
    const removed = this.removeFromQueue(conn);
    this.send(conn, this.queueStateFor(null));
    if (removed) this.broadcastQueueState();
  }

  /** Remove the connection from the queue; returns its entry (or null). */
  private removeFromQueue(conn: Conn): QueueEntry<Conn> | null {
    return this.queue.leaveByConn(conn);
  }

  /** True when the account already occupies a seat in a waiting or live room. */
  private userInActiveRoom(userId: string): boolean {
    for (const room of this.rooms.values()) {
      if (room.status === 'over') continue;
      if (room.seats.some(seat => seat?.userId === userId)) return true;
    }
    return false;
  }

  private tryMatchQueues(): void {
    const now = Date.now();
    const dropped = this.queue.prune(entry => entry.conn.ws.readyState === WebSocket.OPEN);
    for (const entry of dropped) this.send(entry.conn, this.queueStateFor(null));
    for (;;) {
      const pair = this.queue.tryMatch(now, this.queueRandom);
      if (!pair) return;
      this.startQueuedMatch(pair);
    }
  }

  private startQueuedMatch(pair: QueuedMatch<Conn>): void {
    const { mode, a, b } = pair;
    const needsCustomDeck = mode === 'timed' || mode === 'ranked';
    const deck0 = needsCustomDeck ? this.customDeckFor(a.userId, a.classId) : null;
    const deck1 = needsCustomDeck ? this.customDeckFor(b.userId, b.classId) : null;
    if (needsCustomDeck && (!deck0 || !deck1)) {
      // Never start a rated/custom-deck match with a random fallback deck: drop the pair.
      const message = 'Your selected deck is no longer available. Pick a deck and queue again.';
      for (const entry of [a, b]) {
        this.sendError(entry.conn, 'ILLEGAL_ACTION', message);
        this.send(entry.conn, this.queueStateFor(null));
      }
      return;
    }
    const code = this.makeCode();
    const makeSeat = (entry: QueueEntry<Conn>, deck: SavedDeck | null): Seat => ({
      token: randomUUID(),
      name: entry.name,
      userId: entry.userId,
      avatarUrl: this.resolveAvatarUrl(entry.userId),
      conn: null,
      disconnectTimer: null,
      graceDeadline: null,
      classId: entry.classId ?? deck?.classId ?? null,
    });
    const seat0 = makeSeat(a, deck0);
    const seat1 = makeSeat(b, deck1);
    const room = this.emptyRoom(code, mode, 'playing', [seat0, seat1]);
    room.clockSeconds = pair.clock;
    room.decks = [deck0, deck1];
    this.registerRoom(room);
    this.bindSeat(room, 0, a.conn);
    this.bindSeat(room, 1, b.conn);
    this.send(a.conn, this.queueStateFor(null));
    this.send(b.conn, this.queueStateFor(null));
    this.send(a.conn, { type: 'session', code, you: 0, token: seat0.token, name: seat0.name });
    this.send(b.conn, { type: 'session', code, you: 1, token: seat1.token, name: seat1.name });
    this.beginRoom(room);
  }

  private broadcastQueueState(): void {
    // Counts are O(n); compute them once for the whole broadcast, not per entry.
    const queues = this.queueCounts();
    for (const entry of this.queue.all()) {
      this.send(entry.conn, this.queueStateFor(entry, queues));
    }
  }

  private onPlayBot(conn: Conn, difficulty: BotDifficulty, mode: GameMode = 'duels', rawClass?: unknown): void {
    if (!conn.userId) {
      this.sendError(conn, 'NOT_AUTHENTICATED', 'Sign in to play the bot.');
      return;
    }
    if (conn.roomCode) {
      this.sendError(conn, 'INVALID_MESSAGE', 'You are already in a room.');
      return;
    }
    if (this.userInActiveRoom(conn.userId)) {
      this.sendError(conn, 'INVALID_MESSAGE', 'You are already in a match.');
      return;
    }
    if (this.removeFromQueue(conn)) this.broadcastQueueState();

    const name = conn.userName || 'Player';
    const bot = botProfile(difficulty);
    const code = this.makeCode();
    const humanSeat: Seat = {
      token: randomUUID(),
      name,
      userId: conn.userId,
      avatarUrl: this.resolveAvatarUrl(conn.userId),
      conn: null,
      disconnectTimer: null,
      graceDeadline: null,
      classId: parseClassField(rawClass),
    };
    const botSeat: Seat = {
      token: randomUUID(),
      name: bot.name,
      userId: bot.userId,
      avatarUrl: null,
      conn: null,
      disconnectTimer: null,
      graceDeadline: null,
      isBot: true,
      classId: null,
    };
    const room = this.emptyRoom(code, mode, 'waiting', [humanSeat, botSeat], difficulty);
    this.registerRoom(room);
    this.bindSeat(room, 0, conn);
    this.send(conn, { type: 'session', code, you: 0, token: humanSeat.token, name: humanSeat.name });
    this.beginRoom(room);
  }

  /** Start today's seeded daily challenge: hard bot, fixed seed and class pair. */
  private onPlayDaily(conn: Conn): void {
    if (!conn.userId) {
      this.sendError(conn, 'NOT_AUTHENTICATED', 'Sign in to play the daily challenge.');
      return;
    }
    if (conn.roomCode) {
      this.sendError(conn, 'INVALID_MESSAGE', 'You are already in a room.');
      return;
    }
    if (this.userInActiveRoom(conn.userId)) {
      this.sendError(conn, 'INVALID_MESSAGE', 'You are already in a match.');
      return;
    }
    if (this.removeFromQueue(conn)) this.broadcastQueueState();

    const config = getDailyConfig(utcDateKey(Date.now()));
    const bot = botProfile(config.difficulty);
    const code = this.makeCode();
    const humanSeat: Seat = {
      token: randomUUID(),
      name: conn.userName || 'Player',
      userId: conn.userId,
      avatarUrl: this.resolveAvatarUrl(conn.userId),
      conn: null,
      disconnectTimer: null,
      graceDeadline: null,
      classId: config.classes[0],
    };
    const botSeat: Seat = {
      token: randomUUID(),
      name: bot.name,
      userId: bot.userId,
      avatarUrl: null,
      conn: null,
      disconnectTimer: null,
      graceDeadline: null,
      isBot: true,
      classId: config.classes[1],
    };
    const room = this.emptyRoom(code, config.mode, 'waiting', [humanSeat, botSeat], config.difficulty);
    room.dailyDate = config.date;
    this.registerRoom(room);
    this.bindSeat(room, 0, conn);
    this.send(conn, { type: 'session', code, you: 0, token: humanSeat.token, name: humanSeat.name });
    // Fixed seed and classes, and no seat-history flip: everyone plays the same board.
    room.state = createMatch({
      seed: config.seed,
      names: [humanSeat.name, botSeat.name],
      firstRound: true,
      mode: config.mode,
      classes: config.classes,
    });
    room.analyticsDraftId = null;
    this.startAnalytics(room, room.state, room.matchId, false);
    this.startRoomMatch(room);
  }

  private onPauseBot(conn: Conn): void {
    const bound = this.binding(conn);
    if (!bound) return;
    const { room } = bound;
    if (this.botSeatIndex(room) === null) {
      this.reject(conn, 'Pausing is only available in bot matches.');
      return;
    }
    if (room.draft) {
      this.reject(conn, 'Pausing is only available in a live match.');
      return;
    }
    if (!room.state) return;
    if (room.status !== 'playing' || room.paused) return;
    room.paused = true;
    room.pausedRemainingMs =
      room.deadline != null ? Math.max(0, room.deadline - Date.now()) : null;
    this.clearTurnTimer(room);
    room.deadline = null;
    this.clearBotTimer(room);
    room.seq += 1;
    this.broadcastUpdate(room, []);
    this.persistRoom(room);
  }

  private onResumeBot(conn: Conn): void {
    const bound = this.binding(conn);
    if (!bound) return;
    const { room } = bound;
    if (this.botSeatIndex(room) === null) {
      this.reject(conn, 'Pausing is only available in bot matches.');
      return;
    }
    if (room.draft) {
      this.reject(conn, 'Pausing is only available in a live match.');
      return;
    }
    if (!room.state) return;
    if (room.status !== 'playing' || !room.paused) return;
    const remaining = room.pausedRemainingMs ?? this.turnTimeFor(room.mode);
    room.paused = false;
    room.pausedRemainingMs = null;
    this.resumeTurnTimer(room, remaining);
    this.maybeScheduleBot(room);
    room.seq += 1;
    this.broadcastUpdate(room, []);
    this.persistRoom(room);
  }

  /** True while a room's draft phase is live (no match state yet). */
  private inDraft(room: Room): boolean {
    return room.draft !== null && room.state === null;
  }

  private onPlaceCard(conn: Conn, cardUid: string): void {
    this.applyBoundAction(conn, { type: 'placeCard', cardUid });
  }

  private onUnplaceCard(conn: Conn, cardUid: string): void {
    this.applyBoundAction(conn, { type: 'unplaceCard', cardUid });
  }

  private onMoveQueued(conn: Conn, cardUid: string, toIndex: number): void {
    this.applyBoundAction(conn, { type: 'moveQueued', cardUid, toIndex });
  }

  private onMulliganHand(conn: Conn, cardUids: string[]): void {
    this.applyBoundAction(conn, { type: 'mulliganHand', cardUids });
  }

  private applyBoundAction(
    conn: Conn,
    action: { type: 'placeCard'; cardUid: string } | { type: 'unplaceCard'; cardUid: string } | { type: 'moveQueued'; cardUid: string; toIndex: number } | { type: 'mulliganHand'; cardUids: string[] },
  ): void {
    const bound = this.binding(conn);
    if (!bound) return;
    if (this.inDraft(bound.room)) {
      this.reject(conn, 'Finish drafting before playing cards.');
      return;
    }
    if (!bound.room.state) return;
    if (bound.room.paused) {
      this.reject(conn, 'The duel is paused. Resume to continue.');
      return;
    }
    const fullAction: GameAction = { ...action, side: bound.seat };
    const result = applyAction(bound.room.state, fullAction);
    if (!result.ok) {
      this.reject(conn, result.message);
      return;
    }
    this.commit(bound.room, result.state, result.events, { kind: 'action', actions: [fullAction] });
  }

  private onEndTurn(conn: Conn): void {
    const bound = this.binding(conn);
    if (!bound) return;
    if (this.inDraft(bound.room)) {
      this.reject(conn, 'Finish drafting before playing cards.');
      return;
    }
    if (!bound.room.state) return;
    if (bound.room.paused) {
      this.reject(conn, 'The duel is paused. Resume to continue.');
      return;
    }
    const action: GameAction = { type: 'endTurn', side: bound.seat };
    const result = applyAction(bound.room.state, action);
    if (!result.ok) {
      this.reject(conn, result.message);
      return;
    }
    this.commit(bound.room, result.state, result.events, { kind: 'action', actions: [action] });
  }

  private onSurrender(conn: Conn): void {
    const bound = this.binding(conn);
    if (!bound) return;
    if (this.inDraft(bound.room)) {
      this.reject(conn, 'There is nothing to surrender yet — the draft is still running.');
      return;
    }
    if (!bound.room.state) return;
    const action: GameAction = { type: 'surrender', side: bound.seat };
    const result = applyAction(bound.room.state, action);
    if (!result.ok) {
      this.reject(conn, result.message);
      return;
    }
    this.commit(bound.room, result.state, result.events, { kind: 'action', actions: [action] });
  }

  private onLeaveRoom(conn: Conn): void {
    if (!conn.roomCode || conn.seat === null) return;
    const room = this.rooms.get(conn.roomCode);
    const seatIndex = conn.seat;
    if (!room) {
      this.clearConn(conn);
      return;
    }
    if (room.status === 'waiting') {
      // Host cancelled while waiting for an opponent: close the room.
      this.deleteRoom(room);
      return;
    }
    if (this.inDraft(room)) {
      // Leaving a draft counts as a forfeit so the opponent gets a result instead of a dead room.
      this.forfeitDraft(room, seatIndex);
      this.detachConn(conn);
      this.maybeCleanup(room);
      return;
    }
    if (room.status === 'playing' && room.state) {
      // Leaving a live match counts as a surrender.
      const action: GameAction = { type: 'surrender', side: seatIndex };
      const result = applyAction(room.state, action);
      this.detachConn(conn);
      if (result.ok) this.commit(room, result.state, result.events, { kind: 'action', actions: [action] });
      this.maybeCleanup(room);
      return;
    }
    // Match already over: just leave the finished room. Clear any rematch
    // vote from this seat so a later resume cannot inherit a stale acceptance.
    room.rematch[seatIndex] = false;
    this.detachConn(conn);
    this.broadcastRematchState(room);
    this.maybeCleanup(room);
  }

  /* ---------- rejoin / resign (account-based, works from any device) ---------- */

  private onRejoinMatch(conn: Conn, matchId: string): void {
    if (!conn.userId) {
      this.sendError(conn, 'NOT_AUTHENTICATED', 'Sign in to rejoin a match.');
      return;
    }
    const room = this.roomsByMatchId.get(matchId);
    if (!room) {
      this.sendError(conn, 'ROOM_NOT_FOUND', 'That match is no longer active.');
      return;
    }
    if (conn.roomCode && conn.roomCode !== room.code) {
      this.sendError(conn, 'INVALID_MESSAGE', 'You are already in another room.');
      return;
    }
    const seatIndex = SEAT_INDEXES.find(i => room.seats[i]?.userId === conn.userId);
    if (seatIndex === undefined) {
      this.sendError(conn, 'NOT_IN_ROOM', 'You are not a player in that match.');
      return;
    }
    if (this.removeFromQueue(conn)) this.broadcastQueueState();
    this.bindSeat(room, seatIndex, conn);
    this.resumeSeat(room, seatIndex, conn);
  }

  private onResignMatch(conn: Conn, matchId: string): void {
    if (!conn.userId) {
      this.sendError(conn, 'NOT_AUTHENTICATED', 'Sign in to resign a match.');
      return;
    }
    const room = this.roomsByMatchId.get(matchId);
    if (!room) {
      this.sendError(conn, 'ROOM_NOT_FOUND', 'That match is no longer active.');
      return;
    }
    const seatIndex = SEAT_INDEXES.find(i => room.seats[i]?.userId === conn.userId);
    if (seatIndex === undefined) {
      this.sendError(conn, 'NOT_IN_ROOM', 'You are not a player in that match.');
      return;
    }
    if (room.status === 'over') {
      this.sendError(conn, 'INVALID_MESSAGE', 'That match is already over.');
      return;
    }
    const seatConn = room.seats[seatIndex]?.conn;
    if (this.inDraft(room)) {
      this.forfeitDraft(room, seatIndex);
      if (seatConn) this.detachConn(seatConn);
      this.maybeCleanup(room);
      return;
    }
    if (!room.state) {
      this.sendError(conn, 'INVALID_MESSAGE', 'That match has not started yet.');
      return;
    }
    const action: GameAction = { type: 'surrender', side: seatIndex };
    const result = applyAction(room.state, action);
    if (!result.ok) {
      this.sendError(conn, 'ILLEGAL_ACTION', result.message);
      return;
    }
    this.commit(room, result.state, result.events, { kind: 'action', actions: [action] });
    if (seatConn) this.detachConn(seatConn);
    this.maybeCleanup(room);
  }

  /** Re-send a seat's session and current view after a reconnect or rejoin. */
  private resumeSeat(room: Room, seatIndex: PlayerIndex, conn: Conn): void {
    const seat = room.seats[seatIndex];
    if (!seat) return;
    this.send(conn, { type: 'session', code: room.code, you: seatIndex, token: seat.token, name: seat.name });
    if (room.status === 'waiting' || (!room.state && !room.draft)) {
      this.send(conn, { type: 'waiting', code: room.code, you: seatIndex });
    } else if (room.draft) {
      this.sendDraft(room, seatIndex);
      this.broadcastPresence(room);
    } else {
      this.sendUpdate(room, seatIndex, [], true);
      this.broadcastPresence(room);
      this.sendClock(room, seatIndex);
    }
    this.sendMatchDecks(room, seatIndex);
    // The bot may have been idle while this seat was away.
    if (room.draft) this.scheduleDraftBot(room);
    else this.maybeScheduleBot(room);
    // A restored room waited with no connections and no turn timer; rejoin restarts it.
    if (
      room.status === 'playing' &&
      room.state &&
      !room.clock &&
      !room.paused &&
      room.turnTimer === null &&
      room.deadline !== null
    ) {
      this.resumeTurnTimer(room, Math.max(1, room.deadline - Date.now()));
    }
  }

  /* ---------- socket close / reconnect / forfeit ---------- */

  private onClose(conn: Conn): void {
    this.conns.delete(conn.id);
    if (this.removeFromQueue(conn)) this.broadcastQueueState();
    if (!conn.roomCode || conn.seat === null) {
      conn.roomCode = null;
      conn.seat = null;
      return;
    }
    const room = this.rooms.get(conn.roomCode);
    const seatIndex = conn.seat;
    conn.roomCode = null;
    conn.seat = null;
    if (!room) return;
    const seat = room.seats[seatIndex];
    if (!seat || seat.conn !== conn) return; // replaced or already detached

    seat.conn = null;
    if (room.status === 'playing' || this.inDraft(room)) {
      if (room.clock && room.clock.running !== null) {
        // Clocked matches: the running clock is the penalty, so the seat stays reserved.
        if (seat.disconnectTimer) clearTimeout(seat.disconnectTimer);
        seat.disconnectTimer = null;
        seat.graceDeadline = null;
        this.broadcastPresence(room);
        return;
      }
      // No clock is running (planning phase, or a normal match): use the usual grace.
      this.armDisconnectGrace(room, seatIndex, seat);
      this.broadcastPresence(room);
      this.maybeCleanup(room);
      return;
    }
    // Waiting room with no host (kept briefly for resume), or finished room with nobody connected.
    this.maybeCleanup(room);
  }

  /** Start the reconnect grace for a seat that has no connection. */
  private armDisconnectGrace(room: Room, seatIndex: PlayerIndex, seat: Seat): void {
    if (seat.disconnectTimer) clearTimeout(seat.disconnectTimer);
    seat.graceDeadline = Date.now() + this.graceMs;
    seat.disconnectTimer = setTimeout(() => {
      seat.disconnectTimer = null;
      this.onGraceExpired(room.code, seatIndex);
    }, this.graceMs);
  }

  private onGraceExpired(code: string, seatIndex: PlayerIndex): void {
    const room = this.rooms.get(code);
    if (!room || room.status !== 'playing') return;
    if (room.clock && room.clock.running !== null) return;
    const seat = room.seats[seatIndex];
    if (!seat || seat.conn) return; // reconnected in time
    seat.disconnectTimer = null;
    seat.graceDeadline = null;
    if (this.inDraft(room)) {
      // A player who never came back during the draft loses the room.
      this.forfeitDraft(room, seatIndex);
      return;
    }
    if (!room.state) return;
    const action: GameAction = { type: 'forfeit', side: seatIndex };
    const result = applyAction(room.state, action);
    if (result.ok) this.commit(room, result.state, result.events, { kind: 'action', actions: [action] });
    this.broadcastPresence(room);
    this.maybeCleanup(room);
  }

  /** Award a draft-phase win to the opponent of a seat that dropped out. */
  private forfeitDraft(room: Room, seatIndex: PlayerIndex): void {
    if (!room.draft || room.state) return;
    const draft = room.draft;
    const seat0 = room.seats[0];
    const seat1 = room.seats[1];
    if (!seat0 || !seat1) return;
    this.clearDraftTimer(room);
    const loser = room.seats[seatIndex];
    if (loser) {
      loser.conn = null;
      loser.graceDeadline = null;
    }
    // Build the real draft match, then forfeit through the engine so stats,
    // analytics and the end screen all follow the normal path.
    room.draft = null;
    room.analyticsDraftId ??= randomUUID();
    room.state = createDraftMatch({
      seed: this.seed() >>> 0,
      names: [seat0.name, seat1.name],
      decks: [draft.decks[0], draft.decks[1]],
      firstRound: true,
    });
    room.status = 'playing';
    room.initialState = room.state;
    this.startAnalytics(room, room.state, room.analyticsDraftId, true);
    const action: GameAction = { type: 'forfeit', side: seatIndex };
    const result = applyAction(room.state, action);
    if (result.ok) {
      this.commit(room, result.state, result.events, { kind: 'action', actions: [action] });
    } else {
      this.deleteRoom(room);
    }
  }

  /* ---------- rematch ---------- */

  private onRematch(conn: Conn): void {
    const bound = this.binding(conn);
    if (!bound) return;
    const { room, seat } = bound;
    if (room.status !== 'over' || !room.state) {
      this.reject(conn, 'Rematch is only available after the duel ends.');
      return;
    }
    if (room.rematch[seat]) return; // already voted
    room.rematch[seat] = true;
    const foe: PlayerIndex = seat === 0 ? 1 : 0;
    if (room.seats[foe]?.isBot || (room.rematch[foe] && room.seats[foe]?.conn)) {
      this.beginRoom(room);
      return;
    }
    this.broadcastRematchState(room);
  }

  private broadcastRematchState(room: Room): void {
    for (const i of SEAT_INDEXES) {
      const conn = room.seats[i]?.conn;
      if (!conn) continue;
      const foe: PlayerIndex = i === 0 ? 1 : 0;
      this.send(conn, { type: 'rematchState', offered: room.rematch[i], accepted: room.rematch[foe] });
    }
  }

  /* ---------- match lifecycle ---------- */

  /** Start a room: Drafts rooms open the draft phase first; other modes start the match at once. */
  private beginRoom(room: Room): void {
    if (room.mode === 'drafts') {
      this.startDraft(room);
      return;
    }
    this.startMatch(room);
  }

  /* ---------- draft phase (Drafts mode) ---------- */

  private startDraft(room: Room): void {
    if (room.status === 'over') this.rotateMatchIdentity(room);
    const fresh = this.newDraft(room);
    room.draft = fresh;
    room.state = null;
    room.initialState = null;
    room.analytics = null;
    room.analyticsDraftId = room.matchId;
    this.resetRoomForNewGame(room);
    this.scheduleDraftBot(room);
    this.sendDraft(room, 0);
    this.sendDraft(room, 1);
    this.broadcastPresence(room);
    this.persistRoom(room);
  }

  private newDraft(room: Room): RoomDraft {
    const seeds: number[] = [];
    for (let round = 1; round <= DRAFT_ROUNDS; round++) {
      seeds.push(round === 1 ? this.seed() >>> 0 : (this.seed() >>> 0) ^ Math.imul(round, 0x9e3779b1));
    }
    const classes = this.matchClasses(room, seeds[0] ?? 0);
    // The draft deals the whole standard pool once across its 10 global rounds.
    const globalOrder = shuffleWithRng(STANDARD_POOL, (seeds[0] ?? 0) >>> 0).items;
    return {
      seeds,
      rounds: [1, 1],
      decks: [[], []],
      finished: [false, false],
      botTimer: null,
      classes,
      globalOrder,
    };
  }

  private clearDraftTimer(room: Room): void {
    const draft = room.draft;
    if (!draft) return;
    if (draft.botTimer) {
      clearTimeout(draft.botTimer);
      draft.botTimer = null;
    }
  }

  private scheduleDraftBot(room: Room): void {
    const draft = room.draft;
    if (!draft) return;
    const botSeat = this.botSeatIndex(room);
    if (botSeat === null || draft.finished[botSeat]) return;
    if (this.humanOpponentInGrace(room, botSeat)) return;
    if (draft.botTimer) return; // already armed for this round
    draft.botTimer = setTimeout(() => {
      draft.botTimer = null;
      const current = this.rooms.get(room.code);
      if (!current || !current.draft || current.draft.finished[botSeat]) return;
      this.botDraftPick(current, botSeat);
    }, this.botDelayMs);
  }

  private botDraftPick(room: Room, seat: PlayerIndex): void {
    const draft = room.draft;
    if (!draft || draft.finished[seat]) return;
    if (this.humanOpponentInGrace(room, seat)) return;
    const offer = draftOfferFor(draft, seat, draft.rounds[seat]);
    if (this.pickDraftCards(room, seat, offer.slice(0, draftPicksFor(draft, draft.rounds[seat])))) {
      this.advanceDraft(room);
    }
  }

  private onDraftPick(conn: Conn, rawCardIds: string[]): void {
    const bound = this.binding(conn);
    if (!bound) return;
    const { room, seat } = bound;
    const draft = room.draft;
    if (!draft || room.state) {
      this.reject(conn, 'Draft picks are only accepted during the draft.');
      return;
    }
    const picked = this.pickDraftCards(room, seat, rawCardIds);
    if (!picked) return;
    this.advanceDraft(room);
  }

  /** Validate and record one seat's picks for its current round. Returns false and rejects on bad input. */
  private pickDraftCards(room: Room, seat: PlayerIndex, rawCardIds: string[]): boolean {
    const draft = room.draft;
    if (!draft) return false;
    if (draft.finished[seat]) return false;
    const round = draft.rounds[seat];
    const ids = rawCardIds as CardId[];
    const offer = draftOfferFor(draft, seat, round);
    const picks = draftPicksFor(draft, round);
    const valid =
      ids.length === picks &&
      new Set(ids).size === picks &&
      ids.every(id => offer.includes(id));
    if (!valid) {
      const conn = room.seats[seat]?.conn;
      if (conn) this.reject(conn, `Pick exactly ${picks} different cards from the ${offer.length} offered.`);
      return false;
    }
    draft.decks[seat].push(...ids);
    room.analyticsDraftId ??= randomUUID();
    if (!room.seats[seat]?.isBot) {
      try {
        this.recordDraftPick?.({
          draftId: room.analyticsDraftId,
          seat,
          round,
          offer: offer.slice(),
          picks: ids.slice(),
          atMs: Date.now(),
        });
      } catch (err) {
        console.error('Failed to record draft analytics:', err);
      }
    }
    draft.rounds[seat] = round + 1;
    if (draft.rounds[seat] > draftConfig().rounds) draft.finished[seat] = true;
    this.persistRoom(room, { atMs: Date.now(), seat, kind: 'draftPick', payload: ids });
    return true;
  }

  /**
   * After a pick: each seat advances independently to its next round, so the
   * picker gets the next offer immediately. Only the match start waits for both
   * seats to have picked all DRAFT_ROUNDS rounds.
   */
  private advanceDraft(room: Room): void {
    const draft = room.draft;
    if (!draft) return;
    if (draft.finished[0] && draft.finished[1]) {
      this.beginDraftMatch(room);
      return;
    }
    // Notify both seats of the updated offers/progress.
    this.sendDraft(room, 0);
    this.sendDraft(room, 1);
    this.scheduleDraftBot(room);
  }

  private beginDraftMatch(room: Room): void {
    const draft = room.draft;
    const seat0 = room.seats[0];
    const seat1 = room.seats[1];
    if (!draft || !seat0 || !seat1) return;
    this.clearDraftTimer(room);
    room.draft = null;
    const seed = this.seed() >>> 0;
    room.state = createDraftMatch({
      seed,
      names: [seat0.name, seat1.name],
      decks: [draft.decks[0], draft.decks[1]],
      firstRound: true,
      classes: draft.classes,
    });
    this.alternateFirstSeat(room);
    room.analyticsDraftId = room.analyticsDraftId ?? randomUUID();
    this.startAnalytics(room, room.state, room.analyticsDraftId, true);
    this.startRoomMatch(room);
  }

  private draftViewFor(room: Room, seat: PlayerIndex): DraftView | null {
    const draft = room.draft;
    if (!draft) return null;
    const foe: PlayerIndex = seat === 0 ? 1 : 0;
    const cfg = draftConfig();
    const round = Math.min(draft.rounds[seat], cfg.rounds);
    return {
      mode: 'drafts',
      round,
      totalRounds: cfg.rounds,
      offer: draft.finished[seat] ? [] : draftOfferFor(draft, seat, round),
      picksPerRound: draftPicksFor(draft, round),
      deck: draft.decks[seat].slice(),
      deckSize: cfg.deckSize,
      waiting: draft.finished[seat],
      foePicked: draft.finished[foe],
      classRound: round === DRAFT_CLASS_ROUND,
    };
  }

  private sendDraft(room: Room, seat: PlayerIndex): void {
    const conn = room.seats[seat]?.conn;
    const draft = this.draftViewFor(room, seat);
    if (!conn || !draft) return;
    this.send(conn, { type: 'draftState', draft });
  }

  /**
   * Classes for a match: every seat gets one (a missing choice falls back
   * deterministically from the seed).
   */
  private matchClasses(room: Room, seed: number): [ClassId | null, ClassId | null] {
    const pick = (seat: Seat | null, index: PlayerIndex): ClassId | null => {
      if (!seat) return null;
      return seat.classId ?? CLASS_IDS[(seed + index) % CLASS_IDS.length]!;
    };
    return [pick(room.seats[0], 0), pick(room.seats[1], 1)];
  }

  private startMatch(room: Room): void {
    const seat0 = room.seats[0];
    const seat1 = room.seats[1];
    if (!seat0 || !seat1) return;
    if (room.status === 'over') this.rotateMatchIdentity(room);
    this.clearDraftTimer(room);
    room.draft = null;
    const seed = this.seed() >>> 0;
    room.state = this.createRoomState(room, seed);
    this.alternateFirstSeat(room);
    room.analyticsDraftId = null;
    this.startAnalytics(room, room.state, room.matchId, false);
    this.startRoomMatch(room);
  }

  /**
   * Build the engine state for a room: custom decks (timed/ranked) go through
   * the explicit-deck initializer, everything else through the mode's own one.
   */
  private createRoomState(room: Room, seed: number): GameState {
    const seat0 = room.seats[0];
    const seat1 = room.seats[1];
    if (!seat0 || !seat1) throw new Error('Cannot start a match without two seats.');
    const classes = this.matchClasses(room, seed);
    const [deck0, deck1] = room.decks;
    return createMatch({
      seed,
      names: [seat0.name, seat1.name],
      firstRound: true,
      mode: room.mode,
      classes,
      ...(deck0 && deck1
        ? { decks: [expandDeckForMatch(deck0.cards, seed), expandDeckForMatch(deck1.cards, seed)] as const }
        : {}),
    });
  }

  /**
   * Repeat pairings alternate the opening seat: whoever did not open the last
   * match between these two accounts opens this one. Persisted in seat_history
   * so it holds across rooms and sessions.
   */
  private alternateFirstSeat(room: Room): void {
    const state = room.state;
    const seat0 = room.seats[0];
    const seat1 = room.seats[1];
    if (!state || !seat0?.userId || !seat1?.userId) return;
    if (!this.seatHistory) return;
    try {
      const [userA, userB] = [seat0.userId, seat1.userId].sort();
      const lastFirst = this.seatHistory.lastFirst(userA, userB);
      const currentFirst = state.firstSeat === 0 ? seat0.userId : seat1.userId;
      const nextFirst = lastFirst === currentFirst
        ? (currentFirst === seat0.userId ? seat1.userId : seat0.userId)
        : currentFirst;
      state.firstSeat = nextFirst === seat0.userId ? 0 : 1;
      state.active = state.firstSeat;
      this.seatHistory.recordFirst(userA, userB, nextFirst);
    } catch (err) {
      console.error('Failed to alternate the opening seat:', err);
    }
  }

  /** Clear per-match room state before a new match or draft begins. */
  private resetRoomForNewGame(room: Room): void {
    room.status = 'playing';
    room.paused = false;
    room.pausedRemainingMs = null;
    room.rematch = [false, false];
    room.stats = [
      { damageDealt: 0, damageBlocked: 0 },
      { damageDealt: 0, damageBlocked: 0 },
    ];
    room.statsRecorded = false;
    this.clearClockTimers(room);
    room.clock = null;
    if (room.cleanupTimer) {
      clearTimeout(room.cleanupTimer);
      room.cleanupTimer = null;
    }
    // seq keeps increasing across a rematch (0 + 1 for the first match);
    // clients adopt initial=true snapshots regardless of seq.
    room.seq += 1;
  }

  /** Common bookkeeping once a room's match state exists (fresh match or draft handoff). */
  private startRoomMatch(room: Room): void {
    this.resetRoomForNewGame(room);
    room.startedAt = Date.now();
    // The exact replay starts here: after the opening seat flip and any draft.
    room.initialState = room.state;
    const clockSeconds = room.clockSeconds;
    if (clockSeconds !== null && this.botSeatIndex(room) === null) {
      room.clock = createMatchClock(clockSeconds);
      this.syncClock(room);
    } else {
      room.clock = null;
      this.startTurnTimer(room);
    }
    this.sendUpdate(room, 0, [], true);
    this.sendUpdate(room, 1, [], true);
    this.broadcastMatchDecks(room);
    this.broadcastPresence(room);
    this.broadcastClock(room);
    this.scheduleBot(room);
    this.persistRoom(room);
  }

  private botSeatIndex(room: Room): PlayerIndex | null {
    for (const i of SEAT_INDEXES) {
      if (room.seats[i]?.isBot) return i;
    }
    return null;
  }

  /** True when the bot's human opponent is disconnected but still inside reconnect grace. */
  private humanOpponentInGrace(room: Room, botSeat: PlayerIndex): boolean {
    const foe = room.seats[botSeat === 0 ? 1 : 0];
    return foe != null && !foe.isBot && foe.conn === null && foe.graceDeadline !== null;
  }

  private clearBotTimer(room: Room): void {
    if (room.botTimer) {
      clearTimeout(room.botTimer);
      room.botTimer = null;
    }
  }

  private scheduleBot(room: Room): void {
    this.clearBotTimer(room);
    if (room.paused) return;
    const botSeat = this.botSeatIndex(room);
    if (botSeat === null || this.humanOpponentInGrace(room, botSeat)) return;
    room.botTimer = setTimeout(() => {
      room.botTimer = null;
      this.runBot(room.code, botSeat);
    }, this.botDelayMs);
  }

  /** Re-arm the bot timer after a pause if the bot still has an action to take. */
  private maybeScheduleBot(room: Room): void {
    if (room.paused || room.status !== 'playing' || !room.state) return;
    const botSeat = this.botSeatIndex(room);
    if (botSeat === null) return;
    const acting = room.state.planning ? !room.state.ready[botSeat] : room.state.active === botSeat;
    if (acting) this.scheduleBot(room);
  }

  private runBot(code: string, seatIndex: PlayerIndex): void {
    const room = this.rooms.get(code);
    if (!room || room.status !== 'playing' || !room.state || room.paused) return;
    if (this.humanOpponentInGrace(room, seatIndex)) return;
    const state = room.state;
    if (state.status !== 'playing') return;

    const difficulty = room.botDifficulty ?? 'hard';
    if (state.planning) {
      if (state.ready[seatIndex]) return;
      const planned = botPlan(state, seatIndex, difficulty);
      let next = planned.state;
      const events = [...planned.events];
      const actions: GameAction[] = [...planned.actions];
      const action: GameAction = { type: 'endTurn', side: seatIndex };
      const ready = applyAction(next, action);
      if (ready.ok) {
        next = ready.state;
        events.push(...ready.events);
        actions.push(action);
      }
      this.commit(room, next, events, { kind: 'action', actions });
      return;
    }

    if (state.active !== seatIndex) return;
    const planned = botPlan(state, seatIndex, difficulty);
    let next = planned.state;
    const events = [...planned.events];
    const actions: GameAction[] = [...planned.actions];
    const action: GameAction = { type: 'endTurn', side: seatIndex };
    const ended = applyAction(next, action);
    if (ended.ok) {
      next = ended.state;
      events.push(...ended.events);
      actions.push(action);
    }
    this.commit(room, next, events, { kind: 'action', actions });
  }

  private startTurnTimer(room: Room): void {
    this.resumeTurnTimer(room, this.turnTimeFor(room.mode));
  }

  private resumeTurnTimer(room: Room, durationMs: number): void {
    this.clearTurnTimer(room);
    if (room.status !== 'playing' || room.paused) {
      room.deadline = null;
      return;
    }
    const delay = Math.max(1, durationMs);
    room.deadline = Date.now() + delay;
    room.turnTimer = setTimeout(() => {
      room.turnTimer = null;
      this.onTurnTimeout(room.code);
    }, delay);
  }

  private clearTurnTimer(room: Room): void {
    if (room.turnTimer) {
      clearTimeout(room.turnTimer);
      room.turnTimer = null;
    }
  }

  /* ---------- match clock (timed / ranked) ---------- */

  /** Start or stop the room clock for the current engine state and re-arm its timers. */
  private syncClock(room: Room): void {
    const clock = room.clock;
    if (!clock) return;
    const now = Date.now();
    const state = room.state;
    if (room.status !== 'playing' || !state || state.planning) {
      stopMatchClock(clock, now);
    } else {
      startMatchClock(clock, state.active, now);
    }
    this.armClock(room);
  }

  /** Schedule the running clock's timeout and its periodic broadcast. */
  private armClock(room: Room): void {
    this.clearClockTimers(room);
    const clock = room.clock;
    if (!clock || clock.running === null || room.status !== 'playing') return;
    const remaining = clockRemainingMs(clock, clock.running, Date.now());
    room.clockTimer = setTimeout(() => {
      room.clockTimer = null;
      this.onClockTimeout(room.code);
    }, Math.max(1, remaining));
    room.clockTickTimer = setInterval(() => this.broadcastClock(room), CLOCK_BROADCAST_MS);
  }

  private clearClockTimers(room: Room): void {
    if (room.clockTimer) {
      clearTimeout(room.clockTimer);
      room.clockTimer = null;
    }
    if (room.clockTickTimer) {
      clearInterval(room.clockTickTimer);
      room.clockTickTimer = null;
    }
  }

  /** Charge and stop the clock (match over or room closed). */
  private stopClock(room: Room): void {
    this.clearClockTimers(room);
    if (room.clock) stopMatchClock(room.clock, Date.now());
  }

  private onClockTimeout(code: string): void {
    const room = this.rooms.get(code);
    if (!room || room.status !== 'playing' || !room.state || !room.clock || room.paused) return;
    const clock = room.clock;
    const loser = expiredSeat(clock, Date.now());
    if (loser === null) {
      this.armClock(room);
      return;
    }
    const result = timeoutMatch(room.state, loser);
    if (!result) return;
    this.commit(room, result.state, result.events, { kind: 'timeout', loser });
    this.maybeCleanup(room);
  }

  private broadcastClock(room: Room): void {
    for (const seat of SEAT_INDEXES) this.sendClock(room, seat);
  }

  private sendClock(room: Room, seat: PlayerIndex): void {
    const conn = room.seats[seat]?.conn;
    const clock = room.clock;
    if (!conn || !clock) return;
    this.send(conn, clockStateFor(clock, seat, Date.now()));
  }

  private onTurnTimeout(code: string): void {
    const room = this.rooms.get(code);
    if (!room || room.status !== 'playing' || !room.state || room.paused) return;
    if (room.state.planning) {
      let state = room.state;
      const events: GameEvent[] = [];
      const actions: GameAction[] = [];
      for (const side of SEAT_INDEXES) {
        if (!state.planning || state.ready[side]) continue;
        const action: GameAction = { type: 'endTurn', side };
        const result = applyAction(state, action);
        if (result.ok) {
          state = result.state;
          events.push(...result.events);
          actions.push(action);
        }
      }
      if (events.length > 0) this.commit(room, state, events, { kind: 'action', actions });
      return;
    }
    const action: GameAction = { type: 'endTurn', side: room.state.active };
    const result = applyAction(room.state, action);
    if (result.ok) this.commit(room, result.state, result.events, { kind: 'action', actions: [action] });
  }

  /** Store the new authoritative state, manage the turn timer, and broadcast the update. */
  private commit(room: Room, newState: GameState, events: GameEvent[], recorded?: EngineCommit): void {
    const prevActive = room.state?.active;
    const prevPlanning = room.state?.planning;
    room.state = newState;
    accumulateEvents(room.stats, events);
    room.analytics?.ingest(events, Date.now());
    // Keep the room lifecycle in sync with the engine state (rematch and
    // cleanup both key off room.status === 'over').
    room.status = newState.status === 'over' ? 'over' : 'playing';
    room.seq += 1;
    // The exact replay trail: what the engine was asked to do, not just its events.
    const trail: Omit<MatchTrailEntry, 'seq'> | null = recorded
      ? {
          atMs: Date.now(),
          seat: recorded.kind === 'timeout' ? recorded.loser : recorded.actions[0]?.side ?? prevActive ?? newState.active,
          kind: recorded.kind,
          payload: recorded.kind === 'timeout' ? { loser: recorded.loser } : recorded.actions,
        }
      : null;
    let ratingChanges: RatingChange[] = [];
    if (newState.status !== 'playing') {
      this.clearTurnTimer(room);
      this.clearBotTimer(room);
      this.stopClock(room);
      room.deadline = null;
      room.paused = false;
      room.pausedRemainingMs = null;
      // The final action is not persisted (the row is deleted), so hand it to the replay directly.
      ratingChanges = this.finishMatch(room, trail ?? undefined);
    } else if (prevActive !== newState.active || prevPlanning !== newState.planning) {
      if (room.clock) this.syncClock(room);
      else this.startTurnTimer(room);
    }
    if (newState.status === 'playing' && !newState.planning && !room.paused) {
      const botSeat = this.botSeatIndex(room);
      if (botSeat !== null && newState.active === botSeat) this.scheduleBot(room);
    }
    this.broadcastUpdate(room, events);
    if (room.clock) this.broadcastClock(room);
    for (const change of ratingChanges) this.sendRatingUpdate(room, change);
    if (room.status === 'over') {
      this.matchStore?.delete(room.matchId);
    } else if (trail) {
      this.persistRoom(room, trail);
    } else {
      this.persistRoom(room);
    }
  }

  /** Persist per-mode stats for both seats. `winner` overrides the engine winner (draft forfeits). */
  private recordMatchStats(room: Room, mode: GameMode, winner?: PlayerIndex | null): void {
    if (!this.recordMatch) return;
    // Bot matches are practice: no stats rows for either seat.
    if (SEAT_INDEXES.some(i => room.seats[i]?.isBot === true)) return;
    const winSeat = winner === undefined ? room.state?.winner ?? null : winner;
    const records: MatchRecord[] = [];
    for (const i of SEAT_INDEXES) {
      const seat = room.seats[i];
      if (!seat?.userId) continue;
      records.push({
        userId: seat.userId,
        mode,
        classId: room.state?.players[i].classId ?? seat.classId,
        won: winSeat === i,
        damageDealt: room.stats[i].damageDealt,
        damageBlocked: room.stats[i].damageBlocked,
      });
    }
    if (records.length === 0) return;
    try {
      this.recordMatch(records);
    } catch (err) {
      console.error('Failed to record match stats:', err);
    }
  }

  /** True while the account row still exists (a match can finish during or after deletion). */
  private userExists(userId: string): boolean {
    return this.db?.prepare('SELECT 1 AS ok FROM user WHERE id = ?').get(userId) !== undefined;
  }

  /**
   * End-of-match bookkeeping, once per match: mode stats, analytics, replay
   * ownership, daily attempt and ranked rating. Returns the rating changes to
   * push to the seats.
   */
  private finishMatch(room: Room, finalTrail?: Omit<MatchTrailEntry, 'seq'>): RatingChange[] {
    if (room.statsRecorded) return [];
    room.statsRecorded = true;
    const state = room.state;
    if (!state) return [];
    this.recordMatchStats(room, room.mode, state.winner);
    const analytics = this.finishAnalytics(room);
    if (!this.db) return [];
    try {
      this.recordReplayEntry(room, state, analytics, finalTrail);
    } catch (err) {
      console.error('Failed to record replay:', err);
    }
    try {
      this.recordDailyResult(room, state);
    } catch (err) {
      console.error('Failed to record daily attempt:', err);
    }
    try {
      return this.recordRankedResult(room, state);
    } catch (err) {
      console.error('Failed to record ranked result:', err);
      return [];
    }
  }

  /** Anonymous replay log plus ownership rows for the human seats. */
  private recordReplayEntry(
    room: Room,
    state: GameState,
    analytics: AnalyticsMatchRecord | null,
    finalTrail?: Omit<MatchTrailEntry, 'seq'>,
  ): void {
    const db = this.db;
    if (!db || !analytics) return;
    const descriptor = (seatIndex: PlayerIndex): ReplaySeatDescriptor => ({
      classId: state.players[seatIndex].classId,
      isBot: room.seats[seatIndex]?.isBot === true,
    });
    const owners = SEAT_INDEXES.flatMap(seatIndex => {
      const userId = room.seats[seatIndex]?.userId;
      return userId && !room.seats[seatIndex]?.isBot && this.userExists(userId)
        ? [{ userId, seat: seatIndex }]
        : [];
    });
    if (owners.length === 0) return;
    // The trail survives restarts (SQLite), unlike the in-memory analytics
    // timeline. The final action was never persisted, so append it here.
    const actions = this.matchStore?.trailFor(room.matchId) ?? [];
    if (finalTrail) actions.push({ seq: (actions[actions.length - 1]?.seq ?? 0) + 1, ...finalTrail });
    // Only store exact data that actually reproduces the final board; a missing
    // or corrupt trail degrades the replay to its timeline instead of lying.
    // Names are stripped: the log stays anonymous, seat names come from ownership.
    const expected = anonymizeReplayState(state);
    const initial = room.initialState ? anonymizeReplayState(room.initialState) : null;
    const initialState = initial && replayMatches(initial, actions, expected) ? initial : null;
    recordReplay(db, {
      matchId: room.matchId,
      mode: room.mode,
      version: getMeta().version,
      startedAt: room.startedAt,
      endedAt: analytics.endedAt,
      seed: state.seed,
      firstSeat: state.firstSeat,
      seats: [descriptor(0), descriptor(1)],
      timeline: analytics.timeline,
      initialState,
      actions: initialState ? actions : null,
      winner: state.winner,
      reason: state.reason ?? 'hp',
      owners,
    });
  }

  /** Store a daily attempt for every human seat of a daily match. */
  private recordDailyResult(room: Room, state: GameState): void {
    const db = this.db;
    const date = room.dailyDate;
    if (!db || !date) return;
    for (const seatIndex of SEAT_INDEXES) {
      const seat = room.seats[seatIndex];
      if (!seat?.userId || seat.isBot || !this.userExists(seat.userId)) continue;
      recordDailyAttempt(db, {
        userId: seat.userId,
        date,
        won: state.winner === seatIndex,
        rounds: state.turn,
        damage: room.stats[seatIndex].damageDealt,
        hpLeft: state.players[seatIndex].hp,
      });
    }
  }

  /** Move rating for a human-vs-human ranked result and return both changes. */
  private recordRankedResult(room: Room, state: GameState): RatingChange[] {
    const db = this.db;
    if (!db || room.mode !== 'ranked' || state.winner === null) return [];
    const winnerSeat = state.winner;
    const loserSeat: PlayerIndex = winnerSeat === 0 ? 1 : 0;
    const winner = room.seats[winnerSeat];
    const loser = room.seats[loserSeat];
    if (!winner?.userId || !loser?.userId || winner.isBot || loser.isBot) return [];
    if (!this.userExists(winner.userId) || !this.userExists(loser.userId)) return [];
    return recordRankedMatch(db, {
      matchId: room.matchId,
      winnerId: winner.userId,
      loserId: loser.userId,
      now: Date.now(),
    });
  }

  private sendRatingUpdate(room: Room, change: RatingChange): void {
    const seatIndex = SEAT_INDEXES.find(i => room.seats[i]?.userId === change.userId);
    if (seatIndex === undefined) return;
    this.send(room.seats[seatIndex]?.conn ?? null, {
      type: 'ratingUpdate',
      delta: change.delta,
      rating: change.rating,
      season: change.season,
    });
  }

  /** Start an anonymous analytics session for a freshly started match. */
  private startAnalytics(room: Room, state: GameState, id: string, draft: boolean): void {
    if (!this.recordAnalytics && !this.db) {
      room.analytics = null;
      return;
    }
    const seatFor = (i: PlayerIndex): AnalyticsMatchInit['seats'][number] => {
      const seat = room.seats[i];
      const type: AnalyticsSeatType = seat?.isBot ? 'bot' : 'human';
      const p = state.players[i];
      const deck: CardId[] = [...p.draw, ...p.hand, ...p.discard, ...p.queued].map(c => c.cardId);
      return { type, classId: p.classId, deck };
    };
    room.analytics = new MatchAnalytics(
      {
        id,
        mode: room.mode,
        ruleset: 'standard',
        seats: [seatFor(0), seatFor(1)],
        draft,
        firstRound: state.planning,
        startedAt: Date.now(),
      },
      state,
    );
  }

  /** Finish and hand off the analytics record for a finished match (once). */
  private finishAnalytics(room: Room): AnalyticsMatchRecord | null {
    const session = room.analytics;
    if (!session) return null;
    room.analytics = null;
    const state = room.state;
    if (!state) return null;
    try {
      const record = session.finish({
        endedAt: Date.now(),
        endReason: state.reason ?? 'hp',
        winnerSeat: state.winner,
        state,
      });
      this.recordAnalytics?.(record);
      return record;
    } catch (err) {
      console.error('Failed to record match analytics:', err);
      return null;
    }
  }

  /* ---------- sending ---------- */

  private send(conn: Conn | null, msg: ServerMessage): void {
    if (!conn || conn.ws.readyState !== WebSocket.OPEN) return;
    try {
      conn.ws.send(JSON.stringify(msg));
    } catch {
      // Socket went away; the close handler cleans up.
    }
  }

  private sendError(conn: Conn, code: ErrorCode, message: string): void {
    this.send(conn, { type: 'error', code, message });
  }

  private reject(conn: Conn, message: string): void {
    this.send(conn, { type: 'actionRejected', code: 'ILLEGAL_ACTION', message });
  }

  /** Optional host callbacks: a throwing lookup must never break a room or a socket. */
  private resolveAvatarUrl(userId: string): string | null {
    try {
      return this.avatarUrl?.(userId) ?? null;
    } catch (err) {
      console.error('Failed to resolve avatar URL:', err);
      return null;
    }
  }

  private ratingFor(userId: string): number | null {
    try {
      return this.playerRating?.(userId) ?? null;
    } catch (err) {
      console.error('Failed to resolve player rating:', err);
      return null;
    }
  }

  private sendUpdate(room: Room, seatIndex: PlayerIndex, events: GameEvent[], initial: boolean): void {
    const seat = room.seats[seatIndex];
    const state = room.state;
    if (!seat || !seat.conn || !state) return;
    const rankInfo = [room.seats[0]?.userId, room.seats[1]?.userId].map(userId =>
      userId ? this.playerRank?.(userId, room.mode) ?? null : null,
    );
    const snapshot = toSnapshot(state, seatIndex, {
      seq: room.seq,
      deadline: room.deadline,
      serverNow: Date.now(),
      turnTimeMs: this.turnTimeFor(room.mode),
      avatars: [room.seats[0]?.avatarUrl ?? null, room.seats[1]?.avatarUrl ?? null],
      wins: [rankInfo[0]?.wins ?? 0, rankInfo[1]?.wins ?? 0],
      winsRank: [rankInfo[0]?.rank ?? null, rankInfo[1]?.rank ?? null],
      isBot: [room.seats[0]?.isBot === true, room.seats[1]?.isBot === true],
      paused: room.paused,
      pausedRemainingMs: room.pausedRemainingMs,
    });
    this.send(seat.conn, {
      type: 'matchUpdate',
      snapshot,
      events: redactEventsFor(events, seatIndex),
      initial,
    });
  }

  private broadcastUpdate(room: Room, events: GameEvent[]): void {
    for (const seat of SEAT_INDEXES) this.sendUpdate(room, seat, events, false);
  }

  /**
   * The custom decks in play, as summaries (seat, name, class, cards, power).
   * Both players can inspect either deck; hands and piles never travel here.
   */
  private sendMatchDecks(room: Room, seatIndex: PlayerIndex): void {
    const conn = room.seats[seatIndex]?.conn;
    if (!conn) return;
    const decks: MatchDeckSummary[] = [];
    for (const seat of SEAT_INDEXES) {
      const deck = room.decks[seat];
      if (deck) decks.push({ seat, name: deck.name, classId: deck.classId, cards: deck.cards, power: deck.power });
    }
    if (decks.length > 0) this.send(conn, { type: 'matchDecks', decks });
  }

  private broadcastMatchDecks(room: Room): void {
    for (const seat of SEAT_INDEXES) this.sendMatchDecks(room, seat);
  }

  private broadcastPresence(room: Room): void {
    const connected: [boolean, boolean] = [
      !!room.seats[0]?.conn || room.seats[0]?.isBot === true,
      !!room.seats[1]?.conn || room.seats[1]?.isBot === true,
    ];
    const deadlines = SEAT_INDEXES.map(i => room.seats[i]?.graceDeadline).filter((d): d is number => d != null);
    const graceDeadline = deadlines.length > 0 ? Math.max(...deadlines) : null;
    for (const i of SEAT_INDEXES) {
      const conn = room.seats[i]?.conn;
      if (conn) this.send(conn, { type: 'presence', connected, graceDeadline });
    }
  }

  /* ---------- binding helpers ---------- */

  private binding(conn: Conn): { room: Room; seat: PlayerIndex } | null {
    if (!conn.roomCode || conn.seat === null) {
      this.sendError(conn, 'NOT_IN_ROOM', 'Join a room first.');
      return null;
    }
    const room = this.rooms.get(conn.roomCode);
    if (!room) {
      this.clearConn(conn);
      this.sendError(conn, 'NOT_IN_ROOM', 'That room no longer exists.');
      return null;
    }
    return { room, seat: conn.seat };
  }

  /** Bind a connection to a seat, replacing any old connection on that seat. */
  private bindSeat(room: Room, seatIndex: PlayerIndex, conn: Conn): void {
    const seat = room.seats[seatIndex];
    if (!seat) return;
    if (seat.conn && seat.conn !== conn) {
      const old = seat.conn;
      old.roomCode = null;
      old.seat = null;
      seat.conn = null;
      try {
        old.ws.close(4001, 'Session resumed elsewhere');
      } catch {
        // already closed
      }
    }
    seat.conn = conn;
    conn.roomCode = room.code;
    conn.seat = seatIndex;
    if (seat.disconnectTimer) {
      clearTimeout(seat.disconnectTimer);
      seat.disconnectTimer = null;
    }
    seat.graceDeadline = null;
    if (room.cleanupTimer) {
      clearTimeout(room.cleanupTimer);
      room.cleanupTimer = null;
    }
  }

  /** Detach a connection from its seat without starting a disconnect grace timer. */
  private detachConn(conn: Conn): void {
    if (!conn.roomCode || conn.seat === null) {
      this.clearConn(conn);
      return;
    }
    const room = this.rooms.get(conn.roomCode);
    const seatIndex = conn.seat;
    this.clearConn(conn);
    const seat = room?.seats[seatIndex];
    if (seat && seat.conn === conn) {
      seat.conn = null;
      if (seat.disconnectTimer) {
        clearTimeout(seat.disconnectTimer);
        seat.disconnectTimer = null;
      }
      seat.graceDeadline = null;
    }
  }

  private clearConn(conn: Conn): void {
    conn.roomCode = null;
    conn.seat = null;
  }

  /* ---------- live-match persistence ---------- */

  /** Add a room to both lookup maps. */
  private registerRoom(room: Room): void {
    this.rooms.set(room.code, room);
    this.roomsByMatchId.set(room.matchId, room);
  }

  /** A rematch is a new match: drop the finished record and mint a new identity. */
  private rotateMatchIdentity(room: Room): void {
    this.matchStore?.delete(room.matchId);
    this.roomsByMatchId.delete(room.matchId);
    room.matchId = randomUUID();
    room.startedAt = Date.now();
    this.roomsByMatchId.set(room.matchId, room);
  }

  /** Write the room to SQLite; a persistence failure never breaks the game loop. */
  private persistRoom(room: Room, trail?: Omit<MatchTrailEntry, 'seq'>): void {
    if (!this.matchStore) return;
    try {
      // Only a live engine match has an initial state; a draft row keeps none.
      this.matchStore.save(this.storedMatch(room), trail, room.state ? room.initialState : null);
    } catch (err) {
      console.error('Failed to persist match:', err);
    }
  }

  private storedSeat(seat: Seat | null): StoredSeat | null {
    if (!seat) return null;
    return {
      token: seat.token,
      name: seat.name,
      userId: seat.userId,
      avatarUrl: seat.avatarUrl,
      isBot: seat.isBot === true,
      classId: seat.classId,
    };
  }

  /** Plain-JSON view of a room: no timers, sockets or runtime handles. */
  private storedMatch(room: Room): StoredMatch {
    const draft: StoredDraft | null = room.draft
      ? {
          seeds: room.draft.seeds,
          rounds: room.draft.rounds,
          decks: room.draft.decks,
          finished: room.draft.finished,
          classes: room.draft.classes,
          globalOrder: room.draft.globalOrder,
        }
      : null;
    return {
      version: MATCH_RECORD_VERSION,
      matchId: room.matchId,
      roomCode: room.code,
      mode: room.mode,
      status: room.status,
      startedAt: room.startedAt,
      updatedAt: Date.now(),
      seats: [this.storedSeat(room.seats[0]), this.storedSeat(room.seats[1])],
      state: room.state,
      draft,
      clockSeconds: room.clockSeconds,
      clock: room.clock,
      firstSeat: room.state?.firstSeat ?? 0,
      rematch: room.rematch,
      botDifficulty: room.botDifficulty,
      stats: room.stats,
      seq: room.seq,
      paused: room.paused,
      pausedRemainingMs: room.pausedRemainingMs,
      deadline: room.deadline,
      dailyDate: room.dailyDate,
      decks: room.decks,
      analyticsDraftId: room.analyticsDraftId,
    };
  }

  /** Live matches one account can rejoin, from SQLite (or memory without a db). */
  private activeMatchesFor(userId: string): ActiveMatchSummary[] {
    if (this.matchStore) {
      const matches: ActiveMatchSummary[] = [];
      for (const record of this.matchStore.activeForUser(userId)) {
        const summary = this.activeMatchSummary(record, userId);
        if (summary) matches.push(summary);
      }
      return matches;
    }
    const matches: ActiveMatchSummary[] = [];
    for (const room of this.rooms.values()) {
      if (room.status === 'over') continue;
      const seatIndex = SEAT_INDEXES.find(i => room.seats[i]?.userId === userId);
      if (seatIndex === undefined || (!room.state && !room.draft)) continue;
      matches.push(this.roomMatchSummary(room, seatIndex));
    }
    return matches;
  }

  private activeMatchSummary(record: StoredMatch, userId: string): ActiveMatchSummary | null {
    if (!record.state && !record.draft) return null;
    const seatIndex = SEAT_INDEXES.find(i => record.seats[i]?.userId === userId);
    if (seatIndex === undefined) return null;
    const foe = record.seats[seatIndex === 0 ? 1 : 0];
    return {
      matchId: record.matchId,
      mode: record.mode,
      opponent: foe?.name ?? 'Waiting',
      startedAt: record.startedAt,
    };
  }

  private roomMatchSummary(room: Room, seatIndex: PlayerIndex): ActiveMatchSummary {
    const foe = room.seats[seatIndex === 0 ? 1 : 0];
    return {
      matchId: room.matchId,
      mode: room.mode,
      opponent: foe?.name ?? 'Waiting',
      startedAt: room.startedAt,
    };
  }

  /** Active matches with their remaining clock time, for the GDPR account export. */
  activeMatchExportFor(userId: string): ActiveMatchExport[] {
    const now = Date.now();
    if (this.matchStore) {
      const matches: ActiveMatchExport[] = [];
      for (const record of this.matchStore.activeForUser(userId)) {
        const summary = this.activeMatchSummary(record, userId);
        const seatIndex = SEAT_INDEXES.find(i => record.seats[i]?.userId === userId);
        if (!summary || seatIndex === undefined) continue;
        matches.push({ ...summary, clock: this.clockExport(record.clock, seatIndex, now) });
      }
      return matches;
    }
    const matches: ActiveMatchExport[] = [];
    for (const room of this.rooms.values()) {
      if (room.status === 'over') continue;
      const seatIndex = SEAT_INDEXES.find(i => room.seats[i]?.userId === userId);
      if (seatIndex === undefined || (!room.state && !room.draft)) continue;
      matches.push({ ...this.roomMatchSummary(room, seatIndex), clock: this.clockExport(room.clock, seatIndex, now) });
    }
    return matches;
  }

  private clockExport(clock: MatchClock | null, seatIndex: PlayerIndex, now: number): ActiveMatchExport['clock'] {
    if (!clock) return null;
    const foe: PlayerIndex = seatIndex === 0 ? 1 : 0;
    return { yourMs: clockRemainingMs(clock, seatIndex, now), oppMs: clockRemainingMs(clock, foe, now) };
  }

  /** Restore persisted rooms and re-arm their timers after a restart. */
  private rehydrateMatches(): void {
    const store = this.matchStore;
    if (!store) return;
    const now = Date.now();
    for (const record of store.loadAll()) {
      if (now - record.updatedAt > this.maxLiveMatchAgeMs(record)) {
        // Older than any clock could still run: nobody can be playing it.
        store.delete(record.matchId);
        continue;
      }
      try {
        this.restoreRoom(record, store.initialJsonFor(record.matchId));
      } catch (err) {
        console.error('Failed to restore match, dropping it:', err);
        store.delete(record.matchId);
      }
    }
  }

  /** How long after its last write a persisted match can still be resumed. */
  private maxLiveMatchAgeMs(record: StoredMatch): number {
    // A clocked match cannot outlive both players' clocks (one per seat); a
    // turn-timer match has no overall clock, so a day without a write is the
    // backstop before the row counts as abandoned.
    const clockMs = record.clockSeconds !== null ? record.clockSeconds * 1000 * 2 : 0;
    return clockMs > 0 ? clockMs + this.graceMs + CLEANUP_EXTRA_MS : MAX_UNCLOCKED_MATCH_AGE_MS;
  }

  private restoreSeat(seat: StoredSeat | null): Seat {
    return {
      token: seat?.token ?? randomUUID(),
      name: seat?.name ?? 'Player',
      userId: seat?.userId ?? null,
      avatarUrl: seat?.avatarUrl ?? null,
      conn: null,
      disconnectTimer: null,
      graceDeadline: null,
      isBot: seat?.isBot === true,
      classId: seat?.classId ?? null,
    };
  }

  private restoreRoom(record: StoredMatch, initialJson: string | null): void {
    if (this.rooms.has(record.roomCode) || this.roomsByMatchId.has(record.matchId)) return;
    const seats: [Seat, Seat | null] = [
      this.restoreSeat(record.seats[0]),
      record.seats[1] ? this.restoreSeat(record.seats[1]) : null,
    ];
    const room: Room = {
      code: record.roomCode,
      mode: record.mode,
      status: record.status,
      seats,
      rematch: [record.rematch[0], record.rematch[1]],
      state: record.state,
      initialState: parseReplayInitial(initialJson),
      draft: record.draft ? { ...record.draft, botTimer: null } : null,
      seq: record.seq,
      turnTimer: null,
      deadline: record.deadline,
      cleanupTimer: null,
      botTimer: null,
      paused: record.paused,
      pausedRemainingMs: record.pausedRemainingMs,
      botDifficulty: record.botDifficulty,
      stats: [record.stats[0], record.stats[1]],
      statsRecorded: false,
      analytics: null,
      analyticsDraftId: record.analyticsDraftId,
      clockSeconds: record.clockSeconds,
      clock: record.clock,
      clockTimer: null,
      clockTickTimer: null,
      matchId: record.matchId,
      startedAt: record.startedAt,
      dailyDate: record.dailyDate,
      decks: [record.decks[0], record.decks[1]],
    };
    this.registerRoom(room);
    if (room.state) {
      this.startAnalytics(room, room.state, room.analyticsDraftId ?? room.matchId, room.mode === 'drafts');
    }
    if (room.draft) {
      this.armRestoredSeats(room);
      this.scheduleDraftBot(room);
      this.maybeCleanup(room);
      return;
    }
    if (room.status === 'playing') {
      if (room.clock) {
        // runningSince is epoch ms, so downtime is charged to the seat that was to move.
        this.syncClock(room);
      } else if (!room.paused && room.deadline !== null && this.connectedSeats(room) > 0) {
        this.resumeTurnTimer(room, Math.max(1, room.deadline - Date.now()));
      }
      this.armRestoredSeats(room);
      this.maybeScheduleBot(room);
    } else {
      this.armRestoredSeats(room);
    }
    // Restored rooms start with no connections: arm the usual cleanup so an
    // abandoned row cannot sit forever. A rejoin clears it again.
    this.maybeCleanup(room);
  }

  /**
   * A restored room has no connections yet: give every human seat the usual
   * reconnect grace unless a running clock is already charging it.
   */
  private armRestoredSeats(room: Room): void {
    if (!room.state && !room.draft) return;
    if (room.clock && room.clock.running !== null) return;
    for (const i of SEAT_INDEXES) {
      const seat = room.seats[i];
      if (!seat || seat.isBot || seat.conn) continue;
      this.armDisconnectGrace(room, i, seat);
    }
  }

  /** Why this account may not queue for a timed/ranked match right now, or null. */
  private queueDeckError(userId: string, modes: readonly GameMode[], requestedClass: ClassId | null): string | null {
    const db = this.db;
    if (!db) return null;
    if (!modes.includes('timed') && !modes.includes('ranked')) return null;
    const activeClass = getActiveClass(db, userId);
    if (activeClass === null) return 'Choose a class before queuing.';
    if (requestedClass !== null && requestedClass !== activeClass) return 'Your selected class is not your active class.';
    const deck = getActiveDeck(db, userId);
    if (!deck) return 'Select a deck before queuing for Timed or Ranked.';
    if (deck.classId !== activeClass) return 'Your selected deck does not match your active class.';
    const errors = validateDeck(deck.classId, deck.cards);
    if (errors.length > 0) return `Your selected deck is not legal: ${errors[0]?.message ?? 'invalid deck'}`;
    return null;
  }

  /** The account's active deck when it is legal for the requested class. */
  private customDeckFor(userId: string, requestedClass: ClassId | null): SavedDeck | null {
    const db = this.db;
    if (!db) return null;
    const deck = getActiveDeck(db, userId);
    if (!deck) return null;
    const activeClass = getActiveClass(db, userId);
    if (activeClass !== null && deck.classId !== activeClass) return null;
    if (requestedClass !== null && deck.classId !== requestedClass) return null;
    if (validateDeck(deck.classId, deck.cards).length > 0) return null;
    return deck;
  }

  /* ---------- room housekeeping ---------- */

  private makeCode(): string {
    for (let attempt = 0; attempt < 1000; attempt++) {
      const bytes = randomBytes(ROOM_CODE_LENGTH);
      let code = '';
      for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
        code += ROOM_ALPHABET[bytes[i] % ROOM_ALPHABET.length];
      }
      if (!this.rooms.has(code)) return code;
    }
    throw new Error('Unable to allocate a room code.');
  }

  private connectedSeats(room: Room): number {
    return room.seats.filter(seat => seat != null && seat.conn != null).length;
  }

  private maybeCleanup(room: Room): void {
    const connected = this.connectedSeats(room);
    // Finished rooms are dropped at once with nobody connected, and after the
    // cleanup window when only one player is still sitting on the result.
    if (room.status === 'over') {
      if (connected === 0) {
        this.deleteRoom(room);
        return;
      }
      if (connected >= 2) {
        if (room.cleanupTimer) {
          clearTimeout(room.cleanupTimer);
          room.cleanupTimer = null;
        }
        return;
      }
    } else if (this.clockHoldsRoom(room)) {
      // Only a running clock keeps a match reserved with nobody connected.
      return;
    } else if (connected > 0) {
      return;
    }
    if (room.cleanupTimer) return;
    // Waiting, live and finished rooms get a cleanup window so a disconnected
    // player can resume with their token first.
    room.cleanupTimer = setTimeout(() => {
      room.cleanupTimer = null;
      const current = this.rooms.get(room.code);
      if (!current) return;
      const now = this.connectedSeats(current);
      if (current.status === 'over' ? now < 2 : now === 0) this.deleteRoom(current);
    }, this.graceMs + CLEANUP_EXTRA_MS);
  }

  /** True while a clocked room must stay reserved: its clock is running and a seat can still act. */
  private clockHoldsRoom(room: Room): boolean {
    const clock = room.clock;
    if (!clock || room.status !== 'playing' || room.paused) return false;
    if (clock.running === null) return false;
    const now = Date.now();
    return clockRemainingMs(clock, 0, now) > 0 || clockRemainingMs(clock, 1, now) > 0;
  }

  private clearTimers(room: Room): void {
    this.clearTurnTimer(room);
    this.clearClockTimers(room);
    this.clearDraftTimer(room);
    if (room.cleanupTimer) {
      clearTimeout(room.cleanupTimer);
      room.cleanupTimer = null;
    }
    if (room.botTimer) {
      clearTimeout(room.botTimer);
      room.botTimer = null;
    }
    for (const seat of room.seats) {
      if (seat?.disconnectTimer) {
        clearTimeout(seat.disconnectTimer);
        seat.disconnectTimer = null;
      }
    }
  }

  private deleteRoom(room: Room): void {
    this.clearTimers(room);
    if (this.roomsByMatchId.get(room.matchId) === room) this.roomsByMatchId.delete(room.matchId);
    this.matchStore?.delete(room.matchId);
    for (const seat of room.seats) {
      if (seat?.conn) {
        seat.conn.roomCode = null;
        seat.conn.seat = null;
        seat.conn = null;
      }
    }
    this.rooms.delete(room.code);
  }
}
