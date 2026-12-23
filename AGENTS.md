# Cardlash

Online browser 1v1 PvP card battler. Slay-the-Spire-style combat — energy, draw/discard/shuffle,
block wards, status effects — but player vs player.

**Single target only.** No multi-enemy encounters, no targeting UI, no AoE/splash cards. Every card
resolves against exactly one HP + ward pool.

## Locked decisions

| Area          | Decision                                                                                       |
| ------------- | ---------------------------------------------------------------------------------------------- |
| Runtime       | Single Docker container. Node serves the static client and the WebSocket game loop on one port. |
| Authority     | Server-authoritative. Client renders snapshots and sends intents. It never computes game state. |
| Turns         | Alternating turn timer: Quick play 90s, Duels and Drafts 120s. Wards persist until destroyed (block does not clear at turn start). Hands top up to 6 at turn start. The first seat is rolled from the match seed, and after round 15 the arena collapses, damaging both seats more each round to end stalemates. Timed and Ranked use a per-player chess clock instead of the turn timer (5/15/24 h chosen, Ranked 30 min): it runs only on your turn, has no increment, keeps running while disconnected, and running out loses with end reason `timeout`. |
| Stack         | Vite + React + TypeScript client. `ws` server. SQLite via `node:sqlite`.                         |
| Rules engine  | Pure, deterministic, no DOM/Node APIs. Lives in `shared/`, imported by the server.              |
| RNG           | Seeded. Shuffles and proc chance rolls are reproducible from the match seed.                     |
| Classes       | Six arena classes (`shared/classes.ts`): Warden (wards), Assassin (Bleed), Berserker (overspend Energy for HP), Arcanist (Power discount), Oracle (longer asides), Duelist (hand 7). Each has 8 signature cards outside the 150-card global pool. Non-draft decks shuffle in 4 random class cards; the draft's 11th round offers all 8 and the player picks 4. |
| Procs         | Two layers (`shared/procs.ts` + engine). Tag reactions: cards and marks carry Fire/Poison/Bleed/Frost/Arcane/Physical style tags and a data-driven table fires named combos (chain depth 2, 2 procs per card per turn, no global damage cap but small proc damage). Listeners: "whenever X, do Y" riders on Powers (permanent) and Asides (while they last), at most twice per listener and four triggers per turn. Chance rolls use the seeded RNG and listener effects never chain listeners. "Whenever the enemy damages you" counts any hit that reached you, ward-absorbed or not. |
| Game modes    | Five modes. Unranked, each with its own queue and wins leaderboard: **Quick play** (4 class cards + 28 quota cards → 32-card deck, 80 HP, 90s turns), **Duels** (the whole 150-card pool + 4 class cards + repeats, 100 HP, 120s turns), **Drafts** (10 rounds of 15 offers with 3 picks plus an 11th class round (8 offered, pick 4) → 34-card deck, no draft clock; then an 80 HP, 120s-turn match) and **Timed** (custom decks on a chosen 5 min / 15 min / 24 h chess clock). **Ranked** is a separate queue: custom decks, a 30-minute clock and true Elo. Multi-queue covers any subset of the four unranked modes at once; Ranked is never combined. |
| Deck          | One standard ruleset: the card pool is the 150-card global pool (`shared/pools.ts`) plus the 48 class cards (`shared/classes.ts`). |
| Art           | Card art is CSS/SVG only (no image assets); profile pictures are user-uploaded WebP avatars.    |
| Auth          | Better Auth (email + password) with SQLite (`node:sqlite`), httpOnly session cookies, rate limiting and CSRF/origin checks. State-changing HTTP requests require a matching `Origin` (Host or `BETTER_AUTH_URL`; `X-Forwarded-Host` is never trusted), and browser WebSocket upgrades are origin-checked. Forwarded client-IP headers are trusted only when `TRUSTED_PROXIES` is set. Every match requires an account; the chosen class is saved on the account. Emails are used for sign-in and account management; you see and can change your own in the profile, admins see them in the Users and Reports tabs, and emails are never shown to other players or in survey exports. |
| Persistence   | SQLite in `DATA_DIR` (`cardlash.db`): Better Auth tables plus `user_mode_stats` (per-mode stats, keyed by user + mode), `user_class_stats` (per-class record), `user_avatar`, `user_active_class` (saved class per account), `seat_history` (last opening seat per account pair), `user_survey`, `user_admin`, `app_meta`, `card_ideas`, `card_idea_votes`, `bug_reports` and the anonymous `analytics_matches`, `analytics_plays`, `analytics_timeline`, `analytics_draft_picks` tables, plus `ratings`, `rating_history`, `season_badges`, `season_meta`, `decks`, `user_active_deck`, `daily_scores`, `replays`, `replay_owners`, `live_matches` and `live_match_actions`. Schema changes are ordered migrations under `server/migrations/` tracked in `schema_migrations`; the legacy `user_stats` table was migrated into `duels` mode stats and dropped. Auth secret is generated into `DATA_DIR/auth-secret` unless `BETTER_AUTH_SECRET` is set (minimum 32 characters). |
| Matchmaking   | Authenticated queues pair players FIFO within a shared mode; a multi-queue entry lists several modes and matches on any of them (random choice when several are available), one entry per account, and queueing while already in an active room is rejected. Ranked pairs by Elo band: ±100, widening 100 every 30 s, capped at ±600 unless the player widens the search (checkbox, or a button after 3 min). Repeat pairings alternate the opening seat (persisted per account pair in `seat_history`). |
| Rating        | True Elo per season: `expected = 1/(1+10^((opp-me)/400))`, `delta = round(K*(1-expected))` on a win and `-round(K*expected)` on a loss. K=100 for the first 10 games then 50, start 1000, floor 100, no decay. Seasons are anime-style UTC quarters (Winter Jan-Mar, Spring Apr-Jun, Summer Jul-Sep, Fall Oct-Dec); soft reset between seasons (`1000 + (old-1000)/2`) and hard reset on Jan 1. Season badges: exact rank inside the top 1% (crown, placement), percentile up to top 10%; the latest badge renders next to the username. |
| Custom decks  | Exactly 40 cards: 36 from the global pool + 4 of your class, max 2 copies, total energy cost <= 52 (a ceiling, not a target). 10 slots per account, one active deck, public/private controls profile display only (an opponent can always inspect your deck in a match), deck-code import/export. Used by Timed and Ranked. |
| Players       | Players tab: username prefix search and public profiles (avatar, favorite class, badges, rating and rank, Statistics with win rate and per-mode W/L, public Decks, match History with replay links) in Overview / Statistics / Decks / History sub-tabs. Guests can view profiles; emails are never shown. |
| Daily         | One seeded standard match per UTC day against the hard bot with a rotating fixed class pair, identical for everyone. Unlimited attempts; the board shows each account's best attempt. Score = win 100 + 5 per round + damage dealt + 2 per HP left when won. |
| Replays       | Every finished human match stores an anonymous replay: the analytics timeline (event labels), the match's initial engine state and the exact engine action log (from `live_match_actions`, which survives restarts), plus a separate `replay_owners` mapping. Older timeline-only replays still open in a legacy fold. Logs are kept indefinitely; account deletion removes ownership, never the log. Viewer with step/seek/autoplay and `?replay=` share links. |
| Live matches  | Rooms persist to SQLite (`live_matches` plus an append-only `live_match_actions` trail) after every action and rehydrate on restart; clocks resume from epoch timestamps so downtime is charged. An account finds its active matches on any device and can rejoin (seat transfer) or resign from a popup. |
| Stats         | Server records wins, games played, damage dealt and damage blocked per game mode from authoritative engine events when a match ends (authenticated seats only). `user_mode_stats` is keyed by user + mode; per-class records live in `user_class_stats`. Bot matches are practice and write no stats rows. Ranked adds Elo ratings, rating history and season badges; the leaderboard page has Rating (ranked, current season), Wins per mode and Daily tabs. |
| Analytics     | Anonymous gameplay analytics in `analytics_*` tables: one row per finished match (with each seat's class; the ruleset column is historical), per-card play rows, a per-match event timeline and draft offer/pick rows. No user ids, names, emails or IPs are stored; match/draft ids are random UUIDs. Bot seats are excluded from all aggregate tables and bot draft picks are not recorded (bot matches still record the human seat). Served to admins in the Admin → Analytics tab (`GET /api/admin/analytics`, `/api/admin/analytics/matches[/:id]`, JSON export at `/api/admin/analytics/export`) with mode, version and time-frame filters. Covered by the Privacy Policy; anonymous data is not part of GDPR export/deletion. |
| Avatars       | Authenticated uploads only: PNG/JPEG/WebP/GIF magic-byte + sharp decode validation, 5 MB upload cap, 256×256 WebP re-encode with metadata stripped, stored under 1 MB per player, served with `nosniff` and immutable versioned URLs. |
| Survey        | Authenticated players are prompted after their 2nd completed game (skippable). If skipped, the survey returns after their 4th game and requires questions 1 and 7; all freehand answers stay optional, but at least one answer is required and a completed survey cannot be resubmitted. Responses live in `user_survey`; `npm run survey:export` prints them as JSON. |
| Card ideas    | Ideas tab: community gallery with up/down voting (signed-in only). Signed-in players submit an idea (required functionality ≤150 chars; optional name, type, cost 0–9, description, drawn icon). Stored in `card_ideas` + `card_idea_votes`; admins can copy idea JSON and set status `added`/`rejected`. Admins and the submitting player can delete an idea (`DELETE /api/card-ideas/:id`), which also deletes its votes. Account export/delete includes ideas and votes. |
| Bug reports   | Always-present bug-report button (modal; guests see a sign-in prompt). Signed-in players submit body-only reports (trimmed, non-empty, ≤2000 chars) stored in `bug_reports` with statuses `open`/`in_progress`/`planned`/`resolved`/`rejected`, and see their own reports with status badges. Admins triage reports in Admin → Reports (author name and email) and can delete reports (`DELETE /api/admin/bug-reports/:id`). Reports are included in GDPR account export/delete. |
| Legal / GDPR  | In-app Terms of Service, Privacy Policy and Cookie Policy (operator details supplied at runtime via `LEGAL_*` env vars and `GET /api/legal`), essential-cookies notice, and self-service account export (`GET /api/account/export`, including stats, survey, avatar, card ideas/votes and bug reports) and permanent deletion (`DELETE /api/account`, removing all of it). Only strictly necessary cookies/storage are used. |
| Instant cards | Cards whose text includes “Draw a card” are type `instant` and resolve immediately on placement; the drawn card is usable that turn. |
| First round   | Round 1 is simultaneous: both players select/lock in, then queued cards resolve one at a time alternating seats starting with seat 0. Normal turn 2 then starts with seat 0. |
| Energy bonus  | Energy gained by queued cards is banked and added at the start of that player's next turn, above the 4-energy cap. Ember Curse grants its bonus on every tick including its final one. |
| Meta/stats    | `GET /api/meta` serves the package version and changelog; `GET /api/instance-stats` serves live online, registered, total matchmaking-queue and per-mode queue counts for this instance. |
| Bot           | Signed-in players can play the bot in every game mode from that mode's card (bot button → Easy/Hard popup). The bot is seat 1. Hard (`bot-cardlash`, “Cardlash Bot”) uses a greedy one-step simulation scoring HP/wards/energy/status effects; easy (`bot-cardlash-easy`, “Cardlash Easy Bot”) uses a deterministic seeded-random affordable card order with no scoring/lookahead. In Drafts the bot picks 4 of the 9 offered cards each round. Both are real `user` rows, but bot matches are practice: they write no stats rows, and both bots are excluded from every leaderboard, the registered-player count, auto-admin promotion and admin user lists. Bot matches can be paused/resumed (timers and bot frozen, actions rejected while paused). |
| Admin         | `user_admin` table. If no admin exists, the earliest registered non-bot account is promoted automatically (checked at startup, `/api/me` and admin endpoints). Admin tab has Survey / Users / Reports sub-tabs: survey stats and answers, user management (avatar clearing, account deletion), and bug-report triage with status controls. Admin APIs require an admin session; self-delete is blocked in the admin panel; admins see player emails in the Users and Reports tabs. |
| Style         | **Arena** (chosen over Dungeon). Interactive prototype in `mockups/arena.html`. Cards are thrown onto the table; attack/power cards crack, flash, shatter and vanish as they activate, while defense cards stay in their owner's ward row with their own Block HP and absorb incoming hits (cracks show missing HP; shattered wards vanish). No "clash" zone. |

## Layout

```
shared/    rules engine, card data, types (pure)
server/    ws transport, rooms, authoritative turn loop, timers, auth/API, stats
client/    React UI
tests/     rules engine + server integration suites
scripts/   survey/analytics export and pacing simulation
.github/   CI/CD workflows, automated review script, PR template
mockups/   standalone style explorations — not shipped
```

## Conventions

- Rules engine functions are pure: `(state, action) => newState`. Never mutate input.
- The client never derives damage, block, or draw order. It renders what the server sent. The one
  exception is the cosmetic hand/queue damage forecast, which is display-only and never sent back.
- Card definitions are data plus small effect functions. No effect DSL.
- Card face text lives once, in `CARDS[id].text` (`shared/cards.ts`), with `\n` marking line breaks; the
  client renders it (numbers bolded) and the Library and the "How to play" panel read the same strings.
  Card faces also print the card type and a pill badge for the headline number. A card may carry an optional
  `detail` shown on its back (hover/focus in a match, the Library's Details toggle): the long explanation,
  plus its tags and the combos those tags can start.
- Card text is written for a player who has never seen the game: totals instead of deltas ("Deals 12 if…"),
  named targets, explicit timing ("before the hit", "left in your hand", "last round"), and
  "For N rounds: at your turn start, …" for every aside. Terms the faces lean on are defined in the
  Library rules legend and the in-match "How to play" panel.
- Strict TypeScript, no `any`.
- Update this file when an architectural decision changes.

## CI/CD and PR workflow

**Never push directly to `main`.** Every feature, fix, chore or documentation change goes through a
pull request, even for small changes and even when an agent makes the change.

1. **Branch.** Create a feature branch from up-to-date `main` (for example `feat/<short-name>`,
   `fix/<short-name>`, `chore/<short-name>`). Commit the work there.
2. **Verify locally** when Node is available: `npm run typecheck`, `npm test`, `npm run build`.
3. **Open a PR** with `gh pr create` against `main`. Use the PR template: summary, test plan and
   checklist (including whether `AGENTS.md` changed).
4. **Automated review runs on every PR push** (`.github/workflows/automated-review.yml` +
   `.github/scripts/automated-review.mjs`):
   - Deterministic checks catch conflict markers, focused tests (`.only`), explicit `any`,
     `debugger`, secrets and debug logging.
   - GitHub Models reviews the diff for correctness, security, project-rule violations and missing
     tests, and posts/updates a single PR comment. The **Automated review** check fails on any
     `blocker` or `major` finding.
5. **Required CI checks** (`.github/workflows/ci.yml`): **Typecheck**, **Test**, **Build** and
   **Docker build**. Every PR must also bump the package version and add a matching entry to
   `shared/changelog.ts`, enforced by the **Changelog** job
   (`.github/scripts/check-version-changelog.mjs`). **CodeQL** (`.github/workflows/codeql.yml`)
   also scans the PR for security issues.
6. **Resolve everything before merging.** Fix all failing checks and every `blocker`/`major`
   automated-review finding (push updates to the same PR; checks rerun). Address review comments and
   resolve conversations. Do not merge with a red check or unresolved review thread.
7. **Merge** only when all required checks are green and the branch is up to date with `main`:
   `gh pr merge --squash --delete-branch`. Do not bypass branch protection.
8. **CD:** After a merge to `main`, the successful CI run triggers
   `.github/workflows/docker-publish.yml`, which builds multi-arch images (linux/amd64 + linux/arm64)
   and publishes `ghcr.io/sagi-cha/cardlash` (`latest`, `main` and `sha-*` tags). `v*` tags publish
   semver tags.

Branch protection on `main` is a repository ruleset that requires a PR, an up-to-date branch, the
required checks (`Typecheck`, `Test`, `Build`, `Docker build`, `Automated review`, `CodeQL`) and
conversation resolution, and blocks force pushes and deletion.

## Locked rules

- **Status decay:** Strength, Vulnerable and Weak lose 1 level per round, starting one full round after
  they were last applied (applied in round N -> still full in round N+1 -> ticks at the start of round N+2).
- **Match setup:** 4 energy, hand size 6, both players draw an opening hand of 6, seat 0 (host) acts
  first. At turn start the active player's hand is topped up to 6 (so seat 1 draws nothing on their
  first turn), energy refills, and their wards persist until destroyed.
  Duels uses 100 HP and the 83-card starter deck; Quick play and Drafts use 80 HP and a 32-card deck.
- **Queued resolution (phase 2):** during your turn you place cards onto the mat queue (energy paid at placement;
  tap/drag to place, tap or drag back to hand to unplace for a refund, drag sideways to reorder). Pressing End Turn resolves the queue
  left-to-right in placement order, then the hand is discarded and the turn passes. The opponent sees queued
  cards as backs (count only, identities redacted) until they resolve. All queued cards, including wards and
  asides, stay in the middle queue row until End Turn; only then do wards move to the ward row and asides to
  their side columns.
- **Aside riders:** an aside whose text says "at your turn start" fires on every one of its N rounds,
  the last included; the aside expires after that final rider pass.
- **Aside cards:** Regrowth resolves into a persistent aside beside its owner (heals 2 at the owner's turn start
  for 3 rounds, then returns to discard). Venom resolves into a persistent aside beside its *victim* (2 damage,
  bypassing wards, at the victim's turn start for 2 rounds, then returns to its owner's discard) — poison kills
  before that turn's regrowth can heal. Aside cards wait in the middle queue row (face-up to their owner, a back to
  the opponent) and move to the side columns when they activate on End Turn; they lay there until they expire.
- Turn timer per mode (Quick play 90s, Duels/Drafts 120s), started when the turn begins and **not** reset by placing/playing cards; on expiry
  the server auto-ends the turn (resolving any queued cards).
- **Drafts:** 8 rounds of 9-card offers (4 picks each, 32-card deck total) with no draft clock. Both
  players draft independently and simultaneously; a player who locked in sees the opponent's status.
  After the 8th round the match uses the drafted 32-card decks.
- Reconnect grace period: 60s after a disconnect during a live match, then forfeit. A signed-in player
  rejoins an active match by account (`rejoinMatch`) from any device; the seat token stays server-side in
  the stored match record. A live match `leaveRoom` counts as surrender.
- Surrender and forfeit are distinct end reasons in the log; the client confirms before surrendering.
- Draw pile order is hidden from both players (client sees only counts); the opponent's hand is sent as a count
  only, and `draw` events are redacted per viewer.
- Match end reasons: `hp` (lethal damage), `surrender`, `forfeit`; overlay text differs per reason.
- **Hand discards (mulligans):** each player gets 2 match-long discards (never refill). A discard lets them select any number of cards in hand, discard them, and redraw that many.
- **Target preview:** hovering/focusing/dragging a card that targets a ward or copies an aside highlights the exact ward/aside it will affect.
- **Rematch:** after a duel ends, either player can offer a rematch; when both accept, a fresh match starts in the same room (no new code).

## Important files

- `.github/workflows/` — CI (`ci.yml`), automated PR review (`automated-review.yml`), CodeQL
  (`codeql.yml`) and Docker publishing (`docker-publish.yml`).
- `.github/scripts/automated-review.mjs` — deterministic + GitHub Models PR review script.
- `.github/PULL_REQUEST_TEMPLATE.md` — required PR summary/test/checklist.
- `README.md` — how to run (Docker / dev / production) and verify.
- `Dockerfile` (+ `.dockerignore`) — single-container image: serves the built client and the WS game loop on `PORT` (8080).
- `mockups/arena.html` (+ `arena.css`, `arena.js`) — current interactive Arena prototype (chosen style; solo vs AI).
  `mockups/duel.html` and `mockups/index.html` are superseded earlier mockups.

## Scope log

- v1: room-code matches only. No deckbuilding, no meta-progression, no matchmaking queue, no bots.
- v2: accounts, lobby card library, quick-match queue, leaderboards, profile pictures, player survey, card ideas gallery, bug reports, EU legal pages, GDPR account export/delete, instant cards, simultaneous first round, live instance stats, version/changelog, easy/hard bot matches with pause/resume, admin panel (Survey / Users / Reports), profile editing and admin-visible emails.
- v2.5: game modes — Quick play (32-card deck, 90s turns), Duels (83-card deck, 100 HP, private rooms), Drafts (8×4-of-9 picks, no draft clock → 32-card match); per-mode queues and per-mode wins leaderboards; lobby cards with per-mode bot buttons; uniform Drafts card sizing.
- v2 candidates: deckbuilding, ranked, emotes, replays from the seed.
- v2.6: Profile rebranded into Settings (appearance, career, account, data) with browser-saved color
  themes (Dark, Light, Catppuccin, Tokyo Night, Nord, Gruvbox) applied through the `--h-*` tokens.
- v3: six classes with signature cards, a two-layer proc system (tag reactions +
  listeners), a 150-card global pool plus 48 class cards (one standard ruleset - the
  classic pool and the ruleset toggle were removed), seeded first seat, Arena Collapse,
  and the 11-round draft.
- v4: competitive ladder - ranked Elo with seasons and badges, chess clocks and
  multi-queue, custom decks, public player profiles and search, the daily challenge,
  replays, SQLite-backed live matches with rejoin/resign, and bots demoted to practice.
