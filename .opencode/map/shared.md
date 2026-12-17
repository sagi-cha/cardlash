# shared/

Pure, deterministic code imported by both server and client. No DOM or Node APIs.

- `shared/types.ts` — core types: `PlayerIndex`, `CardId`, `GameState`, `PlayerState`, `GameEvent`, `GameAction`, `PlayerView`, `GameSnapshot` (includes `isBot`, `paused`, `pausedRemainingMs`, `queuedAsides`, `lastAside`, `mulligansLeft`).
- `shared/protocol.ts` — WebSocket message unions: `ClientMessage` (room, card placement, queue, rematch, `playBot` with optional `BotDifficulty`, `pauseBot`/`resumeBot`), `ServerMessage`, `ErrorCode`, `BotDifficulty = 'easy' | 'hard'`.
- `shared/view.ts` — `toSnapshot` (personalized views, hidden opponent hand/queue identities, snapshot meta flags), `redactEventsFor`, aside holder/effect helpers (`asideHolderSeat`, `queuedAsideEffect`, `queuedAsideHolderSeat`, `asideKindLabel`).
- `shared/engine.ts` — pure rules engine: `createMatch`, `applyAction`, placement/unplacement/reorder, mulligan, `endTurn`, surrender/forfeit, queue resolution, simultaneous first round, `previewQueueResolution`.
- `shared/cards.ts` — 30-card definitions (data + effect functions), deck construction and constants (`MAX_HP`, `TURN_TIME_MS`, room/name limits).
- `shared/rng.ts` — seeded mulberry32 RNG and `shuffleWithRng`.
- `shared/legal.ts` — `LegalConfig` shape served by `/api/legal`; legal page text lives in `client/Legal.tsx`.
- `shared/changelog.ts` — `ChangelogEntry[]` shown in the lobby changelog modal.
