# Cardlash

Online browser 1v1 PvP card battler. Slay-the-Spire-style combat — energy, draw/discard/shuffle,
block, status effects — but player vs player.

**Single target only.** No multi-enemy encounters, no targeting UI, no AoE/splash cards. Every card
resolves against exactly one HP + block pool.

## Locked decisions

| Area          | Decision                                                                                       |
| ------------- | ---------------------------------------------------------------------------------------------- |
| Runtime       | Single Docker container. Node serves the static client and the WebSocket game loop on one port. |
| Authority     | Server-authoritative. Client renders snapshots and sends intents. It never computes game state. |
| Turns         | Alternating turn timer: Quick play 90s, Duels and Drafts 120s. Block clears at the start of your own turn, so it protects you through the opponent's turn. |
| Stack         | Vite + React + TypeScript client. `ws` server.                                                  |
| Rules engine  | Pure, deterministic, no DOM/Node APIs. Lives in `shared/`, imported by the server.              |
| RNG           | Seeded. Shuffles are reproducible from the match seed.                                          |
| Game modes    | Three modes, each with separate matchmaking, queues and wins leaderboard: **Quick play** (random 32-card deck, 10 attack / 6 skill / 3 power / 3 aside / 10 instant, 90s turns), **Duels** (the classic 83-card deck, 120s turns; private room-code matches are also Duels) and **Drafts** (9-card offers, pick 4, 8 rounds → 32-card deck within 5 minutes, then a 120s-turn match). |
| Deck          | Duels: fixed 83-card deck (one of each unique card plus duplicates of key attacks/wards). Quick play: seeded random 32-card deck with fixed type quotas. Drafts: the 32 cards each player picked. |
| Art           | Card art is CSS/SVG only (no image assets); profile pictures are user-uploaded WebP avatars.    |
| Auth          | Better Auth (email + password) with SQLite (`node:sqlite`), httpOnly session cookies, rate limiting and CSRF/origin checks. Guests can still play private room-code duels. Emails are used for sign-in and account management; you see and can change your own in the profile, admins see them in the Users and Reports tabs, and emails are never shown to other players or in survey exports. |
| Persistence   | SQLite in `DATA_DIR` (`cardlash.db`): Better Auth tables plus `user_stats`, `user_mode_stats` (per-mode stats, keyed by user + mode), `user_avatar`, `user_survey`, `user_admin`, `app_meta`, `card_ideas`, `card_idea_votes`, `bug_reports` and the anonymous `analytics_matches`, `analytics_plays`, `analytics_timeline`, `analytics_draft_picks` tables. Legacy `user_stats` rows were migrated into the `duels` mode. Auth secret is generated into `DATA_DIR/auth-secret` unless `BETTER_AUTH_SECRET` is set. |
| Matchmaking   | Authenticated matchmaking queues per game mode (Quick play / Duels / Drafts) pair players FIFO within the same mode only into a normal room; one queue entry per account (joining another mode replaces the old entry); queueing while already in an active room is rejected. |
| Stats         | Server records wins, games played, damage dealt and damage blocked per game mode from authoritative engine events when a match ends (authenticated seats only). Each mode has its own wins leaderboard, read from `user_mode_stats`; other leaderboards were removed. |
| Analytics     | Anonymous gameplay analytics in `analytics_*` tables: one row per finished match + per-card play rows + a per-match event timeline for match inspection + draft offer/pick rows. No user ids, names, emails or IPs are stored; match/draft ids are random UUIDs. Bot seats are excluded from all aggregate tables and bot draft picks are not recorded (bot matches still record the human seat). Served to admins in the Admin → Analytics tab (`GET /api/admin/analytics`, `/api/admin/analytics/matches[/:id]`, and JSON export at `/api/admin/analytics/export`) with mode, version and time-frame filters. Covered by the Privacy Policy; anonymous data is not part of GDPR export/deletion. |
| Avatars       | Authenticated uploads only: PNG/JPEG/WebP/GIF magic-byte + sharp decode validation, 5 MB upload cap, 256×256 WebP re-encode with metadata stripped, stored under 1 MB per player, served with `nosniff` and immutable versioned URLs. |
| Survey        | Authenticated players are prompted after their 2nd completed game (skippable). If skipped, the survey returns after their 4th game and requires questions 1 and 7; all freehand answers stay optional. Responses live in `user_survey`; `npm run survey:export` prints them as JSON. |
| Card ideas    | Ideas tab: community gallery with up/down voting (signed-in only). Signed-in players submit an idea (required functionality ≤150 chars; optional name, type, cost 0–9, description, drawn icon). Stored in `card_ideas` + `card_idea_votes`; admins can copy idea JSON and set status `added`/`rejected`. Admins and the submitting player can delete an idea (`DELETE /api/card-ideas/:id`), which also deletes its votes. Account export/delete includes ideas and votes. |
| Bug reports   | Always-present bug-report button (modal; guests see a sign-in prompt). Signed-in players submit body-only reports (trimmed, non-empty, ≤2000 chars) stored in `bug_reports` with statuses `open`/`in_progress`/`planned`/`resolved`/`rejected`, and see their own reports with status badges. Admins triage reports in Admin → Reports (author name and email) and can delete reports (`DELETE /api/admin/bug-reports/:id`). Reports are included in GDPR account export/delete. |
| Legal / GDPR  | In-app Terms of Service, Privacy Policy and Cookie Policy (operator details supplied at runtime via `LEGAL_*` env vars and `GET /api/legal`), essential-cookies notice, and self-service account export (`GET /api/account/export`, including stats, survey, avatar, card ideas/votes and bug reports) and permanent deletion (`DELETE /api/account`, removing all of it). Only strictly necessary cookies/storage are used. |
| Instant cards | Cards whose text includes “Draw a card” are type `instant` and resolve immediately on placement; the drawn card is usable that turn. |
| First round   | Round 1 is simultaneous: both players select/lock in, then queued cards resolve one at a time alternating seats starting with seat 0. Normal turn 2 then starts with seat 0. |
| Energy bonus  | Energy gained by queued cards is banked and added at the start of that player's next turn, above the 4-energy cap. Ember Curse grants its bonus on every tick including its final one. |
| Meta/stats    | `GET /api/meta` serves the package version and changelog; `GET /api/instance-stats` serves live online, registered, total matchmaking-queue and per-mode queue counts for this instance. |
| Bot           | Signed-in players can play the bot in every game mode from that mode's card (bot button → Easy/Hard popup). The bot is seat 1. Hard (`bot-cardlash`, “Cardlash Bot”) uses a greedy one-step simulation scoring HP/wards/energy/status effects; easy (`bot-cardlash-easy`, “Cardlash Easy Bot”) uses a deterministic seeded-random affordable card order with no scoring/lookahead. In Drafts the bot picks 4 of the 9 offered cards each round. Both are real `user` rows with per-mode stats so they appear on leaderboards, and both are excluded from the registered-player count, auto-admin promotion and admin user lists. Bot matches can be paused/resumed (timers and bot frozen, actions rejected while paused). |
| Admin         | `user_admin` table. If no admin exists, the earliest registered non-bot account is promoted automatically (checked at startup, `/api/me` and admin endpoints). Admin tab has Survey / Users / Reports sub-tabs: survey stats and answers, user management (avatar clearing, account deletion), and bug-report triage with status controls. Admin APIs require an admin session; self-delete is blocked in the admin panel; admins see player emails in the Users and Reports tabs. |
| Style         | **Arena** (chosen over Dungeon). Interactive prototype in `mockups/arena.html`. Cards are thrown onto the table; attack/power cards crack, flash, shatter and vanish as they activate, while defense cards stay in their owner's ward row with their own Block HP and absorb incoming hits (cracks show missing HP; shattered wards vanish). No "clash" zone. |

## Layout

```
shared/    rules engine, card data, types (pure)
server/    ws transport, rooms, authoritative turn loop, timers
client/    React UI
mockups/   standalone style explorations — not shipped
```

## Conventions

- Rules engine functions are pure: `(state, action) => newState`. Never mutate input.
- The client never derives damage, block, or draw order. It renders what the server sent.
- Card definitions are data plus small effect functions. No effect DSL.
- Strict TypeScript, no `any`.
- Commit after every plan step.
- Update this file when an architectural decision changes.

## Locked v1 rules (implemented in `shared/` + `server/`)

- **Status decay:** Strength, Vulnerable and Weak lose 1 level per round, starting one full round after
  they were last applied (applied in round N -> still full in round N+1 -> ticks at the start of round N+2).
- 80 HP, 4 energy, hand size 6, 83-card deck (one of each of the 63 unique cards plus duplicate attacks/wards);
  both players draw an opening hand of 5, seat 0 (host) acts first. At turn start the active player's hand is
  topped up to 6 (so seat 1 draws nothing on their first turn), energy refills, and their wards persist until destroyed.
- **Queued resolution (phase 2):** during your turn you place cards onto the mat queue (energy paid at placement;
  tap/drag to place, tap or drag back to hand to unplace for a refund, drag sideways to reorder). Pressing End Turn resolves the queue
  left-to-right in placement order, then the hand is discarded and the turn passes. The opponent sees queued
  cards as backs (count only, identities redacted) until they resolve. All queued cards, including wards and
  asides, stay in the middle queue row until End Turn; only then do wards move to the ward row and asides to
  their side columns.
- **Aside cards:** Regrowth resolves into a persistent aside beside its owner (heals 2 at the owner's turn start
  for 3 rounds, then returns to discard). Venom resolves into a persistent aside beside its *victim* (2 damage,
  bypassing wards, at the victim's turn start for 2 rounds, then returns to its owner's discard) — poison kills
  before that turn's regrowth can heal. Aside cards wait in the middle queue row (face-up to their owner, a back to
  the opponent) and move to the side columns when they activate on End Turn; they lay there until they expire.
- Turn timer per mode (Quick play 90s, Duels/Drafts 120s), started when the turn begins and **not** reset by placing/playing cards; on expiry
  the server auto-ends the turn (resolving any queued cards).
- **Drafts:** 8 rounds of 9-card offers (4 picks each, 32-card deck total) on one 5-minute shared clock; running out
  auto-fills random picks and starts the match. Both players pick simultaneously; a player who locked in sees the
  opponent's status. After the 8th round the match uses the drafted 32-card decks.
- Reconnect grace period: 60s after a disconnect during a live match, then forfeit. Resuming requires the seat token
  (client keeps it in `sessionStorage`). A live match `leaveRoom` counts as surrender.
- Surrender and forfeit are distinct end reasons in the log; the client confirms before surrendering.
- Draw pile order is hidden from both players (client sees only counts); the opponent's hand is sent as a count
  only, and `draw` events are redacted per viewer.
- Match end reasons: `hp` (lethal damage), `surrender`, `forfeit`; overlay text differs per reason.
- **Hand discards:** each player gets 2 match-long discards (never refill). A discard lets them select any number of cards in hand, discard them, and redraw that many.
- **Target preview:** hovering/focusing/dragging a card that targets a ward or copies an aside highlights the exact ward/aside it will affect.
- **Rematch:** after a duel ends, either player can offer a rematch; when both accept, a fresh match starts in the same room (no new code).
- **Rematch:** after a duel ends, either player can offer a rematch; when both accept, a fresh match starts in the same room (no new code).

## Known issues

None yet.

## Important files

- `.opencode/plan.md` — current v2 change plan and progress (all steps complete).
- `.opencode/map/` — section maps of shared/, server/, client/ and tests/.
- `README.md` — how to run (Docker / dev / production) and verify.
- `Dockerfile` (+ `.dockerignore`) — single-container image: serves the built client and the WS game loop on `PORT` (8080).
- `mockups/arena.html` (+ `arena.css`, `arena.js`) — current interactive Arena prototype (chosen style; solo vs AI).
  `mockups/duel.html` and `mockups/index.html` are superseded earlier mockups. `ai_studio_code.html` is the
  user-supplied visual reference whose bezels/playmat/card art were ported into the prototype.

## Scope log

- v1: room-code matches only. No deckbuilding, no meta-progression, no matchmaking queue, no bots.
- v2: accounts, lobby card library, quick-match queue, leaderboards, profile pictures, player survey, card ideas gallery, bug reports, EU legal pages, GDPR account export/delete, instant cards, simultaneous first round, live instance stats, version/changelog, easy/hard bot matches with pause/resume, admin panel (Survey / Users / Reports), profile editing and admin-visible emails.
- v2.5: game modes — Quick play (32-card deck, 90s turns), Duels (classic mode, private rooms), Drafts (8×4-of-9 picks on a 5-minute clock → 32-card match); per-mode queues and per-mode wins leaderboards; lobby cards with per-mode bot buttons; uniform Drafts card sizing.
- v2 candidates: deckbuilding, ranked, emotes, replays from the seed.
