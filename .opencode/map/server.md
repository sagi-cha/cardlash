# server/

Node HTTP + WebSocket server. `server/index.ts` boots `createAppServer` from `server/app.ts`.

- `server/app.ts` — HTTP/WS server factory; static serving, security headers, HTTPS redirect, Better Auth handler, REST API routes: legal/meta/instance-stats, admin overview/users/bug-reports, `/api/me`, leaderboard, survey, card ideas, bug reports (`GET/POST /api/bug-reports`), avatar upload/serve, account export/delete. Wires RoomManager to SQLite stats/avatars/ranks.
- `server/rooms.ts` — `RoomManager`: WebSocket lifecycle, room codes, join/reconnect tokens, matchmaking queue, rematch, turn timers, disconnect grace/forfeit, bot matches (difficulty routing, pause/resume, frozen timers/bot), `parseClientMessage` validation, snapshot broadcasts.
- `server/bot.ts` — bot identities/profiles (`BOT_USER_ID` hard, `BOT_EASY_USER_ID` easy, names, `isBotUserId`, `ensureBotUser` creates both rows), greedy hard `botPlan` and deterministic seeded-random easy `botPlan`.
- `server/db.ts` — opens SQLite (`cardlash.db`), auth secret loading/creation, creates app tables (`user_stats`, `user_avatar`, `user_survey`, `user_admin`, `app_meta`, `card_ideas`, `card_idea_votes`, `bug_reports`).
- `server/auth.ts` — Better Auth configuration (email/password, cookies, rate limit).
- `server/admin.ts` — admin promotion (earliest non-bot account), `isAdmin`, `clearAvatar`, `getAdminOverview` (survey stats, rating distributions, answers, users excluding both bots).
- `server/account.ts` — GDPR `exportAccount` (account, stats, survey, avatar, card ideas/votes, bug reports) and transactional `deleteAccount` (removes all user rows including bug reports).
- `server/stats.ts` — authoritative event accumulation, `recordMatch`, stats/leaderboard queries, avatar version/URL, `getUserCount` (excludes both bots), wins rank.
- `server/ideas.ts` — card idea parsing, validation, storage, listing, voting, status updates, author/admin deletion.
- `server/reports.ts` — bug report constants/types, `parseBugReport` (trimmed non-empty ≤2000 chars), create/list own, admin list with author name and email, status validation/update (`open`, `in_progress`, `planned`, `resolved`, `rejected`), admin delete.
- `server/survey.ts` — survey prompt status, answer validation, skip/submit.
- `server/legal.ts` — runtime `LEGAL_*` env config.
- `server/meta.ts` — package version + changelog response.
