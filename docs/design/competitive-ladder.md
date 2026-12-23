# Competitive ladder - implementation plan

Status: shipped (v0.10.0, extended through v0.12).
Decisions were grilled with the owner; this file is the reference for the agent split.

## Goal

Turn Cardlash into a single-ruleset game with a competitive spine: ranked play with
true Elo, seasons and badges, public player profiles with search, custom decks under a
power ceiling, chess-style match clocks, daily challenges, replays, and a reworked
homepage plus leaderboards.

## Settled decisions (the spec)

### Ruleset

- The classic/experimental split is removed. The former experimental rules become the
  only ("standard") rules.
- Remove: the admin ruleset toggle, `app_meta.ruleset`, per-ruleset stats/leaderboards,
  the experimental badge, `CLASSIC_CARD_IDS`, `CLASSIC_STARTER_DECK` and the classic deck
  builders.
- Existing `user_mode_stats` rows are merged per user+mode (sum wins/games/damage), then
  the ruleset dimension is dropped from stats. Historical analytics rows keep their
  ruleset column; new rows write `standard`.
- Card definitions still used by the 150-card pool stay; excluded cards and orphan art
  are deleted. Docs, README and AGENTS.md updated (the "classic is frozen" decision is
  gone).

### Modes and queues

| Mode    | Deck         | Clock                    | Rated | Queue                       |
| ------- | ------------ | ------------------------ | ----- | --------------------------- |
| Quick   | auto         | turn timer (existing)    | no    | multi-queue                 |
| Duels   | auto         | turn timer (existing)    | no    | multi-queue                 |
| Drafts  | drafted      | none during draft        | no    | multi-queue                 |
| Timed   | custom       | 5 min / 15 min / 24 h    | no    | multi-queue                 |
| Ranked  | custom       | 30 min                   | yes   | own queue, never combined   |

- Multi-queue: any subset of {Quick, Duels, Timed, Drafts}; when several opponents
  are available, one is chosen at random. One entry per account.
- Bot play is instant practice from any mode card, outside the queue.

### Match clock

- Per-player chess clock: runs only during your turn, no increment, keeps running
  while you are disconnected.
- The clock replaces the per-turn timer in clocked matches. Drafts keep their flow.
- Timeout = loss with end reason `timeout`.
- Marathon (24 h): no 60 s forfeit while the clock runs; seats stay reserved, matches
  are listed in the lobby with a notification dot, several can run at once. Ranked is
  fixed at 30 min per player.

### Match persistence and re-joining

- Rooms are persisted to SQLite: board, hands, seats, clocks and pending timers are
  stored as a serialized match record after every action, and rehydrated on server
  start so a restart does not drop live matches (marathon included).
- Scaling: one row per match, updated per action in WAL mode, with an append-only
  action trail for replay/rebuild; reads happen only on reconnect or restart.
- An account can always find its active matches (any device): a popup in the style of
  the in-queue popup offers **Rejoin** or **Resign** for each. Rejoining transfers the
  seat to the new connection; the old one is closed.

### Rating (true Elo)

- `expected = 1 / (1 + 10^((opp - me) / 400))`, `delta = round(K * (1 - expected))` on a
  win, `-round(K * expected)` on a loss.
- K = 100 for the first 10 games (placements), K = 50 after. Start 1000, floor 100, no
  decay.
- Matchmaking: start ±100, widen 100 every 30 s, default cap ±600. "Widen search"
  (checkbox before queuing, or a button in the queue popup after 3 min without a match)
  removes the cap for that queue session. The band resets when leaving the queue.
- Only ranked matches move rating.

### Seasons and badges

- Seasons are anime-style quarters, switching at 00:00 UTC: Winter Jan-Mar, Spring
  Apr-Jun, Summer Jul-Sep, Fall Oct-Dec.
- Reset between seasons is soft: `new = round(1000 + (old - 1000) * 0.5)`. On Jan 1 it is
  hard (back to 1000).
- Peak rating, badges, season history and career W/L are kept forever, alongside
  per-season W/L.
- Badges at season end: exact rank inside the top 1% ("#1", "#2" ... with a crown icon,
  shown as a placement, not a percentage), percentile for everyone up to top 10%
  ("TOP 3%" ...). Badges are season-themed with simple colors (Winter blue, Spring
  green, Summer amber, Fall orange-red). The latest badge renders next to the username;
  the profile can show all of them (owner-controlled display).

### Custom decks

- Exactly 40 cards: 36 from the global pool + exactly 4 cards of your own class. Max 2
  copies of any card.
- Power = total energy cost, ceiling 52 (pool average is 1.21, so a 40-card average deck
  is ~48). Ceiling is a ceiling, not a target. A balancing pass is a pre-PR step.
- 10 saved slots per account, edited from a deck editor tab. A deck records its class;
  queueing needs a legal deck for your active class.
- Public/private per deck controls profile visibility only. Opponents can always inspect
  the deck you are playing during a match.
- Deck-code import/export.

### Players, profiles, leaderboards

- New Players tab: player search (case-insensitive username prefix) and profile pages
  with avatar, username, favorite class, badges, rating and rank, decks and match
  history. Guests can view. Email is never shown.
- Profile is organized into sub-tabs to stay uncluttered: **Overview** (identity,
  favorite class, rating/rank, badges), **Statistics** (win rate, wins/losses/games per
  mode, per class, ranked vs unranked), **Decks** (public decks), **History** (match
  history, replay links). Badge display is owner-controlled.
- Leaderboards page with tabs: Rating (ranked, top 50, current season), Wins (per mode),
  Daily. Homepage shows rating top 10 and daily top 10.
- Bots are practice only: no stats rows for either side, bot accounts removed from every
  leaderboard, existing bot stats rows deleted.

### Daily challenge

- One seeded standard match per day against the hard bot, fixed rotating class pair,
  same seed for everyone.
- Unlimited attempts; the board shows the best attempt per account per day.
- Score: win +100, +5 per round survived, +1 per damage dealt, +2 per HP remaining
  (only if won). Attempts are kept in the player's own history. Reset 00:00 UTC.

### Replays

- Seed + action log (the existing analytics timeline format) for every finished human
  match, kept indefinitely. Viewer with step/autoplay, reachable from match history and
  from share links (two players + anyone with the link).
- Replay rows are anonymous gameplay logs. Ownership is a separate mapping
  (`user_id -> match_id`): the user owns replay ids, not the other way round. Replay
  ownership and the match history built from it are included in the GDPR export and
  deleted with the account; the anonymous replay log itself is not exported and is not
  erased on deletion.

### Homepage and queue UX

- Layout C (dashboard grid, chosen from the rendered wireframes):
  top row [mini profile + rating] [class + deck editor] [daily top 3 + play];
  full-width play panel below (mode chips, clock, bot toggle, wide-match checkbox, queue
  button); recent match strip at the bottom.
- Floating queue popup bottom-left: queued modes, elapsed time, widen search (after
  3 min), cancel. Normal navigation is allowed while queued.
- While queued the server rejects changes to class, deck and account settings (name,
  email, password, avatar) - anything whose modification could affect the queued match.
  The UI disables them too.

### Housekeeping

- Version bump (0.10.0) and a matching `shared/changelog.ts` entry.
- README, AGENTS.md, Terms of Service, Privacy Policy and Cookie Policy updated.
- GDPR export/delete cover ratings, season history, badges, decks, daily scores,
  replay ownership and the match history built from it; the anonymous replay log is
  not exported and is not deleted with the account.

## Architecture notes

- `server/app.ts` is a manual pathname router; new endpoints are added there and
  implemented in feature modules.
- `client/App.tsx` is a state-driven SPA shell (Match vs Home vs Legal); new tabs become
  nav state plus components.
- `server/rooms.ts` owns queues (`Record<GameMode, QueueEntry[]>`) and room timers. New
  runtime logic goes to `server/clock.ts`, `server/queue.ts`, `server/matchStore.ts`
  (SQLite persistence + rehydration), and small hooks in rooms.
- Migrations live in `server/db.ts` (`MIGRATIONS`, currently at version 8). To let
  agents work in parallel, each feature adds its migration as its own module under
  `server/migrations/` and `db.ts` imports the ordered list once.
- Protocol additions live in `shared/competitive.ts` so parallel agents compile against
  one contract without editing `shared/protocol.ts` repeatedly.

## HTTP / WS contract (frozen for parallel work)

- WS `queueJoin { modes: GameMode[], widen?: boolean, clock?: 300|900|1440 }`
- WS `queueState { inQueue, modes, waiting, elapsedMs, canWiden }`
- WS `clockState { yourMs, oppMs, running }`, end reason `timeout`
- WS `ratingUpdate { delta, rating, season }` after ranked matches
- WS `activeMatches { matches: [{ matchId, mode, opponent, startedAt }] }` on connect,
  plus `rejoinMatch { matchId }` and `resignMatch { matchId }`
- `GET /api/season` - current season, bounds
- `GET /api/rating/:username` - rating, peak, rank, season history, badges
- `GET /api/decks` / `POST /api/decks` / `PUT /api/decks/:id` / `DELETE /api/decks/:id`
- `GET /api/players?q=` - search
- `GET /api/players/:username` - profile payload (stats, class table, decks, history)
- `GET /api/leaderboard?type=rating|wins|daily&mode=...`
- `GET /api/daily` - today's seed, class pair, your best score
- `GET /api/replays/:matchId` - replay payload
- `GET /api/matches?user=` - match history

## Workstreams

Agents work in waves; each owns its files to avoid collisions. Every agent runs
`npm run typecheck` and its own tests before handing back.

### Phase 0 - Foundation (serial, 1 agent)

Ruleset removal end-to-end: shared (cards, pools, engine gating, protocol), server
(db migration 9: merge stats, delete bot stats, drop the stats ruleset dimension, create
the `server/migrations/` registry; rooms; app), client (badges, toggle, ruleset state),
tests and docs. Also adds the new protocol types above (shapes only) so later agents
compile against one contract.

### Phase 1 - Server modules (parallel, 4 agents, after Phase 0)

- **S1 rating**: `server/rating.ts`, migration 10 (`ratings`, `seasons`, `season_badges`,
  `rating_history`); Elo, season keys, soft/hard reset, badge computation; unit tests.
- **S2 rooms runtime**: `server/clock.ts`, `server/queue.ts`, `server/matchStore.ts`;
  owns `server/rooms.ts`; per-seat clocks, timeout, multi-queue (all four unranked
  modes) with widen, ranked queue, marathon match list, queue locks, SQLite match
  persistence + restart rehydration, rejoin/resign; integration tests.
- **S3 decks**: `server/decks.ts`, migration 11 (`decks`); CRUD, validation (40 cards,
  36+4, 2 copies, power 52, class legality), deck codes; unit tests.
- **S4 daily + replays**: `server/daily.ts`, `server/replays.ts`, migration 12
  (`daily_scores`, `replays`, `replay_owners`); seeded daily, scoring, best-attempt
  board, replay recording from the analytics timeline format plus ownership mapping;
  unit tests.

### Phase 1b - Client (parallel, 4 agents, after the protocol stubs exist)

- **C1 deck editor**: `client/DeckEditor.tsx` + its CSS; filters, counts, power bar,
  slots, public/private, import/export.
- **C2 home + queue + match popups**: `client/Home.tsx` (layout C),
  `client/QueuePopup.tsx`, `client/MatchPopup.tsx` (rejoin/resign) + CSS.
- **C3 players/profile/leaderboard**: `client/Players.tsx`, `client/Profile.tsx`
  (sub-tabs), `client/Leaderboard.tsx` + CSS.
- **C4 match clock + replay viewer**: `client/Match.tsx` HUD edits, `client/Replay.tsx`
  + CSS.

### Phase 2 - Integration (serial, 2 agents in parallel)

- **I1 API integrator**: owns `server/app.ts`; wires every route to S1-S4 modules,
  auth/admin checks; runs server tests.
- **I2 client shell**: owns `client/App.tsx`; nav/tabs, route state, imports C1-C4;
  runs build.

### Phase 3 - Verification (parallel)

- **V1 gates**: `npm run typecheck`, `npm test`, `npm run build`.
- **V2 agent vs agent**: two browser agents with accounts play 2 matches per mode
  (Quick, Duels, Drafts with both draft phases, Timed blitz, Ranked with a shortened
  test clock), checking clocks, rating deltas, badges, queue behaviour and a
  close-page/rejoin on a second device.
- **V3 visual inspector**: screenshots of every changed UI surface - home layout C,
  queue popup (normal/widen), deck editor, players tab, profile (badges, decks,
  history), leaderboard tabs, match clock HUD, timeout overlay, daily card and board,
  replay viewer - compared against a checklist.
- **V4 vacuum**: unused code, dead exports, orphan CSS after the changes.
- **V5 thermo-nuclear review**: maintainability review of the new modules.
- **V6 GDPR/privacy/legal audit**: export/delete cover all new data; retention and
  anonymization of replays documented; ToS, Privacy and Cookie policies accurate; no
  new personal data without justification.
- **V7 balance (pre-PR)**: deck power ceiling 52 simulated across modes and class
  pairs; adjust if it distorts win rates or match length.
- **V8 verify-cardlash**: run the project verification skill against the final build.
- **V9 CI**: PR checks (Typecheck, Test, Build, Docker build, Automated review,
  CodeQL, Changelog) all green before hand-off.

## Acceptance criteria

- One ruleset everywhere; no ruleset selector, badge or split stats remain.
- Ranked, Timed (5/15/24 h), Quick, Duels and Drafts are playable; multi-queue covers
  all four unranked modes; ranked is a separate queue.
- Clock runs only on your turn; timeout loses; a 24 h match survives a disconnect and
  a server restart (rehydrated from SQLite).
- An account finds its active matches on any device and can rejoin (seat transfer) or
  resign from the popup.
- Rating changes only by the Elo formula; seasons reset as specified; themed badges
  with a crown placement for the top 1% appear.
- Custom decks validate all constraints, are public/private as specified, and cannot be
  changed while queued.
- Players tab searches; profile sub-tabs show identity, statistics (win rate, per-mode
  W/L), public decks and history; replays and share links work; replay ownership is a
  separate mapping so deletion never touches the log.
- Daily score matches the formula; board shows best attempt per account.
- Bots never appear on leaderboards and bot matches write no stats.
- All legal/GDPR documents cover the new data.

## Risks

- Match persistence adds a SQLite write per action; it must stay batched/WAL-friendly
  and never block the game loop (measure before the PR).
- 30-minute ranked matches increase match length; the clock HUD and timeout path need
  careful testing.
- The ruleset removal touches nearly everything; Phase 0 must land green before any
  parallel work starts.
- Deck power 52 is a starting value and is explicitly a pre-PR balancing step.
