import { randomBytes, randomUUID } from 'node:crypto';
import { WebSocket, type RawData } from 'ws';
import { MAX_NAME_LENGTH, RECONNECT_GRACE_MS, ROOM_CODE_LENGTH } from '../shared/cards';
import { CLASS_CARDS, CLASS_IDS, isClassId } from '../shared/classes';
import { applyAction, createDraftMatch, createMatch } from '../shared/engine';
import {
  DRAFT_DECK_SIZE,
  DRAFT_OFFER_SIZE,
  DRAFT_PICKS_PER_ROUND,
  DRAFT_ROUNDS,
  EXPERIMENTAL_DRAFT_CLASS_PICKS,
  EXPERIMENTAL_DRAFT_CLASS_ROUND,
  EXPERIMENTAL_DRAFT_DECK_SIZE,
  EXPERIMENTAL_DRAFT_OFFER_SIZE,
  EXPERIMENTAL_DRAFT_PICKS_PER_ROUND,
  EXPERIMENTAL_DRAFT_ROUNDS,
  GAME_MODES,
  MODE_INFO,
  dealDraftOffer,
  isGameMode,
} from '../shared/modes';
import { EXPERIMENTAL_POOL } from '../shared/pools';
import { shuffleWithRng } from '../shared/rng';
import { redactEventsFor, toSnapshot } from '../shared/view';
import type { BotDifficulty, ClientMessage, DraftView, ErrorCode, QueueCounts, ServerMessage } from '../shared/protocol';
import type { CardId, ClassId, GameEvent, GameMode, GameState, PlayerIndex, RulesetId } from '../shared/types';
import { accumulateEvents, type MatchRecord, type MatchStats } from './stats';
import { MatchAnalytics, type AnalyticsMatchInit, type AnalyticsMatchRecord, type StoredDraftPick } from './analytics';
import type { AnalyticsSeatType } from '../shared/analytics';
import { botPlan, botProfile } from './bot';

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
  playerRank?: (userId: string, mode: GameMode, ruleset: RulesetId) => { rank: number; wins: number } | null;
  /** Delay before the bot acts (default 500ms). */
  botDelayMs?: number;
  /** Ruleset new rooms start under (default classic). Read live so an admin toggle applies without a restart. */
  activeRuleset?: () => RulesetId;
}

const ROOM_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CLEANUP_EXTRA_MS = 10_000;
const SEAT_INDEXES: readonly PlayerIndex[] = [0, 1];
const WS_RATE_CAPACITY = 100;
const WS_RATE_REFILL_PER_MS = 20 / 1000;
const MAX_FAILED_JOINS = 10;
/** Ping interval for dead-connection detection (half-open sockets never fire 'close'). */
const HEARTBEAT_MS = 30_000;
/** Parser bounds: one 16 kB frame is not a validation strategy. */
const MAX_NAME_INPUT = 200;
const MAX_CODE_INPUT = 32;
const MAX_TOKEN_INPUT = 200;
const MAX_CARD_UID_INPUT = 100;
const MAX_CARD_LIST_INPUT = 64;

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

interface QueueEntry {
  conn: Conn;
  userId: string;
  name: string;
  classId: ClassId | null;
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

interface RoomDraft {
  /** Seed used to deal each round's offer (re-dealt from the seed on demand). */
  seeds: number[];
  /** Current round for each seat; one past the last round once the seat is done. */
  rounds: [number, number];
  decks: [CardId[], CardId[]];
  /** True once a seat has picked every round. */
  finished: [boolean, boolean];
  botTimer: NodeJS.Timeout | null;
  /** Ruleset pinned when the draft started. */
  ruleset: RulesetId;
  /** Classes per seat (experimental only); the class round offers their eight cards. */
  classes: [ClassId | null, ClassId | null];
  /** Experimental only: the whole pool shuffled once, dealt 15 per global round. */
  globalOrder: CardId[];
}

/** Round/offer/pick counts for a draft under its ruleset. */
function draftConfig(draft: RoomDraft): { rounds: number; offer: number; picks: number; deckSize: number } {
  return draft.ruleset === 'experimental'
    ? {
        rounds: EXPERIMENTAL_DRAFT_CLASS_ROUND,
        offer: EXPERIMENTAL_DRAFT_OFFER_SIZE,
        picks: EXPERIMENTAL_DRAFT_PICKS_PER_ROUND,
        deckSize: EXPERIMENTAL_DRAFT_DECK_SIZE,
      }
    : { rounds: DRAFT_ROUNDS, offer: DRAFT_OFFER_SIZE, picks: DRAFT_PICKS_PER_ROUND, deckSize: DRAFT_DECK_SIZE };
}

/**
 * Cards offered to a seat in `round`. Global rounds share one offer between the
 * seats; the experimental class round offers that seat's eight class cards.
 */
function draftOfferFor(draft: RoomDraft, seat: PlayerIndex, round: number): CardId[] {
  const cfg = draftConfig(draft);
  if (round < 1 || round > cfg.rounds) return [];
  if (draft.ruleset === 'experimental') {
    if (round === EXPERIMENTAL_DRAFT_CLASS_ROUND) {
      const classId = draft.classes[seat];
      return classId ? [...CLASS_CARDS[classId]] : [];
    }
    const start = (round - 1) * EXPERIMENTAL_DRAFT_OFFER_SIZE;
    return draft.globalOrder.slice(start, start + EXPERIMENTAL_DRAFT_OFFER_SIZE);
  }
  return dealDraftOffer(draft.seeds.slice(0, round - 1), draft.seeds[round - 1] ?? 0);
}

/** Picks required in a round: the class round picks four of eight. */
function draftPicksFor(draft: RoomDraft, round: number): number {
  return draft.ruleset === 'experimental' && round === EXPERIMENTAL_DRAFT_CLASS_ROUND
    ? EXPERIMENTAL_DRAFT_CLASS_PICKS
    : draftConfig(draft).picks;
}

interface Room {
  code: string;
  /** Game mode played in this room (Duels for private room-code rooms). */
  mode: GameMode;
  status: RoomStatus;
  seats: [Seat, Seat | null];
  /** Rematch votes for the finished match (both seats must accept). */
  rematch: [boolean, boolean];
  state: GameState | null;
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
  /** Ruleset pinned when the room was created; never changes mid-game. */
  ruleset: RulesetId;
}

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
      if (!isBoundedString(parsed.name, MAX_NAME_INPUT)) return null;
      const classId = parseOptionalClass(parsed.classId);
      if (classId === null) return null;
      return classId === undefined ? { type: 'createRoom', name: parsed.name } : { type: 'createRoom', name: parsed.name, classId };
    }
    case 'joinRoom': {
      if (!isBoundedString(parsed.code, MAX_CODE_INPUT) || !isBoundedString(parsed.name, MAX_NAME_INPUT)) return null;
      const classId = parseOptionalClass(parsed.classId);
      if (classId === null) return null;
      const msg: ClientMessage = { type: 'joinRoom', code: parsed.code, name: parsed.name };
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
      const mode = parseModeField(parsed.mode);
      if (mode === null) return null;
      const classId = parseOptionalClass(parsed.classId);
      if (classId === null) return null;
      const msg: ClientMessage = mode === undefined ? { type: 'queueJoin' } : { type: 'queueJoin', mode };
      if (classId !== undefined) msg.classId = classId;
      return msg;
    }
    case 'queueLeave':
      return { type: 'queueLeave' };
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
  private readonly conns = new Map<number, Conn>();
  /** One FIFO queue per game mode — modes never match each other. */
  private readonly queues: Record<GameMode, QueueEntry[]> = { quicks: [], duels: [], drafts: [] };
  private connSeq = 0;
  private readonly turnTimeForMode: Record<GameMode, number>;
  private readonly graceMs: number;
  private readonly seed: () => number;
  private readonly recordMatch: ((records: readonly MatchRecord[]) => void) | undefined;
  private readonly recordAnalytics: ((record: AnalyticsMatchRecord) => void) | undefined;
  private readonly recordDraftPick: ((pick: StoredDraftPick) => void) | undefined;
  private readonly avatarUrl: ((userId: string) => string | null) | undefined;
  private readonly playerRank: ((userId: string, mode: GameMode, ruleset: RulesetId) => { rank: number; wins: number } | null) | undefined;
  private readonly botDelayMs: number;
  private readonly activeRuleset: () => RulesetId;

  constructor(options: RoomManagerOptions = {}) {
    this.turnTimeForMode = options.turnTimeMs != null
      ? { quicks: options.turnTimeMs, duels: options.turnTimeMs, drafts: options.turnTimeMs }
      : { quicks: MODE_INFO.quicks.turnTimeMs, duels: MODE_INFO.duels.turnTimeMs, drafts: MODE_INFO.drafts.turnTimeMs };
    this.graceMs = options.graceMs ?? RECONNECT_GRACE_MS;
    this.seed = options.seed ?? (() => randomBytes(4).readUInt32LE(0));
    this.recordMatch = options.recordMatch;
    this.recordAnalytics = options.recordAnalytics;
    this.recordDraftPick = options.recordDraftPick;
    this.avatarUrl = options.avatarUrl;
    this.playerRank = options.playerRank;
    this.botDelayMs = options.botDelayMs ?? 500;
    this.activeRuleset = options.activeRuleset ?? (() => 'classic');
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
      ruleset: this.activeRuleset(),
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
    ws.on('message', data => this.onRaw(conn, data));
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
    for (const mode of GAME_MODES) this.queues[mode].length = 0;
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

  /** Total number of players currently waiting across all matchmaking queues. */
  queueCount(): number {
    return this.queues.quicks.length + this.queues.duels.length + this.queues.drafts.length;
  }

  /** Waiting players per game mode (plus the total). */
  queueCounts(): QueueCounts {
    return {
      total: this.queueCount(),
      quicks: this.queues.quicks.length,
      duels: this.queues.duels.length,
      drafts: this.queues.drafts.length,
    };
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
        this.onCreateRoom(conn, msg.name, msg.classId);
        return;
      case 'joinRoom':
        this.onJoinRoom(conn, msg.code, msg.name, msg.token, msg.classId);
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
        this.onQueueJoin(conn, msg.mode ?? 'duels', msg.classId);
        return;
      case 'queueLeave':
        this.onQueueLeave(conn);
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

  private onCreateRoom(conn: Conn, rawName: string, rawClass?: unknown): void {
    if (conn.roomCode) {
      this.sendError(conn, 'INVALID_MESSAGE', 'You are already in a room.');
      return;
    }
    if (conn.userId && this.userInActiveRoom(conn.userId)) {
      this.sendError(conn, 'INVALID_MESSAGE', 'You are already in a match.');
      return;
    }
    if (this.removeFromQueue(conn)) this.broadcastQueueState();
    const name = conn.userId ? conn.userName || 'Player' : cleanName(rawName);
    if (!name) {
      this.sendError(conn, 'INVALID_NAME', 'Enter a name before creating a duel.');
      return;
    }
    const code = this.makeCode();
    const seat0: Seat = {
      token: randomUUID(),
      name,
      userId: conn.userId,
      avatarUrl: conn.userId ? this.avatarUrl?.(conn.userId) ?? null : null,
      conn: null,
      disconnectTimer: null,
      graceDeadline: null,
      classId: parseClassField(rawClass),
    };
    const room = this.emptyRoom(code, 'duels', 'waiting', [seat0, null]);
    this.rooms.set(code, room);
    this.bindSeat(room, 0, conn);
    this.send(conn, { type: 'session', code, you: 0, token: seat0.token, name: seat0.name });
    this.send(conn, { type: 'waiting', code, you: 0 });
  }

  private onJoinRoom(conn: Conn, rawCode: string, rawName: string, token?: string, rawClass?: unknown): void {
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
        conn.failedJoins = 0;
        this.bindSeat(room, seatIndex, conn);
        this.send(conn, { type: 'session', code: room.code, you: seatIndex, token: seat.token, name: seat.name });
        if (room.status === 'waiting' || (!room.state && !room.draft)) {
          this.send(conn, { type: 'waiting', code: room.code, you: seatIndex });
        } else if (room.draft) {
          // Resume an in-progress draft: resend the current offer for this seat.
          this.sendDraft(room, seatIndex);
          this.broadcastPresence(room);
        } else {
          // Fresh initial snapshot so the reconnecting client can resync immediately.
          this.sendUpdate(room, seatIndex, [], true);
          this.broadcastPresence(room);
        }
        // The bot may have been idle while this seat was in reconnect grace.
        if (room.draft) this.scheduleDraftBot(room);
        else this.maybeScheduleBot(room);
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
    const name = conn.userId ? conn.userName || 'Player' : cleanName(rawName);
    if (!name) {
      this.sendError(conn, 'INVALID_NAME', 'Enter a name before joining.');
      return;
    }
    const seat1: Seat = {
      token: randomUUID(),
      name,
      userId: conn.userId,
      avatarUrl: conn.userId ? this.avatarUrl?.(conn.userId) ?? null : null,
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

  /* ---------- matchmaking queues (one per mode) ---------- */

  private queueStateFor(mode: GameMode, inQueue: boolean, waiting: number): ServerMessage {
    return { type: 'queueState', inQueue, waiting, mode: inQueue ? mode : null, queues: this.queueCounts() };
  }

  private onQueueJoin(conn: Conn, mode: GameMode = 'duels', rawClass?: unknown): void {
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
    // Rejoining the same queue from the same connection keeps its position.
    if (this.queues[mode].some(e => e.conn === conn)) {
      this.send(conn, this.queueStateFor(mode, true, this.queues[mode].length));
      return;
    }
    // One queue entry per account: a newer connection (or a different mode) replaces an older entry.
    for (const m of GAME_MODES) {
      const existingIdx = this.queues[m].findIndex(e => e.userId === conn.userId);
      if (existingIdx < 0) continue;
      const [existing] = this.queues[m].splice(existingIdx, 1);
      if (existing.conn !== conn) {
        this.send(existing.conn, this.queueStateFor(m, false, 0));
      }
    }
    this.queues[mode].push({ conn, userId: conn.userId, name: conn.userName || 'Player', classId: parseClassField(rawClass) });
    this.tryMatchQueue(mode);
    this.broadcastQueueState();
  }

  private onQueueLeave(conn: Conn): void {
    const removed = this.removeFromQueue(conn);
    this.send(conn, this.queueStateFor(removed ?? 'duels', false, 0));
    if (removed) this.broadcastQueueState();
  }

  /** Remove the connection from whichever queue it is in; returns that mode (or null). */
  private removeFromQueue(conn: Conn): GameMode | null {
    for (const mode of GAME_MODES) {
      const queue = this.queues[mode];
      const idx = queue.findIndex(e => e.conn === conn);
      if (idx >= 0) {
        queue.splice(idx, 1);
        return mode;
      }
    }
    return null;
  }

  /** True when the account already occupies a seat in a waiting or live room. */
  private userInActiveRoom(userId: string): boolean {
    for (const room of this.rooms.values()) {
      if (room.status === 'over') continue;
      if (room.seats.some(seat => seat?.userId === userId)) return true;
    }
    return false;
  }

  private tryMatchQueue(mode: GameMode): void {
    const queue = this.queues[mode];
    while (queue.length >= 2) {
      const a = queue.shift();
      const b = queue.shift();
      if (!a || !b) break;
      if (a.conn.ws.readyState !== WebSocket.OPEN) {
        if (b.conn.ws.readyState === WebSocket.OPEN) queue.unshift(b);
        continue;
      }
      if (b.conn.ws.readyState !== WebSocket.OPEN) {
        queue.unshift(a);
        continue;
      }
      this.startQueuedMatch(mode, a, b);
    }
  }

  private startQueuedMatch(mode: GameMode, a: QueueEntry, b: QueueEntry): void {
    const code = this.makeCode();
    const makeSeat = (entry: QueueEntry): Seat => ({
      token: randomUUID(),
      name: entry.name,
      userId: entry.userId,
      avatarUrl: this.avatarUrl?.(entry.userId) ?? null,
      conn: null,
      disconnectTimer: null,
      graceDeadline: null,
      classId: entry.classId,
    });
    const seat0 = makeSeat(a);
    const seat1 = makeSeat(b);
    const room = this.emptyRoom(code, mode, 'playing', [seat0, seat1]);
    this.rooms.set(code, room);
    this.bindSeat(room, 0, a.conn);
    this.bindSeat(room, 1, b.conn);
    this.send(a.conn, this.queueStateFor(mode, false, 0));
    this.send(b.conn, this.queueStateFor(mode, false, 0));
    this.send(a.conn, { type: 'session', code, you: 0, token: seat0.token, name: seat0.name });
    this.send(b.conn, { type: 'session', code, you: 1, token: seat1.token, name: seat1.name });
    this.beginRoom(room);
  }

  private broadcastQueueState(): void {
    for (const mode of GAME_MODES) {
      const queue = this.queues[mode];
      for (const entry of queue) {
        this.send(entry.conn, this.queueStateFor(mode, true, queue.length));
      }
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
    const leftMode = this.removeFromQueue(conn);
    if (leftMode) this.broadcastQueueState();

    const name = conn.userName || 'Player';
    const bot = botProfile(difficulty);
    const code = this.makeCode();
    const humanSeat: Seat = {
      token: randomUUID(),
      name,
      userId: conn.userId,
      avatarUrl: this.avatarUrl?.(conn.userId) ?? null,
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
    this.rooms.set(code, room);
    this.bindSeat(room, 0, conn);
    this.send(conn, { type: 'session', code, you: 0, token: humanSeat.token, name: humanSeat.name });
    this.beginRoom(room);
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
    const result = applyAction(bound.room.state, { ...action, side: bound.seat });
    if (!result.ok) {
      this.reject(conn, result.message);
      return;
    }
    this.commit(bound.room, result.state, result.events);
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
    const result = applyAction(bound.room.state, { type: 'endTurn', side: bound.seat });
    if (!result.ok) {
      this.reject(conn, result.message);
      return;
    }
    this.commit(bound.room, result.state, result.events);
  }

  private onSurrender(conn: Conn): void {
    const bound = this.binding(conn);
    if (!bound) return;
    if (this.inDraft(bound.room)) {
      this.reject(conn, 'There is nothing to surrender yet — the draft is still running.');
      return;
    }
    if (!bound.room.state) return;
    const result = applyAction(bound.room.state, { type: 'surrender', side: bound.seat });
    if (!result.ok) {
      this.reject(conn, result.message);
      return;
    }
    this.commit(bound.room, result.state, result.events);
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
      const result = applyAction(room.state, { type: 'surrender', side: seatIndex });
      this.detachConn(conn);
      if (result.ok) this.commit(room, result.state, result.events);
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
      if (seat.disconnectTimer) clearTimeout(seat.disconnectTimer);
      seat.graceDeadline = Date.now() + this.graceMs;
      seat.disconnectTimer = setTimeout(() => {
        seat.disconnectTimer = null;
        this.onGraceExpired(room.code, seatIndex);
      }, this.graceMs);
      this.broadcastPresence(room);
      this.maybeCleanup(room);
      return;
    }
    // Waiting room with no host (kept briefly for resume), or finished room with nobody connected.
    this.maybeCleanup(room);
  }

  private onGraceExpired(code: string, seatIndex: PlayerIndex): void {
    const room = this.rooms.get(code);
    if (!room || room.status !== 'playing') return;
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
    const result = applyAction(room.state, { type: 'forfeit', side: seatIndex });
    if (result.ok) this.commit(room, result.state, result.events);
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
    this.startAnalytics(room, room.state, room.analyticsDraftId, true);
    const result = applyAction(room.state, { type: 'forfeit', side: seatIndex });
    if (result.ok) {
      this.commit(room, result.state, result.events);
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
    const fresh = this.newDraft(room);
    room.draft = fresh;
    room.state = null;
    room.analytics = null;
    room.analyticsDraftId = randomUUID();
    room.status = 'playing';
    room.paused = false;
    room.pausedRemainingMs = null;
    room.rematch = [false, false];
    room.stats = [
      { damageDealt: 0, damageBlocked: 0 },
      { damageDealt: 0, damageBlocked: 0 },
    ];
    room.statsRecorded = false;
    if (room.cleanupTimer) {
      clearTimeout(room.cleanupTimer);
      room.cleanupTimer = null;
    }
    room.seq += 1;
    this.scheduleDraftBot(room);
    this.sendDraft(room, 0);
    this.sendDraft(room, 1);
    this.broadcastPresence(room);
  }

  private newDraft(room: Room): RoomDraft {
    const ruleset = room.ruleset;
    const total = ruleset === 'experimental' ? EXPERIMENTAL_DRAFT_ROUNDS : DRAFT_ROUNDS;
    const seeds: number[] = [];
    for (let round = 1; round <= total; round++) {
      seeds.push(round === 1 ? this.seed() >>> 0 : (this.seed() >>> 0) ^ Math.imul(round, 0x9e3779b1));
    }
    const classes = this.matchClasses(room, seeds[0] ?? 0);
    // Experimental draft deals the whole 150-card pool once across its 10 global rounds.
    const globalOrder =
      ruleset === 'experimental' ? shuffleWithRng(EXPERIMENTAL_POOL, (seeds[0] ?? 0) >>> 0).items : [];
    return {
      seeds,
      rounds: [1, 1],
      decks: [[], []],
      finished: [false, false],
      botTimer: null,
      ruleset,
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
    if (draft.rounds[seat] > draftConfig(draft).rounds) draft.finished[seat] = true;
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
      ruleset: room.ruleset,
    });
    room.analyticsDraftId = room.analyticsDraftId ?? randomUUID();
    this.startAnalytics(room, room.state, room.analyticsDraftId, true);
    room.status = 'playing';
    room.paused = false;
    room.pausedRemainingMs = null;
    room.rematch = [false, false];
    room.stats = [
      { damageDealt: 0, damageBlocked: 0 },
      { damageDealt: 0, damageBlocked: 0 },
    ];
    room.statsRecorded = false;
    if (room.cleanupTimer) {
      clearTimeout(room.cleanupTimer);
      room.cleanupTimer = null;
    }
    room.seq += 1;
    this.startTurnTimer(room);
    this.sendUpdate(room, 0, [], true);
    this.sendUpdate(room, 1, [], true);
    this.broadcastPresence(room);
    this.scheduleBot(room);
  }

  private draftViewFor(room: Room, seat: PlayerIndex): DraftView | null {
    const draft = room.draft;
    if (!draft) return null;
    const foe: PlayerIndex = seat === 0 ? 1 : 0;
    const cfg = draftConfig(draft);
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
      classRound: draft.ruleset === 'experimental' && round === EXPERIMENTAL_DRAFT_CLASS_ROUND,
    };
  }

  private sendDraft(room: Room, seat: PlayerIndex): void {
    const conn = room.seats[seat]?.conn;
    const draft = this.draftViewFor(room, seat);
    if (!conn || !draft) return;
    this.send(conn, { type: 'draftState', draft });
  }

  /**
   * Classes for a match. Classic always plays classless so its frozen rules are
   * untouched; experimental gives every seat one (a missing choice falls back
   * deterministically from the seed).
   */
  private matchClasses(room: Room, seed: number): [ClassId | null, ClassId | null] {
    if (room.ruleset !== 'experimental') return [null, null];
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
    this.clearDraftTimer(room);
    room.draft = null;
    const seed = this.seed() >>> 0;
    room.state = createMatch({
      seed,
      names: [seat0.name, seat1.name],
      firstRound: true,
      mode: room.mode,
      classes: this.matchClasses(room, seed),
      ruleset: room.ruleset,
    });
    room.analyticsDraftId = null;
    this.startAnalytics(room, room.state, randomUUID(), false);
    room.status = 'playing';
    room.paused = false;
    room.pausedRemainingMs = null;
    room.rematch = [false, false];
    room.stats = [
      { damageDealt: 0, damageBlocked: 0 },
      { damageDealt: 0, damageBlocked: 0 },
    ];
    room.statsRecorded = false;
    if (room.cleanupTimer) {
      clearTimeout(room.cleanupTimer);
      room.cleanupTimer = null;
    }
    // seq keeps increasing across a rematch (0 + 1 for the first match);
    // clients adopt initial=true snapshots regardless of seq.
    room.seq += 1;
    this.startTurnTimer(room);
    this.sendUpdate(room, 0, [], true);
    this.sendUpdate(room, 1, [], true);
    this.broadcastPresence(room);
    this.scheduleBot(room);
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
      const ready = applyAction(next, { type: 'endTurn', side: seatIndex });
      if (ready.ok) {
        next = ready.state;
        events.push(...ready.events);
      }
      this.commit(room, next, events);
      return;
    }

    if (state.active !== seatIndex) return;
    const planned = botPlan(state, seatIndex, difficulty);
    let next = planned.state;
    const events = [...planned.events];
    const ended = applyAction(next, { type: 'endTurn', side: seatIndex });
    if (ended.ok) {
      next = ended.state;
      events.push(...ended.events);
    }
    this.commit(room, next, events);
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

  private onTurnTimeout(code: string): void {
    const room = this.rooms.get(code);
    if (!room || room.status !== 'playing' || !room.state || room.paused) return;
    if (room.state.planning) {
      let state = room.state;
      const events: GameEvent[] = [];
      for (const side of SEAT_INDEXES) {
        if (!state.planning || state.ready[side]) continue;
        const result = applyAction(state, { type: 'endTurn', side });
        if (result.ok) {
          state = result.state;
          events.push(...result.events);
        }
      }
      if (events.length > 0) this.commit(room, state, events);
      return;
    }
    const result = applyAction(room.state, { type: 'endTurn', side: room.state.active });
    if (result.ok) this.commit(room, result.state, result.events);
  }

  /** Store the new authoritative state, manage the turn timer, and broadcast the update. */
  private commit(room: Room, newState: GameState, events: GameEvent[]): void {
    const prevActive = room.state?.active;
    const prevPlanning = room.state?.planning;
    room.state = newState;
    accumulateEvents(room.stats, events);
    room.analytics?.ingest(events, Date.now());
    // Keep the room lifecycle in sync with the engine state (rematch and
    // cleanup both key off room.status === 'over').
    room.status = newState.status === 'over' ? 'over' : 'playing';
    room.seq += 1;
    if (newState.status !== 'playing') {
      this.clearTurnTimer(room);
      this.clearBotTimer(room);
      room.deadline = null;
      room.paused = false;
      room.pausedRemainingMs = null;
      this.recordMatchStats(room, room.mode, newState.winner);
      this.finishAnalytics(room);
    } else if (prevActive !== newState.active || prevPlanning !== newState.planning) {
      this.startTurnTimer(room);
    }
    if (newState.status === 'playing' && !newState.planning && !room.paused) {
      const botSeat = this.botSeatIndex(room);
      if (botSeat !== null && newState.active === botSeat) this.scheduleBot(room);
    }
    this.broadcastUpdate(room, events);
  }

  /** Persist per-mode stats for both seats. `winner` overrides the engine winner (draft forfeits). */
  private recordMatchStats(room: Room, mode: GameMode, winner?: PlayerIndex | null): void {
    if (room.statsRecorded) return;
    room.statsRecorded = true;
    if (!this.recordMatch) return;
    const winSeat = winner === undefined ? room.state?.winner ?? null : winner;
    const records: MatchRecord[] = [];
    for (const i of SEAT_INDEXES) {
      const seat = room.seats[i];
      if (!seat?.userId) continue;
      records.push({
        userId: seat.userId,
        mode,
        ruleset: room.ruleset,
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

  /** Start an anonymous analytics session for a freshly started match. */
  private startAnalytics(room: Room, state: GameState, id: string, draft: boolean): void {
    if (!this.recordAnalytics) {
      room.analytics = null;
      return;
    }
    const seatFor = (i: PlayerIndex): AnalyticsMatchInit['seats'][number] => {
      const seat = room.seats[i];
      const type: AnalyticsSeatType = seat?.isBot ? 'bot' : seat?.userId ? 'human' : 'guest';
      const p = state.players[i];
      const deck: CardId[] = [...p.draw, ...p.hand, ...p.discard, ...p.queued].map(c => c.cardId);
      return { type, classId: p.classId, deck };
    };
    room.analytics = new MatchAnalytics(
      {
        id,
        mode: room.mode,
        ruleset: state.ruleset,
        seats: [seatFor(0), seatFor(1)],
        draft,
        firstRound: state.planning,
        startedAt: Date.now(),
      },
      state,
    );
  }

  /** Finish and hand off the analytics record for a finished match (once). */
  private finishAnalytics(room: Room): void {
    const session = room.analytics;
    if (!session) return;
    room.analytics = null;
    const state = room.state;
    if (!state) return;
    try {
      const record = session.finish({
        endedAt: Date.now(),
        endReason: state.reason ?? 'hp',
        winnerSeat: state.winner,
        state,
      });
      this.recordAnalytics?.(record);
    } catch (err) {
      console.error('Failed to record match analytics:', err);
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

  private sendUpdate(room: Room, seatIndex: PlayerIndex, events: GameEvent[], initial: boolean): void {
    const seat = room.seats[seatIndex];
    const state = room.state;
    if (!seat || !seat.conn || !state) return;
    const rankInfo = [room.seats[0]?.userId, room.seats[1]?.userId].map(userId =>
      userId ? this.playerRank?.(userId, room.mode, room.ruleset) ?? null : null,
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

  private clearTimers(room: Room): void {
    this.clearTurnTimer(room);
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
