import type { Migration } from './types';

/**
 * Reserved for saved custom decks.
 * TODO(decks agent, Phase 1 S3): fill this migration (table: decks).
 */
export const migration11Decks: Migration = {
  version: 11,
  name: 'custom decks',
  up() {
    // Implemented by the decks workstream.
  },
};
