import type { Migration } from './types';

/**
 * Reserved for daily-challenge scores and replay ownership.
 * TODO(daily + replays agent, Phase 1 S4): fill this migration (tables:
 * daily_scores, replays, replay_owners).
 */
export const migration12DailyReplays: Migration = {
  version: 12,
  name: 'daily scores and replays',
  up() {
    // Implemented by the daily + replays workstream.
  },
};
