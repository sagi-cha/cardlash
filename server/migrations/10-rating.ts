import type { Migration } from './types';

/**
 * Reserved for ratings, seasons, season badges and rating history.
 * TODO(rating agent, Phase 1 S1): fill this migration (tables: ratings, seasons,
 * season_badges, rating_history).
 */
export const migration10Rating: Migration = {
  version: 10,
  name: 'rating and seasons',
  up() {
    // Implemented by the rating workstream.
  },
};
