import type { GameEvent, GameSnapshot, PlayerIndex } from './types';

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
  | { type: 'queueJoin' }
  | { type: 'queueLeave' }
  | { type: 'playBot'; difficulty?: BotDifficulty }
  | { type: 'pauseBot' }
  | { type: 'resumeBot' };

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

export type ServerMessage =
  | { type: 'session'; code: string; you: PlayerIndex; token: string; name: string }
  | { type: 'waiting'; code: string; you: PlayerIndex }
  | { type: 'matchUpdate'; snapshot: GameSnapshot; events: GameEvent[]; initial: boolean }
  | { type: 'presence'; connected: [boolean, boolean]; graceDeadline: number | null }
  | { type: 'rematchState'; offered: boolean; accepted: boolean }
  | { type: 'queueState'; inQueue: boolean; waiting: number }
  | { type: 'error'; code: ErrorCode; message: string }
  | { type: 'actionRejected'; code: ErrorCode; message: string };
