import type {
  ActiveMatchesMessage,
  ClockStateMessage,
  MatchDecksMessage,
  PlayDailyMessage,
  QueueJoinMessage,
  QueueStateMessage as CompetitiveQueueStateMessage,
  RatingUpdateMessage,
  RejoinMatchMessage,
  ResignMatchMessage,
} from './competitive';
import type { ClassId, GameEvent, GameMode, GameSnapshot, PlayerIndex } from './types';

/** WebSocket message protocol shared by browser client and server. */

export type BotDifficulty = 'easy' | 'hard';

export type ClientMessage =
  | { type: 'createRoom'; classId?: ClassId }
  | { type: 'joinRoom'; code: string; token?: string; classId?: ClassId }
  | { type: 'placeCard'; cardUid: string }
  | { type: 'unplaceCard'; cardUid: string }
  | { type: 'moveQueued'; cardUid: string; toIndex: number }
  | { type: 'mulliganHand'; cardUids: string[] }
  | { type: 'endTurn' }
  | { type: 'surrender' }
  | { type: 'leaveRoom' }
  | { type: 'rematch' }
  | (QueueJoinMessage & { classId?: ClassId })
  | { type: 'queueLeave' }
  | { type: 'playBot'; difficulty?: BotDifficulty; mode?: GameMode; classId?: ClassId }
  | { type: 'pauseBot' }
  | { type: 'resumeBot' }
  | { type: 'draftPick'; cardIds: string[] }
  | RejoinMatchMessage
  | ResignMatchMessage
  | PlayDailyMessage;

export type ErrorCode =
  | 'ROOM_NOT_FOUND'
  | 'ROOM_FULL'
  | 'INVALID_MESSAGE'
  | 'ILLEGAL_ACTION'
  | 'NOT_IN_ROOM'
  | 'NOT_AUTHENTICATED'
  | 'SIGN_IN_REQUIRED'
  | 'RATE_LIMITED';

/** Per-mode matchmaking queue counts (plus the total waiting players, counted once each). */
export interface QueueCounts {
  total: number;
  quicks: number;
  duels: number;
  drafts: number;
  timed: number;
  ranked: number;
}

/** Public live draft view for the viewer: the current offer plus their picks so far. */
export interface DraftView {
  mode: 'drafts';
  round: number;
  totalRounds: number;
  offer: string[];
  picksPerRound: number;
  /** Card ids the viewer has drafted in earlier rounds. */
  deck: string[];
  deckSize: number;
  /** True once the viewer has picked all rounds. */
  waiting: boolean;
  /** True once the opponent has picked all rounds. */
  foePicked: boolean;
  /** True on the experimental 11th round, which offers the seat's class cards. */
  classRound: boolean;
}

export interface QueueStateMessage extends CompetitiveQueueStateMessage {
  /** First queued mode, for surfaces that still show one; null when not queued. */
  mode: GameMode | null;
  /** Live queue sizes for the lobby. */
  queues: QueueCounts;
}

export type ServerMessage =
  | { type: 'session'; code: string; you: PlayerIndex; token: string; name: string }
  | { type: 'waiting'; code: string; you: PlayerIndex }
  | { type: 'matchUpdate'; snapshot: GameSnapshot; events: GameEvent[]; initial: boolean }
  | { type: 'presence'; connected: [boolean, boolean]; graceDeadline: number | null }
  | { type: 'rematchState'; offered: boolean; accepted: boolean }
  | QueueStateMessage
  | ClockStateMessage
  | RatingUpdateMessage
  | MatchDecksMessage
  | ActiveMatchesMessage
  | { type: 'draftState'; draft: DraftView }
  | { type: 'error'; code: ErrorCode; message: string }
  | { type: 'actionRejected'; code: ErrorCode; message: string };
