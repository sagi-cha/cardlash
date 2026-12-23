# Cardlash

A browser 1v1 PvP card battler: Slay-the-Spire-style combat (energy, draw/discard/shuffle,
block wards, status effects) but player vs player. Single target only — every card resolves
against exactly one HP + ward pool.

- **Five modes**, each with its own queue: **Quick play** (seeded 32-card deck: 4 class cards +
  28 quota cards, 80 HP, 90s turns), **Duels** (the full 150-card pool + 4 class cards + repeats,
  100 HP, 120s turns; private room-code matches are Duels too), **Drafts** (10 rounds of 3-of-15
  picks plus a class round, then a 34-card, 80 HP, 120s match), **Timed** (custom decks on a
  5 min / 15 min / 24 h chess clock) and **Ranked** (custom decks, a 30-minute clock, true Elo with
  seasons and badges). Multi-queue lets you wait on several unranked modes at once.
- **4 energy, hand size 6**, alternating turns. The first seat is rolled from the match seed.
  Six classes, a two-layer proc system and a 150-card global pool plus 48 class cards; Arena
  Collapse ends stalemates after round 15.
- **Competitive ladder**: Elo ratings with seasonal resets and badges, public player profiles
  with search, custom decks (40 cards, power ceiling 52), a daily seeded challenge, replays with
  share links, and match persistence so you can rejoin an active match from any device.
- Cards are **queued on the mat** during your turn (drag to place/reorder, drag back to take
  back) and only resolve, left-to-right, when you press End Turn. Your opponent sees card
  backs until then, and your foe's HP bar forecasts the damage your queue would deal.
- **Defend** cards stay on the table as physical wards with their own Block HP; they soak
  hits oldest-first and stay until destroyed (they never expire).
- **Aside cards:** Venom poisons the enemy (2 damage at their turn start for 2 rounds,
  bypassing wards); Regrowth sits beside you healing 2 HP per turn for 3 rounds. Echo repeats your last aside effect on its original target.
- **Hand discards:** each player has 2 match-long discards; select any number of cards in hand, discard them, and redraw that many.
- **Target preview:** cards that steal/duplicate/shatter wards or copy an aside highlight the exact target on hover/focus/drag.
- Private rooms are invite-only by 5-character code; disconnects get a 60s reconnect grace
  period (in draft or match), then a forfeit.
- **Accounts** (Better Auth, email + password) with secure httpOnly session cookies. Every match,
  including private room-code duels, needs an account; it also carries matchmaking, stats, your
  saved class and avatars.
- **Lobby hub** with a full card library (every card and its effects), the mode cards,
  a class picker, leaderboards and settings.
- **Matchmaking queue** pairs authenticated players FIFO within a shared mode; multi-queue
  waits on several modes at once, with a floating popup while you browse.
- **Leaderboards** with Rating (ranked), Wins per mode and Daily tabs (ties share a rank);
  damage dealt, damage blocked and games played are tracked per account and mode and shown in
  Settings.
- **Profile pictures**: PNG/JPEG/WebP/GIF uploads are validated, resized to 256×256 WebP and
  compressed under 1 MB per player.
- **Color themes**: Dark, Light, Catppuccin, Tokyo Night, Nord and Gruvbox, picked in Settings and
  saved in the browser.
- **Player survey**: pops up after a player's 2nd completed game (skippable). If skipped, it
  returns after their 4th game and requires questions 1 and 7; all freehand answers stay optional.
  Responses are stored in `user_survey` and can be exported with `npm run survey:export`.
- **Card ideas**: signed-in players can submit card ideas from the Ideas tab with an optional name, type, cost,
  description and a drawable icon (pen, eraser, colors, undo/redo); functionality is required (max 150 chars).
  Ideas appear in a community gallery with up/down voting, and admins can copy idea JSON or mark ideas as
  added/rejected.

- **EU legal / GDPR**: Terms of Service, Privacy Policy and Cookie Policy pages, an essential-cookies
  notice, and self-service “Download my data” / “Delete account” in the Settings tab.
- **Instant cards**: cards with “Draw a card” resolve immediately when played, so the drawn card is usable that turn.
- **Simultaneous first round**: both players select cards at the same time, lock in, then cards resolve alternating starting with seat 0.
- **Live instance stats**: lobby shows online players and registered accounts for this instance.
- **Version + changelog**: footer shows the current version and opens the on-site changelog.
- **Bot matches**: signed-in players can choose “Play easy bot” (deterministic random card order, no lookahead) or “Play hard bot” (greedy one-step scoring). Each bot is its own leaderboard identity, and bot matches can be paused/resumed.
- **Bug reports**: an always-present bug button opens a report modal for signed-in players to submit reports and track their statuses. Admins triage reports in the Reports tab.
- **Admin panel**: the first registered account becomes admin automatically. Admins get an Admin tab split into Survey (KPI overview, rating distribution charts, survey answers by question or respondent), Users (registered accounts, avatar clearing, account deletion) and Reports (bug report triage with status controls), plus an Analytics tab with anonymous match, card, draft and outcome data, filters and a JSON export.
- Server-authoritative: the client renders personalized snapshots and replays server events
  as animations; it never computes damage, block, or draw order.
- No image assets — all card art is inline CSS/SVG in the Arena style.

## Run

### Docker (recommended)

Prebuilt multi-arch image (linux/amd64 + linux/arm64) on GitHub Container Registry:

```sh
docker run -p 8080:8080 -v cardlash-data:/app/data ghcr.io/sagi-cha/cardlash:latest
```

Or with Compose (see `docker-compose.yml`):

```sh
docker compose up -d
```

Build locally instead:

```sh
docker build -t cardlash .
docker run -p 8080:8080 -v cardlash-data:/app/data cardlash
```

Open http://localhost:8080 — sign in, join the quick-match
queue, browse the card library, check leaderboards and upload a profile picture.

### Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `8080` | HTTP + WebSocket port. |
| `STATIC_DIR` | `dist/client` | Built client directory. |
| `DATA_DIR` | `./data` | SQLite database (`cardlash.db`) and generated auth secret. Mount a volume here in Docker. |
| `BETTER_AUTH_URL` | inferred from request | Public origin of the deployment. Set it in production; `https://` also marks auth cookies `Secure`. |
| `BETTER_AUTH_SECRET` | generated in `DATA_DIR/auth-secret` | Optional secret override; must be at least 32 characters. |
| `FORCE_HTTPS` | empty | Set to `1` to 301 plain HTTP requests to HTTPS. Requests with `X-Forwarded-Proto: http` are always redirected. |
| `TRUSTED_PROXIES` | empty | Comma-separated proxy IPs/CIDRs. Forwarded client-IP headers (`X-Forwarded-For`, `X-Real-IP`, `CF-Connecting-IP`) are only trusted when this is set. |
| `LEGAL_ENTITY` | `Cardlash` | Operator / data controller name shown in the legal pages. |
| `LEGAL_CONTACT_EMAIL` | empty | Contact email for privacy and legal requests. |
| `LEGAL_ADDRESS` | empty | Optional postal address shown in the legal pages. |
| `LEGAL_JURISDICTION` | generic wording | Governing-law jurisdiction for the Terms of Service. |
| `LEGAL_LAST_UPDATED` | hidden | “Last updated” date shown on the legal pages. |

### Survey responses

```sh
npm run survey:export
# or, inside the container:
docker compose exec cardlash node scripts/export-survey.mjs
```

Prints all stored survey responses as JSON (including user name and question answers).

### Analytics export

Admins can download the filtered analytics data as JSON from Admin → Analytics with the **Export JSON**
button. The download uses the current mode, version and time-frame filters and includes matches, plays,
draft picks and the per-match event timeline (`GET /api/admin/analytics/export`, same admin auth).

For local use without the admin UI:

```sh
npm run analytics:export                      # JSON to stdout (matches, plays, draft picks)
npm run analytics:export -- --out data.json   # write to a file
npm run analytics:export -- --mode duels      # filter matches by mode
npm run analytics:export -- --timeline        # also include the per-match event timeline (large)
```

Reads the anonymous `analytics_*` tables from `DATA_DIR/cardlash.db`.

### Pacing simulation

```sh
npx tsx scripts/simulate-matches.ts 300 35              # 300 matches per mode/policy, 35s average turn
npx tsx scripts/simulate-matches.ts 300 35 aggro        # only the aggro policy
npx tsx scripts/simulate-matches.ts 300 35 aggro drafts # only Drafts with the aggro policy
```

Runs four policies per mode with the real rules engine: `aggro` (damage-first, like an aggressive human),
`hard` (the server's greedy scoring bot), `easy` (the server's random-order bot) and `random` (random card
attempts). The simultaneous first round counts as one turn of wall-clock time. Prints rounds, turns, estimated duration and the share of
matches inside the product targets (Quicks 4-6 min, Drafts 6-10 min, Duels 8-12 min).

### Legal details

Set the `LEGAL_*` environment variables listed above. The Terms of Service, Privacy Policy and
Cookie Policy pages fetch them at runtime from `GET /api/legal`.

GDPR endpoints (authenticated, same-origin for state changes):

- `GET /api/account/export` — JSON download of account, stats, survey response, avatar, card ideas and votes, and bug reports.
- `DELETE /api/account` — permanently deletes the account, sessions, stats, avatar, survey response, card ideas and votes, and bug reports.

### Local development

```sh
npm install
npm run dev        # server on 8080 + Vite client on 5173 (proxies /ws)
```

### Production (no Docker)

```sh
npm run build      # dist/client (Vite) + dist/server.js (esbuild)
npm start          # node dist/server.js — serves client + WS on PORT (default 8080)
```

## Verify

```sh
npm run typecheck  # strict TS for client and server
npm test           # rules engine + server integration suites
npm run build      # Vite client + bundled server
```

## CI/CD

Every change goes through a pull request to `main`. PRs run CI (typecheck, tests, build, Docker
build), CodeQL, and an automated review workflow that posts findings and fails on blocking issues.
All required checks must pass and review findings must be resolved before merging. After a merge to
`main`, a successful CI run publishes the multi-arch Docker image to GHCR. See `AGENTS.md` for the
full development workflow.

## Layout

```
shared/    pure deterministic rules engine, card data, types, protocol
server/    ws transport, rooms, queue, auth/API, stats, avatars, static serving
client/    React UI (lobby hub, card library, leaderboard, settings, waiting room, Arena match)
mockups/   standalone style explorations — not shipped
```

See `AGENTS.md` for locked design decisions and `.opencode/plan.md` for the build plan.
