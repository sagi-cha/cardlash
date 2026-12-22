# Balance report: experimental ruleset

Branch `experiment/future`. Measured with the seeded bot simulator
(`scripts/simulate-matches.ts`), 40s per player turn, hard bot on both seats.

Two run shapes were used:

- **Class-paired runs** (`SIM_CLASS_PAIRS=1`, 6 matches per class pair): 36 matches per mode.
  These give per-class win rates, but each mode's median and seat split is a small sample.
- **Large runs** (no pairing): 150-300 matches, used to re-measure a mode after a tuning change.

Win-rate samples of 36 matches carry roughly ±8% (95% interval); treat one-off class swings
inside that band as noise.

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

The final Duels figure was re-measured on 300 matches: **median 9.3 min, seat 0 49.7%,
rounds median 8, max 22.7 min**.

exp7 re-ran all three modes after the code-review fixes (per-card proc budget, class data).
The numbers did not move: Quick play 5.3 / 51%, Duels 8.7 / 50%, Drafts 8.0 / 55%.

## Final numbers vs targets

| Mode       | Median | vs target | Seat 0 | In target band |
| ---------- | ------ | --------- | ------ | -------------- |
| Quick play | 5.3    | +6%       | 51.3%  | 48%            |
| Duels      | 9.3    | -7%       | 49.7%  | 50%            |
| Drafts     | 8.0    | 0%        | 55.1%  | 51%            |

Class win rates across the exp5 paired runs (108 matches): Warden 53.8%, Assassin 44.4%,
Berserker 50.2%, Arcanist 49.3%, Oracle 48.9%, Duelist 53.3%. The 300-match Duels rerun put
Duelist at 59.2% on its own 36-match sample, which is inside the noise band but worth watching
on real players.

## What moved the numbers

- **Seeded first seat and Arena Collapse** took seat-0 from the classic seat advantage to a coin
  flip and bounded long games (Duels max fell from 88.7 classic to 22.7 min).
- **Class HP modifiers and bleed chance** narrowed class spread from 38.6-59.2% to 44.4-53.8%.
- **Attack-only repeats in Duels** raised damage density without touching HP: Duels median went
  from 11.3 to 9.3 min. The alternative (repeating cheap skills too) sat at 11.3.

## Limits

- Bots, not humans. Human play has different pacing and does not optimize the same way.
- Paired samples are 36 matches per mode; the medians and win rates above are directional.
- In-band share is about half in every mode because the distribution is wide (Duels p5 5.3,
  p95 16.0). The median matches the target; individual games still vary a lot.
- A "god opening hand" cannot be measured directly in these aggregates. The cost curve of the
  pool, the 6-card opening hand and Arena Collapse capping outliers are the available proxies.
