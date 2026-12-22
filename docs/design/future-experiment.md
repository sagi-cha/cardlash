# Plan: "future" experiment

Status: approved by the user. Branch `experiment/future`. No merging for now.

## Goal

Turn Cardlash from one shared identity and 63 partly-redundant cards into a game with six classes, a
two-layer proc system, and a genuinely distinct 150-card global pool, without breaking mode balance or
match length.

## Locked decisions

| Area         | Decision                                                                                                              |
| ------------ | --------------------------------------------------------------------------------------------------------------------- |
| Branch       | `experiment/future` (the requested name contains a space and colon, which git forbids). No merging for now.            |
| Classes      | Six, usable in every mode, chosen before queuing. Bots get one too.                                                   |
| Class cards  | 8 per class (48 total), outside the 150. Outside Draft: 4 random ones shuffled into your deck. Draft: 11th round offers all 8, you pick 4. |
| Global pool  | Exactly 150 unique cards. Re-skins removed. No rarity tiers.                                                         |
| Quick play   | 32 cards: 4 fixed class cards + 28 filling the existing type quotas. 80 HP, 90s.                                      |
| Duels        | All 150 cards + 4 class cards + repeats as needed for balance. 100 HP, 120s.                                          |
| Drafts       | 10 global rounds x 15 offers x 3 picks, then the class round (8 offered, pick 4) = 34-card deck. 80 HP, 120s.         |
| Proc damage  | No cap. Individual proc damage stays small; a rare ~1% god hand is acceptable.                                       |
| Stats        | Per-mode leaderboards unchanged. Analytics records class. Profile gets a per-class wins/losses/win-rate widget.       |
| Balance      | Simulation gates, match length within +/-15% of today.                                                               |

## Classes

| Class    | HP  | Passive                                                                                          | Affinity      |
| -------- | --- | ------------------------------------------------------------------------------------------------ | ------------- |
| Warden   | +10 | Starts with a 4 Block ward; wards you create gain +1 Block                                        | Skill         |
| Assassin | -10 | Attacks have a 20% chance (seeded) to apply 1 Bleed                                               | Attack        |
| Berserker| +5  | May overspend 1 energy per turn; the pip renders red and the 2 HP cost is previewed on the HP bar | Attack/Power  |
| Arcanist | 0   | First Power each turn costs 1 less                                                               | Power         |
| Oracle   | -5  | Asides you create tick one extra round                                                           | Aside         |
| Duelist  | 0   | Hand tops up to 7 instead of 6                                                                    | Instant       |

Numbers are starting values and get tuned by the simulation.

## Proc system

Two layers, both deterministic under the match seed:

- **Tag reactions.** Cards and marks carry tags (Fire, Poison, Bleed, Frost, Arcane, Physical) as labels
  only, never hidden multipliers. A data-driven table defines named reactions such as Poison Cloud + Fire
  -> Explosion, Bleed + Fire -> Cauterize, Arcane + Ward -> Overcharge. Ingredients are consumed where it
  makes sense. One chain has at most 2 proc events, each card emits at most 2 procs per turn, chains can
  restart from other cards, and there is no global event cap. Reaction damage is small. Single target only.
- **Listeners.** Cards that watch events ("on damage dealt, heal 10%", "on HP healed, 10% to create a
  1 Block ward"). They live on Powers (permanent) and Asides (temporary or permanent), no new card type.
  Each listener triggers at most twice per turn with 4 listener triggers per turn total, tuned later.

Every match shows an always-visible active-effects panel (class passive, powers, asides, listeners,
remaining budgets). Selecting a card previews its 2-card combos, and the queue preview shows the full
chain forecast.

## Card set

Keep roughly 40 of the current 63, cut the numeric re-skins (`juggernaut`, the `frenzy`/`glasscannon`
duplication, the ward ladder, poison-rider clones), and design ~110 new cards: attacks, skills, powers,
asides, instants, reaction enablers, listeners and status payoffs. Inspiration from Slay the Spire 1/2,
Night of the Full Moon and similar games, filtered through the arena theme. After the list exists it is
reviewed for clarity, fun and theme, including an impartial agent pass.

## Stats and analytics

- Keep `user_mode_stats` and the per-mode wins leaderboards untouched.
- Add a `user_class_stats` table keyed by user + class, updated at match end for authenticated seats.
- Record class on anonymous analytics rows.
- New profile widget: per-class wins, losses, win ratio. No class leaderboards.

## Engineering phases

1. Vacuum the repo (findings documented before deletion).
2. Foundations: types (`ClassId`, card tags, listener/reaction definitions, energy -1), deterministic proc
   accounting, class state in match setup, seeded RNG for proc chances.
3. Engine: reaction resolution with chain and per-card caps, listener event dispatch with fixed ordering,
   class passives, new marks/statuses (Bleed etc.), previews.
4. Card data: prune, design and implement 150 global cards + 48 class cards, each covered in
   `tests/engine.test.ts`.
5. Modes and decks: quick-play quota build with fixed class cards, Duels full-pool deck, draft 10+1 rounds.
6. Server and persistence: class selection storage (account, guest via localStorage), match setup,
   `user_class_stats` migration, analytics columns.
7. Client: class picker on Home above the mode cards, red energy pip + HP preview, active-effects panel,
   proc previews and log, draft class round, class filter in the card library, profile widget.
8. Balance: extend `scripts/simulate-matches.ts`; class pairings within 45-55%, no opening hand above ~60%
   across seeds, median match length inside the +/-15% band, every card played.
9. Docs: `AGENTS.md` locked decisions, README, changelog, version bump to 0.9.0.
10. Thermo-nuclear code-quality review of the branch, fix findings.
11. Verification skill written and run against the real app.

Out of scope: rarity, deckbuilding, new game modes, class leaderboards, merging.

## Balance targets (directive after the baseline run)

After the experimental pool is wired into the simulator, re-run the full matrix and tune the
experimental ruleset (classic stays frozen):

- Seat 0 edge close to none (levers: seeded first-seat assignment, second-player compensation,
  first-round resolution order).
- Fewer stalemates (levers: arena-collapse pressure after N rounds, lower healing/ward density,
  anti-stall rules).
- Median match length near the middle of each target band at the simulator's 40s-per-turn
  assumption: Quick play ~5 min, Duels ~10 min, Drafts ~8 min. If 40s was meant per full round,
  halve these.
- HP is a coarse knob only. Prefer card-level levers (damage/healing density, ward density, deck
  repeats, energy) and the arena collapse; do not keep shaving mode HP to hit the band.

### Results

Final simulator medians at 40s/turn: Quick play 5.3 min (+6%), Duels 9.3 min (-7%),
Drafts 8.0 min (0%). Seat 0 wins 51.3% / 49.7% / 55.1%, and class win rates sit in 44-54%.
Full pass history, class table and caveats: [balance-report.md](balance-report.md).

## Ruleset switch (added after approval)

The new rules must ship behind a live admin toggle, with classic and experimental co-existing.

- **Rulesets**: `classic` (exactly v0.8.2 rules, cards and decks) and `experimental` (everything in
  this plan). The active ruleset is stored in `app_meta` and defaults to `classic`.
- **Live toggle**: Admin panel control flips it with no restart. Each Room pins the ruleset when its
  game starts (queue match, bot match, draft, private room); games already in progress keep the
  ruleset they started with forever. A draft pins it at draft start and keeps it into the match.
- **Engine**: `GameState.ruleset` is pinned at creation. All new mechanics are gated on it:
  reactions and listeners only dispatch in experimental, classes are only assigned in experimental.
  New state fields exist in both but stay inert in classic.
- **Card data**: classic card definitions are never deleted or retuned. `CARDS` holds every card;
  `CLASSIC_POOL` (the original 63) and the original 83-card starter deck are frozen, while the
  experimental 150-card pool and 48 class cards are separate lists. Rewritten cards get new ids.
- **Stats**: `user_mode_stats` gains a `ruleset` column (key user + mode + ruleset); existing rows
  backfill as classic. Leaderboards are kept separate per ruleset and both are always visible, with
  the experimental one marked "Experimental". Profile shows classic and experimental stats
  side by side, experimental badged.
- **Analytics**: analytics match rows record the ruleset so the admin analytics can filter it.
- **Verification**: a classic match played after the toggle must produce the same rules as today,
  and an in-progress classic match must survive flipping the toggle.

