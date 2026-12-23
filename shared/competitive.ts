import type { AnalyticsTimelineEntry } from './analytics';
import type { CardId, ClassId, GameMode, GameState, MatchEndReason, PlayerIndex } from './types';

/**
 * Competitive ladder protocol contract (shapes only, no implementation).
 *
 * WS messages are kept separate from shared/protocol.ts so the feature agents
 * can work in parallel against one frozen contract. HTTP payloads describe the
 * JSON bodies of the /api routes in docs/design/competitive-ladder.md.
 */

/* ================= SEASONS ================= */

/** Anime-style quarters, switching at 00:00 UTC. */
export type SeasonName = 'winter' | 'spring' | 'summer' | 'fall';

export interface SeasonSummary {
  /** Stable season key, e.g. "2026-winter". */
  id: string;
  name: SeasonName;
  year: number;
  /** 1-based quarter of the year (1-4). */
  quarter: number;
  startsAt: number;
  endsAt: number;
}

/* ================= WS MESSAGES ================= */

/** Match-clock duration in seconds: 5 min, 15 min or 24 h; ranked is fixed at 30 min. */
export type ClockSeconds = 300 | 900 | 1440 | 1800;

export interface QueueJoinMessage {
  type: 'queueJoin';
  modes: GameMode[];
  widen?: boolean;
  clock?: ClockSeconds;
}

export interface QueueStateMessage {
  type: 'queueState';
  inQueue: boolean;
  modes: GameMode[];
  waiting: number;
  elapsedMs: number;
  canWiden: boolean;
}

export interface ClockStateMessage {
  type: 'clockState';
  yourMs: number;
  oppMs: number;
  /** Seat whose clock is running, or null while neither clock runs. */
  running: PlayerIndex | null;
}

export interface RatingUpdateMessage {
  type: 'ratingUpdate';
  delta: number;
  rating: number;
  /** Season key the rating belongs to. */
  season: string;
}

export interface ActiveMatchSummary {
  matchId: string;
  mode: GameMode;
  /** Opponent display name. */
  opponent: string;
  startedAt: number;
}

export interface ActiveMatchesMessage {
  type: 'activeMatches';
  matches: ActiveMatchSummary[];
}

/** One seat's deck in play, readable by both players during the match. */
export interface MatchDeckSummary {
  /** Owner seat. */
  seat: PlayerIndex;
  name: string;
  classId: ClassId;
  cards: DeckCard[];
  power: number;
}

/** The custom decks in play (timed/ranked), sent at match start and on rejoin. */
export interface MatchDecksMessage {
  type: 'matchDecks';
  decks: MatchDeckSummary[];
}

export interface RejoinMatchMessage {
  type: 'rejoinMatch';
  matchId: string;
}

export interface ResignMatchMessage {
  type: 'resignMatch';
  matchId: string;
}

/** Start today's seeded daily challenge match. */
export interface PlayDailyMessage {
  type: 'playDaily';
}

/* ================= HTTP PAYLOADS ================= */

/** GET /api/season */
export interface SeasonPayload {
  season: SeasonSummary;
  /** Season key the account's rating currently belongs to, or null for a guest. */
  current: string | null;
}

/** GET /api/rating/:username */
interface RatingHistoryEntry {
  season: string;
  rating: number;
  peak: number;
  wins: number;
  losses: number;
}

export interface SeasonBadge {
  season: string;
  /** "#1", "#2" ... for the top 1%, "TOP 3%" ... up to the top 10%. */
  label: string;
  /** Exact rank at season end, null when only a percentile was awarded. */
  rank: number | null;
  percentile: number;
  theme: SeasonName;
  awardedAt: number;
}

export interface RatingPayload {
  username: string;
  rating: number;
  peak: number;
  /** Current-season ladder placement, or null when unranked. */
  rank: number | null;
  season: SeasonSummary;
  history: RatingHistoryEntry[];
  badges: SeasonBadge[];
}

export interface DeckCard {
  cardId: CardId;
  copies: number;
}

/** GET /api/decks, and one saved deck inside a profile. */
export interface DeckSummary {
  id: string;
  name: string;
  classId: ClassId;
  cards: DeckCard[];
  /** Total energy cost of the deck. */
  power: number;
  /** Public decks show on the profile; opponents can inspect a deck during a match regardless. */
  isPublic: boolean;
  updatedAt: number;
}

export interface DecksPayload {
  decks: DeckSummary[];
  /** Saved-slot limit for this account. */
  maxDecks: number;
  /** Deck code of the active deck, when one is selected. */
  activeDeckId: string | null;
}

/** POST /api/decks and PUT /api/decks/:id */
export interface DeckWritePayload {
  name: string;
  classId: ClassId;
  cards: DeckCard[];
  isPublic: boolean;
  /** Imported deck code, as an alternative to cards. */
  code?: string;
}

/** PATCH /api/decks/:id - visibility only, so a toggle never rewrites the whole deck. */
export interface DeckVisibilityPayload {
  isPublic: boolean;
}

/** Deck-code import/export body. */
export interface DeckCodePayload {
  code: string;
}

/** GET /api/players?q= */
export interface PlayerSearchEntry {
  userId: string;
  username: string;
  avatarUrl: string | null;
  rating: number | null;
  /** Ladder placement in the current season, when ranked. */
  rank?: number | null;
  /** Active class, when the account has one saved. */
  classId?: ClassId | null;
}

export interface PlayerSearchPayload {
  players: PlayerSearchEntry[];
}

export interface ModeRecord {
  gamesPlayed: number;
  wins: number;
  losses: number;
  damageDealt: number;
  damageBlocked: number;
}

export interface PlayerProfileStats {
  overall: ModeRecord;
  modes: Partial<Record<GameMode, ModeRecord>>;
  ranked: ModeRecord;
  unranked: ModeRecord;
}

interface ClassRecord {
  classId: ClassId;
  gamesPlayed: number;
  wins: number;
  losses: number;
}

/** One row of a player's match history, with a replay link when one exists. */
export interface MatchHistoryEntry {
  matchId: string;
  mode: GameMode;
  /** Opponent display name. */
  opponent: string;
  result: 'win' | 'loss' | 'draw';
  endedAt: number;
  ratingDelta: number | null;
  replayId: string | null;
}

/** GET /api/players/:username */
export interface PlayerProfilePayload {
  userId: string;
  username: string;
  avatarUrl: string | null;
  favoriteClass: ClassId | null;
  rating: RatingPayload | null;
  badges: SeasonBadge[];
  stats: PlayerProfileStats;
  classes: ClassRecord[];
  decks: DeckSummary[];
  history: MatchHistoryEntry[];
}

/** GET /api/leaderboard?type=rating|wins|daily&mode=... */
export type LeaderboardType = 'rating' | 'wins' | 'daily';

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  avatarUrl: string | null;
  value: number;
  gamesPlayed: number;
  season: string | null;
}

export interface LeaderboardPayload {
  type: LeaderboardType;
  mode: GameMode | null;
  season: string | null;
  entries: LeaderboardEntry[];
}

/** GET /api/daily */
export interface DailyPayload {
  /** UTC date key, e.g. "2026-12-22". */
  date: string;
  seed: number;
  /** Fixed rotating class pair: the player's seat first, the bot's second. */
  classes: [ClassId, ClassId];
  /** Best score for this account today, null before the first attempt. */
  bestScore: number | null;
  attempts: number;
}

export interface ReplaySeat {
  name: string;
  classId: ClassId | null;
  isBot: boolean;
}

/** One entry of a replay's engine action log (the live match trail format). */
export interface ReplayActionEntry {
  seq: number;
  atMs: number;
  seat: PlayerIndex | null;
  kind: string;
  payload: unknown;
}

/** GET /api/replays/:matchId */
export interface ReplayPayload {
  matchId: string;
  mode: GameMode;
  version: string;
  startedAt: number;
  endedAt: number;
  seed: number;
  firstSeat: PlayerIndex;
  seats: [ReplaySeat, ReplaySeat];
  /** The analytics timeline format, used for the event log labels. */
  timeline: AnalyticsTimelineEntry[];
  /**
   * The exact engine state the match started from, or null for a legacy
   * replay recorded before exact replays existed.
   */
  initialState: GameState | null;
  /** Engine action log folded over initialState, or null for a legacy replay. */
  actions: ReplayActionEntry[] | null;
  result: {
    winner: PlayerIndex | null;
    reason: MatchEndReason;
  };
}

/** GET /api/matches?user= */
export interface MatchHistoryPayload {
  matches: MatchHistoryEntry[];
}

/* ================= CUSTOM DECK RULES ================= */

/** A legal custom deck: 40 cards, 4 from the owner's class, at most 2 copies, power <= 52. */
export const DECK_SIZE = 40;
export const DECK_CLASS_CARDS = 4;
export const DECK_MAX_COPIES = 2;
export const DECK_POWER_CAP = 52;
export const MAX_DECKS = 10;
export const DECK_NAME_MAX = 40;
