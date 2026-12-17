# Cardlash v2 change plan

Tasks (approved 2026-12-17):
1. Discard button restyled distinct from End Turn + confirm-discard popover never covered by hand cards.
2. First-round shield→attack ordering regression test (no engine change expected).
3. HP bar/digits update instantly during event animations.
4. Wards/asides always visible on board (first round + during resolution): temp board cards in fly layer, own queued defense cards as pending wards, own queued asides visible, opponent backs hidden.
5. Bot pause button (pause/resume messages, frozen timer + bot, paused overlay, lock actions).
6. Easy bot + separate "Play easy bot" / "Play hard bot" buttons, separate easy-bot identity, both bots excluded from user lists/registered counts.
7. Always-present bug report button + modal, bug_reports table + APIs, own reports list, admin handling, GDPR export/delete.
8. Admin panel split into Survey / Users / Reports sub-tabs.
9. Tests, typecheck, build, docs/map/AGENTS updates.

## Steps
1. Create `.opencode/plan.md` + `.opencode/map/` stub; commit → verify: files present, clean status after commit.
2. Items 1+2: discard styling and confirm popover above hand → verify: typecheck + CSS stacking review.
3. Item 3: engine regression test (seat 0 Defend, seat 1 Strike first round) → verify: `npm test -- tests/engine.test.ts`.
4. Item 4: instant HP HUD patching during `playEvents` → verify: typecheck, HP handlers cover hpLost/selfDamaged/healed/poisonTicked/regrowthTicked/asideTicked.
5. Item 5: persistent temp ward/aside cards in fly layer + pending ward preview for own queued defense cards → verify: typecheck, DOM handles in Match/effects.
6. Item 6: pause/resume bot protocol, room timers, snapshot, UI pause button + overlay → verify: tests in features/server.
7. Item 7: easy bot + difficulty routing + bot exclusions + Home buttons → verify: tests for easy bot, exclusions, leaderboard.
8. Item 8: bug report DB/API/admin/GDPR/UI button + modal → verify: API tests (auth, validation, admin perms, export/delete).
9. Item 9: AdminPanel sub-tabs Survey/Users/Reports → verify: typecheck + build.
10. Final: tests, typecheck, build; update AGENTS.md, map, plan; commit → verify: all green, clean git status.

## Status
- [x] Step 1 — plan + map stubs
- [x] Step 2 — discard button/confirm popover
- [x] Step 3 — first-round regression test
- [x] Step 4 — instant HP updates
- [x] Step 5 — persistent ward/aside visibility
- [x] Step 6 — bot pause
- [x] Step 7 — easy bot
- [x] Step 8 — bug reports
- [x] Step 9 — admin sub-tabs
- [ ] Step 10 — verify + docs
