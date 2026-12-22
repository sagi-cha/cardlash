import type { Migration } from './types';

/**
 * Reserved for persisted live matches (board, hands, seats, clocks, timers).
 * TODO(rooms-runtime agent, Phase 1 S2): fill this migration (tables for the
 * match record and its append-only action trail).
 */
export const migration13MatchStore: Migration = {
  version: 13,
  name: 'live match store',
  up() {
    // Implemented by the rooms-runtime workstream.
  },
};
