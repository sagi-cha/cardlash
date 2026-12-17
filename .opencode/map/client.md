# client/

React + TypeScript UI rendered from server snapshots; never computes game state.

- `client/main.tsx` — React root.
- `client/App.tsx` — top-level state: auth session, WebSocket `GameSocket`, snapshot queue/replay drain, survey prompt, legal/cookie overlays, toast, bug report launcher; routes between `Home`, `WaitingRoom` and `Match`; sends `playBot` with chosen difficulty and pause/resume messages.
- `client/Home.tsx` — lobby shell/tabs (Play, Cards, Ideas, Leaderboard, Profile, Admin for admins), auth panel, quick-match card (`Find match`, `Play easy bot`, `Play hard bot`), private duel forms, card library, leaderboard, profile/account controls.
- `client/Lobby.tsx` — waiting room for private room code.
- `client/Match.tsx` — Arena match screen: HUD/HP/wards/asides, hand/queue interactions, discard popover, target preview, pause overlay/button for bot matches, fullscreen/wake-lock, end overlay/rematch.
- `client/effects.ts` — event playback animations (`playEvents`, `playAdopted`), instant HP HUD patching, persistent temp ward/aside cards during resolution.
- `client/fx.ts` — DOM/FX helpers: fly cards, throw/shatter effects, persistent temp board cards.
- `client/arenaDom.ts` / `client/cardDom.ts` — cached DOM handles/selectors for match HUD/cards.
- `client/cards.tsx` — card component/art defs (`SvgDefs`, `CardView`).
- `client/cardArt.ts` — inline SVG card art/text metadata.
- `client/forecast.ts` — client-side display forecast for queued damage (rendering aid only).
- `client/net.ts` — WebSocket wrapper with connection status/reconnect.
- `client/auth.ts` — Better Auth client.
- `client/storage.ts` — guest name/session reconnect storage.
- `client/AdminPanel.tsx` — admin panel with Survey / Users / Reports sub-tabs: KPI overview, rating charts, survey answers by question/respondent, user table with emails and avatar clear/delete, bug report triage list with author emails, status selects, delete and report count.
- `client/BugReport.tsx` — always-present fixed bug-icon launcher + modal: sign-in prompt for guests, report textarea/counter/submit for signed-in players, own reports list with status badges/dates.
- `client/IdeasTab.tsx` — card idea form/drawing canvas and community gallery with voting/moderation.
- `client/SurveyModal.tsx`, `client/ChangelogModal.tsx`, `client/CookieBanner.tsx`, `client/Legal.tsx` — survey, changelog, cookie notice and legal pages (Terms/Privacy/Cookies, including bug reports data).
- `client/demoSnapshot.ts` — deterministic snapshot for `?demo=1` visual QA.
- `client/log.tsx` — match log formatting.
- `client/arena.css` — all Arena styling: stage/HUD/cards/fly layer/overlays, lobby/auth/ideas/admin, legal/cookie, bug launcher/modal and status badges.
