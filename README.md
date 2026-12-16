# Cardlash

A browser 1v1 PvP card battler: Slay-the-Spire-style combat (energy, draw/discard/shuffle,
block wards, status effects) but player vs player. Single target only — every card resolves
against exactly one HP + ward pool.

- **80 HP, 4 energy, hand size 6**, 120s alternating turns (seat 0 / host moves first).
- Fixed 40-card deck: one copy of each of the 30 unique cards plus duplicate attacks and ward cards so attacks/defenses appear more often than asides.
- Cards are **queued on the mat** during your turn (drag to place/reorder, drag back to take
  back) and only resolve, left-to-right, when you press End Turn. Your opponent sees card
  backs until then, and your foe's HP bar forecasts the damage your queue would deal.
- **Defend** cards stay on the table as physical wards with their own Block HP; they soak
  hits oldest-first and stay until destroyed (they never expire). Wards were buffed slightly (Defend 6, Bulwark 4, Barricade 11, Hearthfire 5, Rally 4).
- **Aside cards:** Venom poisons the enemy (2 damage at their turn start for 2 rounds,
  bypassing wards); Regrowth sits beside you healing 2 HP per turn for 3 rounds. Echo repeats your last aside effect on its original target.
- **Hand discards:** each player has 2 match-long discards; select any number of cards in hand, discard them, and redraw that many.
- **Target preview:** cards that steal/duplicate/shatter wards or copy an aside highlight the exact target on hover/focus/drag.
- Rooms are invite-only by 5-character code; disconnects get a 60s reconnect grace period,
  then a forfeit.
- Server-authoritative: the client renders personalized snapshots and replays server events
  as animations; it never computes damage, block, or draw order.
- No image assets — all card art is inline CSS/SVG in the Arena style.

## Run

### Docker (recommended)

Prebuilt multi-arch image (linux/amd64 + linux/arm64) on GitHub Container Registry:

```sh
docker run -p 8080:8080 ghcr.io/sagi-cha/cardlash:latest
```

Or with Compose (see `docker-compose.yml`):

```sh
docker compose up -d
```

Build locally instead:

```sh
docker build -t cardlash .
docker run -p 8080:8080 cardlash
```

Open http://localhost:8080 — one player creates a duel and shares the room
code / invite link (`?room=CODE`); the other joins and the match starts.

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
```

## Layout

```
shared/    pure deterministic rules engine, card data, types, protocol
server/    ws transport, rooms, authoritative turn loop, timers, static serving
client/    React UI (lobby, waiting room, Arena match screen + animations)
mockups/   standalone style explorations — not shipped
```

See `AGENTS.md` for locked design decisions and `.opencode/plan.md` for the build plan.
