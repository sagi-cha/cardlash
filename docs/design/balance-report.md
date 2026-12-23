# Balance report: experimental ruleset

Branch `experiment/future`. Measured with the seeded bot simulator
(`scripts/simulate-matches.ts`), 40s per player turn, hard bot on both seats.

Two run shapes were used:

- **Class-paired runs** (`SIM_CLASS_PAIRS=1`): one 150-match block per class pair, 36 blocks
  (5,400 matches) per mode. These give the per-class win rates; each class appears in 12 blocks
  (~1,800 matches). The table below shows the median of the 36 block medians.
- **Large runs** (no pairing): 150-300 matches, used to re-measure a mode after a tuning change.

Seat and class win rates pool thousands of matches and are reliable to a few points. Individual
block medians are not; the median of medians is directional.

## Targets

| Mode       | Target at 40s/turn | Accepted band (±20%) |
| ---------- | ------------------ | -------------------- |
| Quick play | 5 min              | 4-6 min              |
| Duels      | 10 min             | 8-12 min             |
| Drafts     | 8 min              | 6.4-9.6 min          |

Also required: seat-0 win rate near 50%, no dominant class, stalemates bounded.

## Classic baseline (150 matches per policy pair, hard vs hard)

| Mode       | Median | Max     | Seat 0 wins |
| ---------- | ------ | ------- | ----------- |
| Quick play | 8.0    | 316 min | 78.7%       |
| Duels      | 38.3   | 88.7    | 71.3%       |
| Drafts     | 15.7   | 102     | 62.0%       |

Classic has no arena collapse and always gives seat 0 the first turn, so bot mirrors run long
and seat-biased. This is the "current" the experimental targets were set against.

## Experimental passes

Class-paired runs, median / seat-0 win rate:

| Pass                     | Quick play | Duels      | Drafts      |
| ------------------------ | ---------- | ---------- | ----------- |
| exp (first full pool)     | 6.7 / 67%  | 13.0 / 54% | 8.7 / 64%   |
| exp2                     | 5.3 / 65%  | 11.3 / 54% | 7.3 / 62%   |
| exp3                     | 6.0 / 40%  | 11.3 / 40% | 7.3 / 47%   |
| exp4                     | 5.3 / 52%  | 11.3 / 45% | 8.0 / 55%   |
| exp5 (class HP/bleed tune) | 5.3 / 51% | 11.3 / 44% | 8.0 / 55%   |
| exp6 (attack-only repeats) | -         | 8.7 / 50%  | -           |
| exp7 (review fixes)      | 5.3 / 51%  | 8.7 / 50%  | 8.0 / 55%   |
| exp8 (card tuning)       | 5.7 / 52%  | 8.7 / 50%  | 8.0 / 55%   |
| exp9 (pair reworks)      | 5.3 / 51%  | 9.3 / 51%  | 8.0 / 55%   |

The final Duels figure was re-measured on 300 matches: **median 9.3 min, seat 0 49.7%,
rounds median 8, max 22.7 min**.

exp7 re-ran all three modes after the code-review fixes (per-card proc budget, class data).
The numbers did not move: Quick play 5.3 / 51%, Duels 8.7 / 50%, Drafts 8.0 / 55%.

exp9 followed the redundancy reworks and renames: medians back to 5.3 / 9.3 / 8.0 min with seat 0
at 51 / 51 / 55% and class win rates at 47-53% (Quick play), 46-59% (Duels) and 46-54% (Drafts).

exp8 followed the card-design pass (outlier and weak-card tuning: Onslaught capped, Momentum
+1/card, Feint 1 damage, Soul Harvest and Duelist's Poise to 3 energy, Regeneration 3, Living Wall
1 energy, Unyielding 3/ward, Lethal Tempo 3/5, Ward Song 50%). Quick play moved to 5.7 min
(+14%); Duels and Drafts were unchanged. Duelist stays high in Duels (58.4%, it was 59.2%).

## Final numbers vs targets

| Mode       | Median | vs target | Seat 0 | In target band |
| ---------- | ------ | --------- | ------ | -------------- |
| Quick play | 5.3    | +6%       | 50.6%  | 47%            |
| Duels      | 9.3    | -7%       | 51.3%  | 48%            |
| Drafts     | 8.0    | 0%        | 55.3%  | 44%            |

Class win rates pooled across the exp5 paired runs (~1,800 matches per class): Warden 53.8%,
Assassin 44.4%, Berserker 50.2%, Arcanist 49.3%, Oracle 48.9%, Duelist 53.3%. In the Duels runs
after the repeats change, Duelist rose to 59.2% (exp6 and exp7 agree), above the 45-55 band; it is
the one class worth watching, or retuning, on real players.

## Opening hand

The plan's gate was "no opening hand above ~60%". The simulator now records the HP lead after
round 1 and reports how often the seat that came out ahead went on to win: across 5,203 Duels
matches it is **56.5%**. Opening hands inform the match but stay below the ceiling.

## What moved the numbers

- **Seeded first seat and Arena Collapse** took seat-0 from the classic seat advantage to a coin
  flip and bounded long games (Duels max fell from 88.7 classic to 22.7 min).
- **Class HP modifiers and bleed chance** narrowed class spread from 38.6-59.2% to 44.4-53.8%.
- **Attack-only repeats in Duels** raised damage density without touching HP: Duels median went
  from 11.3 to 9.3 min. The alternative (repeating cheap skills too) sat at 11.3.

## Limits

- Bots, not humans. Human play has different pacing and does not optimize the same way.
- Median-of-medians figures are directional; seat and class win rates pool thousands of matches.
- In-band share is about half in every mode because the distribution is wide (Duels p5 5.3,
  p95 16.0). The median matches the target; individual games still vary a lot.
- The opening-hand figure measures the round-1 HP lead, a proxy for hand strength, not a direct
  classification of "god hands".

## Custom-deck modes (Timed / Ranked) at the power ceiling

The simulator's `customDeck` builder constructs a legal 40-card deck at the 52 power ceiling
(36 pool cards + 4 class cards, max 2 copies), so these class-paired blocks exercise the exact
deck-building constraint players queue with. Same setup: 150 matches per block, 36 blocks,
40s per player turn, hard bot on both seats.

| Mode   | Median | Seat 0 | Class range (min-max) |
| ------ | ------ | ------ | --------------------- |
| Timed  | 11.3   | 50.7%  | 46.9% - 51.8%         |
| Ranked | 11.3   | 50.7%  | 46.9% - 51.8%         |

Timed and Ranked share the same match rules (100 HP, no clock in the simulation), so the
identical numbers are expected. The median sits inside the 8-12 minute target band; 35% of
matches land inside it and 36% run long, since power-capped decks include the expensive cards.
Seat edge (50.7%) and class spread are healthy, so the 52 ceiling does not distort balance.
