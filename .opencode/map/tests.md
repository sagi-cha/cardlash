# tests/

Vitest suites (use Node 22+ for `node:sqlite` support).

- `tests/engine.test.ts` — pure rules engine unit tests, including first-round simultaneous ordering regressions (e.g. seat 0 Defend before seat 1 Strike).
- `tests/features.test.ts` — integration/feature suite: accounts/profile, avatars, matchmaking queue, stats/leaderboards, survey, GDPR export/delete (ideas/votes/bug reports), bug reports API/permissions/validation/admin status/no email exposure, legal config, instance meta/counts, bot matches (greedy hard, deterministic no-lookahead easy, separate identity, exclusions/counts/admin guards, pause/resume), admin panel overview/actions, security headers.
- `tests/server.test.ts` — WebSocket room lifecycle, authoritative play, reconnection/forfeit/surrender, discards, rematch, HTTP static/auth/card-idea endpoints.
- `tests/forecast.test.ts` — client forecast helper tests.
