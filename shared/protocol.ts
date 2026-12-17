import type { GameEvent, GameMode, GameSnapshot, PlayerIndex } from './types';

/** WebSocket message protocol shared by browser client and server. */

export type BotDifficulty = 'easy' | 'hard';

export type ClientMessage =
  | { type: 'createRoom'; name: string }
  | { type: 'joinRoom'; code: string; name: string; token?: string }
  | { type: 'placeCard'; cardUid: string }
  | { type: 'unplaceCard'; cardUid: string }
  | { type: 'moveQueued'; cardUid: string; toIndex: number }
  | { type: 'mulliganHand'; cardUids: string[] }
  | { type: 'endTurn' }
  | { type: 'surrender' }
  | { type: 'leaveRoom' }
  | { type: 'rematch' }
  | { type: 'queueJoin'; mode?: GameMode }
  | { type: 'queueLeave' }
  | { type: 'playBot'; difficulty?: BotDifficulty; mode?: GameMode }
  | { type: 'pauseBot' }
  | { type: 'resumeBot' }
  | { type: 'draftPick'; cardIds: string[] };

export type ErrorCode =
  | 'ROOM_NOT_FOUND'
  | 'ROOM_FULL'
  | 'INVALID_NAME'
  | 'INVALID_MESSAGE'
  | 'ILLEGAL_ACTION'
  | 'NOT_IN_ROOM'
  | 'NOT_AUTHENTICATED'
  | 'RATE_LIMITED'
  | 'SERVER_ERROR';

/** Per-mode matchmaking queue counts (plus the total, which equals the sum). */
export interface QueueCounts {
  total: number;
  quicks: number;
  duels: number;
  drafts: number;
}

/** Public live draft view for the viewer: the current offer plus their picks so far. */
export interface DraftView {
  mode: 'drafts';
  round: number;
  totalRounds: number;
  offer: string[];
  /** Card ids the viewer picked this round. */
  picked: string[];
  picksPerRound: number;
  /** Card ids the viewer has drafted in earlier rounds. */
  deck: string[];
  deckSize: number;
  /** True once the viewer has picked for the current round. */
  waiting: boolean;
  /** True when the opponent has picked for the current round. */
  foePicked: boolean;
  deadline: number | null;
  serverNow: number;
  paused: boolean;
  pausedRemainingMs: number | null;
}

export interface QueueStateMessage {
  type: 'queueState';
  inQueue: boolean;
  waiting: number;
  mode: GameMode | null;
  queues: QueueCounts;
}

export type ServerMessage =
  | { type: 'session'; code: string; you: PlayerIndex; token: string; name: string }
  | { type: 'waiting'; code: string; you: PlayerIndex }
  | { type: 'matchUpdate'; snapshot: GameSnapshot; events: GameEvent[]; initial: boolean }
  | { type: 'presence'; connected: [boolean, boolean]; graceDeadline: number | null }
  | { type: 'rematchState'; offered: boolean; accepted: boolean }
  | QueueStateMessage
  | { type: 'draftState'; draft: DraftView }
  | { type: 'error'; code: ErrorCode; message: string }
  | { type: 'actionRejected'; code: ErrorCode; message: string };
