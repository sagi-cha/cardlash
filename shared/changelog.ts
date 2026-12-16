export interface ChangelogEntry {
  version: string;
  date: string;
  changes: string[];
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: '0.3.0',
    date: '2026-12-16',
    changes: [
      'Added a simple greedy bot you can play against from the lobby.',
      'Bot matches count for leaderboards, and the bot appears on the leaderboard.',
    ],
  },
  {
    version: '0.2.0',
    date: '2026-12-16',
    changes: [
      'Accounts, lobby hub, quick-match queue, leaderboards, avatars and player survey.',
      'EU legal pages, cookie notice and GDPR account export/delete.',
      'Instant cards: draw effects resolve immediately.',
      'First round is now simultaneous selection with alternating resolution.',
      'Fixed the turn timer, bonus energy stacking and damaged-card overlay on hover.',
      'Added live online/registered player counts and version/changelog.',
    ],
  },
  {
    version: '0.1.0',
    date: '2026-12-15',
    changes: [
      'Initial 1v1 room-code duels with 30 cards, wards, asides, reconnect and rematch.',
    ],
  },
];
