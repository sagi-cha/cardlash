import type { CardId, CardType, ClassId, GameMode, MatchEndReason } from './types';

/** Rules a match was played under. Only analytics keeps this: old rows say classic/experimental. */
export type AnalyticsRuleset = 'classic' | 'experimental' | 'standard';

/** How a seat was filled, from the analytics point of view. */
export type AnalyticsSeatType = 'human' | 'bot';

export interface AnalyticsFilters {
  mode: GameMode | null;
  version: string | null;
  from: number | null;
  to: number | null;
}

export interface StatSummary {
  avg: number | null;
  median: number | null;
  p10: number | null;
  p90: number | null;
  min: number | null;
  max: number | null;
}

export interface AnalyticsCardRow {
  cardId: CardId;
  name: string;
  type: CardType;
  cost: number;
  /** Non-bot plays only. */
  plays: number;
  playShare: number;
  matchesPlayed: number;
  matchesPlayedShare: number;
  playsPerMatch: number;
  winRateWith: number | null;
  winRateWithout: number | null;
  winDelta: number | null;
  avgDamage: number;
  avgSelfDamage: number;
  avgWard: number;
  avgHeal: number;
  avgDrawn: number;
  avgRound: number | null;
  copiesInDeck: number;
  playsPerCopy: number | null;
  /** Plays per round, index 0 = round 1. */
  rounds: number[];
  draftOffers: number;
  draftPicks: number;
  pickRate: number | null;
  draftedWinRate: number | null;
}

export interface AnalyticsDraftCardRow {
  cardId: CardId;
  name: string;
  type: CardType;
  cost: number;
  offers: number;
  picks: number;
  pickRate: number | null;
  draftedWinRate: number | null;
  winDelta: number | null;
}

export interface AnalyticsMatchRow {
  id: string;
  startedAt: number;
  endedAt: number;
  version: string;
  mode: GameMode;
  ruleset: AnalyticsRuleset;
  durationMs: number;
  rounds: number;
  turns: number;
  endReason: MatchEndReason;
  winnerSeat: number | null;
  seatTypes: AnalyticsSeatType[];
  draft: boolean;
  /** Final HP per seat. */
  hp: [number, number];
  /** Totals across recorded (non-bot) seats. */
  cardsPlayed: number;
  damageDealt: number;
}

export interface AnalyticsSeatSummary {
  type: AnalyticsSeatType;
  recorded: boolean;
  classId: ClassId | null;
  maxHp: number;
  hp: number;
  cardsPlayed: number;
  cardsDrawn: number;
  cardsDiscarded: number;
  energySpent: number;
  damageDealt: number;
  damageBlocked: number;
  healing: number;
  mulligansUsed: number;
  wardsPlaced: number;
  wardsDestroyed: number;
  strengthGained: number;
  vulnApplied: number;
  weakApplied: number;
  deck: CardId[];
}

export interface AnalyticsTimelineEntry {
  seq: number;
  round: number;
  seat: number;
  kind: string;
  cardId: string | null;
  atMs: number;
  data: Record<string, unknown>;
}

interface AnalyticsPlayDetail {
  round: number;
  seat: number;
  cardId: string;
  cost: number;
  damage: number;
  absorbed: number;
  selfDamage: number;
  ward: number;
  healed: number;
  drawn: number;
  vuln: number;
  weak: number;
  strength: number;
  bot: boolean;
}

export interface AnalyticsMatchDetail {
  match: AnalyticsMatchRow & {
    seats: AnalyticsSeatSummary[];
    statuses: Record<string, number>;
    timelineTruncated: boolean;
    schemaVersion: number;
  };
  timeline: AnalyticsTimelineEntry[];
  plays: AnalyticsPlayDetail[];
}

export interface AnalyticsSummaryPayload {
  filters: AnalyticsFilters;
  options: {
    versions: string[];
    earliest: number | null;
    latest: number | null;
  };
  totals: {
    matches: number;
    botMatches: number;
    draftMatches: number;
    rounds: StatSummary;
    duration: StatSummary;
    durationExcludingForfeit: StatSummary;
    turns: StatSummary;
    firstSeatWinRate: number | null;
    endReasons: Record<MatchEndReason, number>;
    avgCardsPlayed: number | null;
    avgEnergySpent: number | null;
    avgDamageDealt: number | null;
    avgMulligans: number | null;
    avgWinnerHp: number | null;
    recordedSeatGames: number;
    recordedSeatWins: number;
  };
  modes: Array<{
    mode: GameMode;
    matches: number;
    duration: StatSummary;
    rounds: StatSummary;
    firstWinRate: number | null;
    endReasons: Record<MatchEndReason, number>;
  }>;
  versions: Array<{
    version: string;
    matches: number;
    duration: StatSummary;
    rounds: StatSummary;
    firstWinRate: number | null;
    endReasons: Record<MatchEndReason, number>;
    topCards: Array<{ cardId: CardId; plays: number }>;
  }>;
  timeSeries: Array<{
    bucket: number;
    matches: number;
    avgDurationMs: number;
    avgRounds: number;
    firstWinRate: number | null;
  }>;
  bucketMs: number;
  durationHistogram: Array<{ label: string; from: number; to: number; count: number }>;
  roundsHistogram: Array<{ rounds: number; count: number }>;
  hpRemainingHistogram: Array<{ from: number; to: number; count: number }>;
  damageHistogram: Array<{ from: number; to: number; count: number }>;
  endReasonByMode: Array<{ mode: GameMode; hp: number; surrender: number; forfeit: number; timeout: number }>;
  surrenderRounds: Array<{ round: number; count: number }>;
  cards: AnalyticsCardRow[];
  drafts: {
    sessions: number;
    picks: number;
    offers: number;
    cards: AnalyticsDraftCardRow[];
    pairs: Array<{ a: CardId; b: CardId; count: number }>;
  };
  statuses: Array<{ effect: 'strength' | 'vuln' | 'weak'; applied: number; ticked: number; removed: number; perMatch: number }>;
  cardPairs: Array<{ a: CardId; b: CardId; count: number }>;
  insights: Array<{ tone: 'info' | 'warn' | 'good'; title: string; detail: string; cardId?: CardId }>;
}

export interface AnalyticsMatchesPayload {
  total: number;
  page: number;
  pageSize: number;
  matches: AnalyticsMatchRow[];
}
