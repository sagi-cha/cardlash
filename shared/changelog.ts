export interface ChangelogEntry {
  version: string;
  date: string;
  changes: string[];
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: '0.5.0',
    date: '2026-12-16',
    changes: [
      'Added a VS intro screen with avatars, names and wins-leaderboard placement.',
      'First-round cards now sit in separate player fans and resolve from the correct fan.',
      'End-of-match buttons now include RE-QUEUE and LOBBY.',
    ],
  },
  {
    version: '0.4.2',
    date: '2026-12-16',
    changes: [
      'Security: redirect plain HTTP to HTTPS and send HSTS.',
      'Security: require email verification for new accounts and rate-limit sign-up per IP.',
      'Security: rate-limit WebSocket messages and disconnect after repeated failed room joins.',
    ],
  },
  {
    version: '0.4.1',
    date: '2026-12-16',
    changes: [
      'Redesigned the admin survey dashboard with KPI overview, rating distribution charts, by-question/by-respondent views, filters and search.',
    ],
  },
  {
    version: '0.4.0',
    date: '2026-12-16',
    changes: [
      'First registered account becomes admin automatically.',
      'Added an admin panel with survey statistics, answers grouped by question, user management, avatar clearing and account deletion.',
    ],
  },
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
