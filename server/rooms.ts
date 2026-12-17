import { randomBytes, randomUUID } from 'node:crypto';
import { WebSocket, type RawData } from 'ws';
import { MAX_NAME_LENGTH, RECONNECT_GRACE_MS, ROOM_CODE_LENGTH, TURN_TIME_MS } from '../shared/cards';
import { applyAction, createMatch } from '../shared/engine';
import { redactEventsFor, toSnapshot } from '../shared/view';
import type { BotDifficulty, ClientMessage, ErrorCode, ServerMessage } from '../shared/protocol';
import type { GameEvent, GameState, PlayerIndex } from '../shared/types';
import { accumulateEvents, type MatchRecord, type MatchStats } from './stats';
import { botPlan, botProfile } from './bot';

export interface RoomManagerOptions {
  /** Turn timer length in ms (default 30s). */
  turnTimeMs?: number;
  /** How long a disconnected player has to reconnect before forfeiting (default 60s). */
  graceMs?: number;
  /** Match seed generator (injectable for tests). */
  seed?: () => number;
  /** Persist completed match stats (authenticated seats only). */
  recordMatch?: (records: readonly MatchRecord[]) => void;
  /** Resolve a user's avatar URL for match snapshots. */
  avatarUrl?: (userId: string) => string | null;
  /** Resolve a user's wins total and wins-leaderboard placement for match snapshots. */
  playerRank?: (userId: string) => { rank: number; wins: number } | null;
  /** Delay before the bot acts (default 500ms). */
  botDelayMs?: number;
}

const ROOM_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CLEANUP_EXTRA_MS = 10_000;
const SEAT_INDEXES: readonly PlayerIndex[] = [0, 1];
const WS_RATE_CAPACITY = 100;
const WS_RATE_REFILL_PER_MS = 20 / 1000;
const MAX_FAILED_JOINS = 10;

interface Seat {
  token: string;
  name: string;
  userId: string | null;
  avatarUrl: string | null;
  conn: Conn | null;
  disconnectTimer: NodeJS.Timeout | null;
  graceDeadline: number | null;
  isBot?: boolean;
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
}

type RoomStatus = 'waiting' | 'playing' | 'over';

interface Room {
  code: string;
  status: RoomStatus;
  seats: [Seat, Seat | null];
  /** Rematch votes for the finished match (both seats must accept). */
  rematch: [boolean, boolean];
  state: GameState | null;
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
  createdAt: number;
  /** Per-seat damage totals for the current match. */
  stats: [MatchStats, MatchStats];
  statsRecorded: boolean;
}

/* ================= validation helpers ================= */

export function cleanName(raw: string): string {
  return raw
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_NAME_LENGTH);
}

export function normalizeCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, ROOM_CODE_LENGTH);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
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
    case 'createRoom':
      return typeof parsed.name === 'string' ? { type: 'createRoom', name: parsed.name } : null;
    case 'joinRoom': {
      if (typeof parsed.code !== 'string' || typeof parsed.name !== 'string') return null;
      const msg: ClientMessage = { type: 'joinRoom', code: parsed.code, name: parsed.name };
      if (typeof parsed.token === 'string' && parsed.token.length > 0) msg.token = parsed.token;
      return msg;
    }
    case 'placeCard':
      return typeof parsed.cardUid === 'string' ? { type: 'placeCard', cardUid: parsed.cardUid } : null;
    case 'unplaceCard':
      return typeof parsed.cardUid === 'string' ? { type: 'unplaceCard', cardUid: parsed.cardUid } : null;
    case 'moveQueued':
      return typeof parsed.cardUid === 'string' && typeof parsed.toIndex === 'number' && Number.isInteger(parsed.toIndex)
        ? { type: 'moveQueued', cardUid: parsed.cardUid, toIndex: parsed.toIndex }
        : null;
    case 'mulliganHand':
      return Array.isArray(parsed.cardUids) && parsed.cardUids.every((uid): uid is string => typeof uid === 'string')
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
    case 'queueJoin':
      return { type: 'queueJoin' };
    case 'queueLeave':
      return { type: 'queueLeave' };
    case 'playBot':
      if (parsed.difficulty == null) return { type: 'playBot' };
      if (parsed.difficulty === 'easy' || parsed.difficulty === 'hard') {
        return { type: 'playBot', difficulty: parsed.difficulty };
      }
      return null;
    case 'pauseBot':
      return { type: 'pauseBot' };
    case 'resumeBot':
      return { type: 'resumeBot' };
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
  private readonly queue: QueueEntry[] = [];
  private connSeq = 0;
  private readonly turnTimeMs: number;
  private readonly graceMs: number;
  private readonly seed: () => number;
  private readonly recordMatch: ((records: readonly MatchRecord[]) => void) | undefined;
  private readonly avatarUrl: ((userId: string) => string | null) | undefined;
  private readonly playerRank: ((userId: string) => { rank: number; wins: number } | null) | undefined;
  private readonly botDelayMs: number;

  constructor(options: RoomManagerOptions = {}) {
    this.turnTimeMs = options.turnTimeMs ?? TURN_TIME_MS;
    this.graceMs = options.graceMs ?? RECONNECT_GRACE_MS;
    this.seed = options.seed ?? (() => randomBytes(4).readUInt32LE(0));
    this.recordMatch = options.recordMatch;
    this.avatarUrl = options.avatarUrl;
    this.playerRank = options.playerRank;
    this.botDelayMs = options.botDelayMs ?? 500;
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
    ws.on('message', data => this.onRaw(conn, data));
    ws.on('close', () => this.onClose(conn));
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
    this.queue.length = 0;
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

  /** Number of players currently waiting in the matchmaking queue. */
  queueCount(): number {
    return this.queue.length;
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
        this.onCreateRoom(conn, msg.name);
        return;
      case 'joinRoom':
        this.onJoinRoom(conn, msg.code, msg.name, msg.token);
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
        this.onQueueJoin(conn);
        return;
      case 'queueLeave':
        this.onQueueLeave(conn);
        return;
      case 'playBot':
        this.onPlayBot(conn, msg.difficulty ?? 'hard');
        return;
      case 'pauseBot':
        this.onPauseBot(conn);
        return;
      case 'resumeBot':
        this.onResumeBot(conn);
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

  private onCreateRoom(conn: Conn, rawName: string): void {
    if (conn.roomCode) {
      this.sendError(conn, 'INVALID_MESSAGE', 'You are already in a room.');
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
    };
    const room: Room = {
      code,
      status: 'waiting',
      seats: [seat0, null],
      rematch: [false, false],
      state: null,
      seq: 0,
      turnTimer: null,
      deadline: null,
      cleanupTimer: null,
      botTimer: null,
      paused: false,
      pausedRemainingMs: null,
      botDifficulty: null,
      createdAt: Date.now(),
      stats: [
        { damageDealt: 0, damageBlocked: 0 },
        { damageDealt: 0, damageBlocked: 0 },
      ],
      statsRecorded: false,
    };
    this.rooms.set(code, room);
    this.bindSeat(room, 0, conn);
    this.send(conn, { type: 'session', code, you: 0, token: seat0.token, name: seat0.name });
    this.send(conn, { type: 'waiting', code, you: 0 });
  }

  private onJoinRoom(conn: Conn, rawCode: string, rawName: string, token?: string): void {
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
        if (room.status === 'waiting' || !room.state) {
          this.send(conn, { type: 'waiting', code: room.code, you: seatIndex });
        } else {
          // Fresh initial snapshot so the reconnecting client can resync immediately.
          this.sendUpdate(room, seatIndex, [], true);
          this.broadcastPresence(room);
        }
        return;
      }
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
    };
    room.seats[1] = seat1;
    conn.failedJoins = 0;
    this.bindSeat(room, 1, conn);
    this.send(conn, { type: 'session', code: room.code, you: 1, token: seat1.token, name: seat1.name });
    this.startMatch(room);
  }

  /* ---------- matchmaking queue ---------- */

  private onQueueJoin(conn: Conn): void {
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
    // One queue entry per account: a newer connection replaces an older tab.
    const existingIdx = this.queue.findIndex(e => e.userId === conn.userId);
    if (existingIdx >= 0) {
      const [existing] = this.queue.splice(existingIdx, 1);
      if (existing.conn !== conn) {
        this.send(existing.conn, { type: 'queueState', inQueue: false, waiting: this.queue.length });
      }
    }
    this.queue.push({ conn, userId: conn.userId, name: conn.userName || 'Player' });
    this.tryMatchQueue();
    this.broadcastQueueState();
  }

  private onQueueLeave(conn: Conn): void {
    const removed = this.removeFromQueue(conn);
    this.send(conn, { type: 'queueState', inQueue: false, waiting: this.queue.length });
    if (removed) this.broadcastQueueState();
  }

  private removeFromQueue(conn: Conn): boolean {
    const idx = this.queue.findIndex(e => e.conn === conn);
    if (idx < 0) return false;
    this.queue.splice(idx, 1);
    return true;
  }

  /** True when the account already occupies a seat in a waiting or live room. */
  private userInActiveRoom(userId: string): boolean {
    for (const room of this.rooms.values()) {
      if (room.status === 'over') continue;
      if (room.seats.some(seat => seat?.userId === userId)) return true;
    }
    return false;
  }

  private tryMatchQueue(): void {
    while (this.queue.length >= 2) {
      const a = this.queue.shift();
      const b = this.queue.shift();
      if (!a || !b) break;
      if (a.conn.ws.readyState !== WebSocket.OPEN) {
        if (b.conn.ws.readyState === WebSocket.OPEN) this.queue.unshift(b);
        continue;
      }
      if (b.conn.ws.readyState !== WebSocket.OPEN) {
        this.queue.unshift(a);
        continue;
      }
      this.startQueuedMatch(a, b);
    }
  }

  private startQueuedMatch(a: QueueEntry, b: QueueEntry): void {
    const code = this.makeCode();
    const makeSeat = (entry: QueueEntry): Seat => ({
      token: randomUUID(),
      name: entry.name,
      userId: entry.userId,
      avatarUrl: this.avatarUrl?.(entry.userId) ?? null,
      conn: null,
      disconnectTimer: null,
      graceDeadline: null,
    });
    const seat0 = makeSeat(a);
    const seat1 = makeSeat(b);
    const room: Room = {
      code,
      status: 'playing',
      seats: [seat0, seat1],
      rematch: [false, false],
      state: null,
      seq: 0,
      turnTimer: null,
      deadline: null,
      cleanupTimer: null,
      botTimer: null,
      paused: false,
      pausedRemainingMs: null,
      botDifficulty: null,
      createdAt: Date.now(),
      stats: [
        { damageDealt: 0, damageBlocked: 0 },
        { damageDealt: 0, damageBlocked: 0 },
      ],
      statsRecorded: false,
    };
    this.rooms.set(code, room);
    this.bindSeat(room, 0, a.conn);
    this.bindSeat(room, 1, b.conn);
    this.send(a.conn, { type: 'queueState', inQueue: false, waiting: this.queue.length });
    this.send(b.conn, { type: 'queueState', inQueue: false, waiting: this.queue.length });
    this.send(a.conn, { type: 'session', code, you: 0, token: seat0.token, name: seat0.name });
    this.send(b.conn, { type: 'session', code, you: 1, token: seat1.token, name: seat1.name });
    this.startMatch(room);
  }

  private broadcastQueueState(): void {
    for (const entry of this.queue) {
      this.send(entry.conn, { type: 'queueState', inQueue: true, waiting: this.queue.length });
    }
  }

  private onPlayBot(conn: Conn, difficulty: BotDifficulty): void {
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
      avatarUrl: this.avatarUrl?.(conn.userId) ?? null,
      conn: null,
      disconnectTimer: null,
      graceDeadline: null,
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
    };
    const room: Room = {
      code,
      status: 'waiting',
      seats: [humanSeat, botSeat],
      rematch: [false, false],
      state: null,
      seq: 0,
      turnTimer: null,
      deadline: null,
      cleanupTimer: null,
      botTimer: null,
      paused: false,
      pausedRemainingMs: null,
      botDifficulty: difficulty,
      createdAt: Date.now(),
      stats: [
        { damageDealt: 0, damageBlocked: 0 },
        { damageDealt: 0, damageBlocked: 0 },
      ],
      statsRecorded: false,
    };
    this.rooms.set(code, room);
    this.bindSeat(room, 0, conn);
    this.send(conn, { type: 'session', code, you: 0, token: humanSeat.token, name: humanSeat.name });
    this.startMatch(room);
  }

  private onPauseBot(conn: Conn): void {
    const bound = this.binding(conn);
    if (!bound || !bound.room.state) return;
    const { room } = bound;
    if (this.botSeatIndex(room) === null) {
      this.reject(conn, 'Pausing is only available in bot matches.');
      return;
    }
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
    if (!bound || !bound.room.state) return;
    const { room } = bound;
    if (this.botSeatIndex(room) === null) {
      this.reject(conn, 'Pausing is only available in bot matches.');
      return;
    }
    if (room.status !== 'playing' || !room.paused) return;
    const remaining = room.pausedRemainingMs ?? this.turnTimeMs;
    room.paused = false;
    room.pausedRemainingMs = null;
    this.resumeTurnTimer(room, remaining);
    this.maybeScheduleBot(room);
    room.seq += 1;
    this.broadcastUpdate(room, []);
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
    if (!bound || !bound.room.state) return;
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
    if (!bound || !bound.room.state) return;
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
    if (!bound || !bound.room.state) return;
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
    if (room.status === 'playing') {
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
    if (!room || room.status !== 'playing' || !room.state) return;
    const seat = room.seats[seatIndex];
    if (!seat || seat.conn) return; // reconnected in time
    seat.disconnectTimer = null;
    seat.graceDeadline = null;
    const result = applyAction(room.state, { type: 'forfeit', side: seatIndex });
    if (result.ok) this.commit(room, result.state, result.events);
    this.broadcastPresence(room);
    this.maybeCleanup(room);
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
      this.startMatch(room);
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

  private startMatch(room: Room): void {
    const seat0 = room.seats[0];
    const seat1 = room.seats[1];
    if (!seat0 || !seat1) return;
    room.state = createMatch({ seed: this.seed() >>> 0, names: [seat0.name, seat1.name], firstRound: true });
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
    if (botSeat === null) return;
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
    this.resumeTurnTimer(room, this.turnTimeMs);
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
      this.recordMatchStats(room);
    } else if (prevActive !== newState.active || prevPlanning !== newState.planning) {
      this.startTurnTimer(room);
    }
    if (newState.status === 'playing' && !newState.planning && !room.paused) {
      const botSeat = this.botSeatIndex(room);
      if (botSeat !== null && newState.active === botSeat) this.scheduleBot(room);
    }
    this.broadcastUpdate(room, events);
  }

  private recordMatchStats(room: Room): void {
    if (room.statsRecorded) return;
    room.statsRecorded = true;
    if (!this.recordMatch) return;
    const records: MatchRecord[] = [];
    for (const i of SEAT_INDEXES) {
      const seat = room.seats[i];
      if (!seat?.userId) continue;
      records.push({
        userId: seat.userId,
        won: room.state?.winner === i,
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
      userId ? this.playerRank?.(userId) ?? null : null,
    );
    const snapshot = toSnapshot(state, seatIndex, {
      seq: room.seq,
      deadline: room.deadline,
      serverNow: Date.now(),
      turnTimeMs: this.turnTimeMs,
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

  private maybeCleanup(room: Room): void {
    const hasConn = room.seats.some(seat => seat != null && seat.conn != null);
    if (hasConn) return;
    // Finished rooms with nobody connected are dropped at once. Waiting and live rooms get a
    // cleanup window so a disconnected player can resume with their token first.
    if (room.status === 'over') {
      this.deleteRoom(room);
      return;
    }
    if (room.cleanupTimer) return;
    room.cleanupTimer = setTimeout(() => {
      room.cleanupTimer = null;
      const current = this.rooms.get(room.code);
      if (current && !current.seats.some(seat => seat != null && seat.conn != null)) {
        this.deleteRoom(current);
      }
    }, this.graceMs + CLEANUP_EXTRA_MS);
  }

  private clearTimers(room: Room): void {
    this.clearTurnTimer(room);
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
