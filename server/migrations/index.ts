import { migration01BaseSchema } from './01-base-schema';
import { migration02CardIdeasAndLegacyStats } from './02-card-ideas-and-legacy-stats';
import { migration03QueryIndexes } from './03-query-indexes';
import { migration04AnalyticsTimelineMetadata } from './04-analytics-timeline-metadata';
import { migration05RulesetStats } from './05-ruleset-stats';
import { migration06AnalyticsRuleset } from './06-analytics-ruleset';
import { migration07ActiveClass } from './07-active-class';
import { migration08SeatHistory } from './08-seat-history';
import { migration09MergeStatsRuleset } from './09-merge-stats-ruleset';
import { migration10Rating } from './10-rating';
import { migration11Decks } from './11-decks';
import { migration12DailyReplays } from './12-daily-replays';
import { migration13MatchStore } from './13-match-store';
import { migration14PlayerIdentity } from './14-player-identity';
import { migration15ReplayActions } from './15-replay-actions';
import type { Migration } from './types';

/**
 * Every schema migration in order. Features 10-14 were added by parallel agents;
 * 15 is a guarded compatibility migration for databases that already ran 12/13
 * before the exact-replay columns existed.
 */
export const MIGRATIONS: readonly Migration[] = [
  migration01BaseSchema,
  migration02CardIdeasAndLegacyStats,
  migration03QueryIndexes,
  migration04AnalyticsTimelineMetadata,
  migration05RulesetStats,
  migration06AnalyticsRuleset,
  migration07ActiveClass,
  migration08SeatHistory,
  migration09MergeStatsRuleset,
  migration10Rating,
  migration11Decks,
  migration12DailyReplays,
  migration13MatchStore,
  migration14PlayerIdentity,
  migration15ReplayActions,
];
