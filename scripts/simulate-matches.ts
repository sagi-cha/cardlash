/**
 * Bot-vs-bot match simulator for pacing analysis.
 *
 * Usage: npx tsx scripts/simulate-matches.ts [matchesPerMode] [avgTurnSeconds] [policy] [mode] [shardIndex] [shardCount]
 *
 * By default each policy plays itself. Set SIM_PAIRS=1 to run every ordered
 * pairing (seat 0 policy vs seat 1 policy), or SIM_CLASS_PAIRS=1 to run every
 * ordered class pairing. SIM_RULESET=experimental switches the ruleset.
 *
 * Runs these policies in every mode:
 * - aggro: plays for face damage and Strength first, like an aggressive human
 * - hard: the server's greedy scoring bot
 * - easy: the server's random-order bot
 *
 * All use the real pure rules engine. Turns are player turns: the simultaneous
 * first round counts as one turn of wall-clock time. Target durations are the
 * product goals (Quicks 4-6 min, Drafts 6-10 min, Duels 8-12 min).
 */
import { CARDS } from '../shared/cards';
import { CLASSES, CLASS_IDS } from '../shared/classes';
import { applyAction, createDraftMatch, createMatch, previewQueueResolution } from '../shared/engine';
import { DRAFT_ROUNDS, dealDraftOffer } from '../shared/modes';
import { EXPERIMENTAL_POOL, classCardsFor } from '../shared/pools';
import { botPlan } from '../server/bot';
import { shuffleWithRng } from '../shared/rng';
import type { BotDifficulty } from '../shared/protocol';
import type { CardId, ClassId, GameEvent, GameMode, GameState, PlayerIndex, RulesetId } from '../shared/types';

const N = Number(process.argv[2] ?? 300);
const AVG_TURN_SECONDS = Number(process.argv[3] ?? 35);
const FIRST_ROUND = true;
const POLICIES = (['aggro', 'hard', 'easy', 'random'] as const).filter(p => !process.argv[4] || p === process.argv[4]);
const MODES = (['quicks', 'duels', 'drafts'] as const).filter(m => !process.argv[5] || m === process.argv[5]);
const SHARD_INDEX = Number(process.argv[6] ?? 0);
const SHARD_COUNT = Math.max(1, Number(process.argv[7] ?? 1));
const JSON_OUTPUT = process.env.SIM_JSON === '1';
const ALL_PAIRS = process.env.SIM_PAIRS === '1';
const CLASS_PAIRS = process.env.SIM_CLASS_PAIRS === '1';
const RULESET: RulesetId = process.env.SIM_RULESET === 'experimental' ? 'experimental' : 'classic';
type Policy = 'aggro' | 'hard' | 'easy' | 'random';

function roundSeed(baseSeed: number, round: number): number {
  return round === 1 ? baseSeed >>> 0 : ((baseSeed >>> 0) ^ Math.imul(round, 0x9e3779b1)) >>> 0;
}

/**
 * Mirror the server's draft. Classic: picks the first 4 of 9 for 8 rounds.
 * Experimental: 10 rounds of 3 picks from the 150-card pool plus 4 class cards,
 * approximated here from the same seed (the live draft is authoritative).
 */
function draftDeck(baseSeed: number, classId: ClassId | null): CardId[] {
  if (RULESET === 'experimental') {
    const picks = shuffleWithRng(EXPERIMENTAL_POOL, baseSeed >>> 0).items.slice(0, 30);
    return [...picks, ...(classId ? classCardsFor(classId, baseSeed) : [])];
  }
  const seeds = Array.from({ length: DRAFT_ROUNDS }, (_, i) => roundSeed(baseSeed, i + 1));
  const deck: CardId[] = [];
  for (let round = 1; round <= DRAFT_ROUNDS; round++) {
    const offer = dealDraftOffer(seeds.slice(0, round - 1), seeds[round - 1]!);
    deck.push(...offer.slice(0, 4));
  }
  return deck;
}

/** Aggressive human-like score: face damage and Strength matter, wards barely do. */
function aggroScore(state: GameState, side: PlayerIndex): number {
  const me = state.players[side];
  const foe = state.players[side === 0 ? 1 : 0];
  const foeWards = foe.wards.reduce((sum, ward) => sum + ward.hp, 0);
  const myWards = me.wards.reduce((sum, ward) => sum + ward.hp, 0);
  return (
    (foe.maxHp - foe.hp) * 1.0 -
    foeWards * 0.15 +
    me.strength * 1.2 +
    foe.vuln * 0.6 +
    foe.weak * 0.3 +
    me.hp * 0.05 +
    myWards * 0.05
  );
}

/** Greedy aggressive policy: pick the card with the best damage-first preview. */
function aggroPlan(state: GameState, side: PlayerIndex): { state: GameState; events: GameEvent[] } {
  let current = state;
  const events: GameEvent[] = [];
  for (let step = 0; step < 20; step++) {
    if (current.status !== 'playing') break;
    const p = current.players[side];
    const affordable = p.hand.filter(card => CARDS[card.cardId].cost <= p.energy);
    if (affordable.length === 0) break;
    const baseline = aggroScore(previewQueueResolution(current, side).state, side);
    let bestUid: string | null = null;
    let bestScore = baseline;
    for (const card of affordable) {
      const res = applyAction(current, { type: 'placeCard', side, cardUid: card.uid });
      if (!res.ok) continue;
      const preview = previewQueueResolution(res.state, side);
      const score = aggroScore(preview.state, side);
      if (score > bestScore + 0.001) {
        bestScore = score;
        bestUid = card.uid;
      }
    }
    if (!bestUid) break;
    const res = applyAction(current, { type: 'placeCard', side, cardUid: bestUid });
    if (!res.ok) break;
    current = res.state;
    events.push(...res.events);
    if (previewQueueResolution(current, side).state.status === 'over') break;
  }
  return { state: current, events };
}

interface Result {
  rounds: number;
  turns: number;
  plays: number;
  damage: number;
  winner: PlayerIndex | null;
  /** Seat 0's HP lead over seat 1 right after round 1 (null without a first round). */
  openingLead: number | null;
}

/** Random policy: each step plays a uniformly random card from hand; if it is
 * unaffordable, the turn ends. This is weaker and noisier than easy's
 * random-order play-all-affordable bot. */
function randomPlan(state: GameState, side: PlayerIndex): { state: GameState; events: GameEvent[] } {
  let current = state;
  const events: GameEvent[] = [];
  const baseSeed =
    (state.rngState ^ Math.imul(state.turn, 0x9e3779b1) ^ Math.imul(side + 1, 0x85ebca6b)) >>> 0;
  for (let step = 0; step < 20; step++) {
    if (current.status !== 'playing') break;
    const p = current.players[side];
    if (p.hand.length === 0) break;
    const order = shuffleWithRng(p.hand, (baseSeed + Math.imul(step + 1, 0x9e3779b1)) >>> 0).items;
    const card = order[0];
    if (!card || CARDS[card.cardId].cost > p.energy) break;
    const res = applyAction(current, { type: 'placeCard', side, cardUid: card.uid });
    if (!res.ok) break;
    current = res.state;
    events.push(...res.events);
    if (previewQueueResolution(current, side).state.status === 'over') break;
  }
  return { state: current, events };
}

function planFor(policy: Policy, state: GameState, side: PlayerIndex) {
  if (policy === 'aggro') return aggroPlan(state, side);
  if (policy === 'random') return randomPlan(state, side);
  return botPlan(state, side, policy satisfies BotDifficulty);
}

function runMatch(
  mode: GameMode,
  seed: number,
  policies: readonly [Policy, Policy],
  classes: readonly [ClassId | null, ClassId | null] = [null, null],
): Result {
  let state: GameState;
  if (mode === 'drafts') {
    state = createDraftMatch({
      seed,
      names: ['A', 'B'],
      decks: [draftDeck(seed ^ 0x1111, classes[0]), draftDeck(seed ^ 0x2222, classes[1])],
      firstRound: FIRST_ROUND,
      classes,
      ruleset: RULESET,
    });
  } else {
    state = createMatch({ seed, names: ['A', 'B'], mode, firstRound: FIRST_ROUND, classes, ruleset: RULESET });
  }

  let turns = 0;
  let plays = 0;
  let damage = 0;
  let openingLead: number | null = null;
  let guard = 0;
  while (state.status === 'playing' && guard++ < 5000) {
    const firstRound = state.planning;
    const sides: PlayerIndex[] = state.planning
      ? ([0, 1] as const).filter(side => !state.ready[side])
      : [state.active];
    let progressed = false;
    for (const side of sides) {
      if (state.status !== 'playing') break;
      const planned = planFor(policies[side] ?? policies[0], state, side);
      state = planned.state;
      plays += planned.events.filter(e => e.type === 'cardPlayed').length;
      progressed = true;
      if (state.status !== 'playing') break;
      const res = applyAction(state, { type: 'endTurn', side });
      if (!res.ok) throw new Error(`endTurn failed: ${res.code}`);
      state = res.state;
      for (const ev of res.events) {
        if (ev.type === 'turnStart') turns += 1;
        if (ev.type === 'hpLost' && ev.source !== ev.target) damage += ev.amount + ev.absorbed;
      }
    }
    if (!progressed) throw new Error('no progress');
    if (firstRound && openingLead === null) openingLead = state.players[0].hp - state.players[1].hp;
  }
  // Round 1 is simultaneous: it takes one turn of wall-clock time but has no turnStart event.
  const totalTurns = turns + (FIRST_ROUND ? 1 : 0);
  return { rounds: state.turn, turns: totalTurns, plays, damage, winner: state.winner, openingLead };
}

function quantile(sorted: number[], q: number): number {
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo]!;
  return sorted[lo]! + (sorted[hi]! - sorted[lo]!) * (pos - lo);
}

function summarize(values: number[]): string {
  const s = [...values].sort((a, b) => a - b);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  return `avg ${avg.toFixed(2)} | min ${s[0]!.toFixed(1)} | p5 ${quantile(s, 0.05).toFixed(1)} | median ${quantile(s, 0.5).toFixed(1)} | p95 ${quantile(s, 0.95).toFixed(1)} | max ${s.at(-1)!.toFixed(1)}`;
}

const TARGET_MINUTES: Record<GameMode, [number, number]> = {
  quicks: [4, 6],
  duels: [8, 12],
  drafts: [6, 10],
};

interface RawReport {
  mode: GameMode;
  policy: Policy;
  policyB: Policy;
  classA: ClassId | null;
  classB: ClassId | null;
  rounds: number[];
  turns: number[];
  plays: number[];
  damage: number[];
  seat0Wins: number;
  seat0Games: number;
}
const JSON_REPORTS: RawReport[] = [];

function report(
  mode: GameMode,
  policy: Policy,
  policyB: Policy,
  classes: readonly [ClassId | null, ClassId | null] = [null, null],
): void {
  const rounds: number[] = [];
  const turnsList: number[] = [];
  const plays: number[] = [];
  const damages: number[] = [];
  let seat0Wins = 0;
  let seat0Games = 0;
  let aheadWins = 0;
  let aheadGames = 0;
  for (let i = SHARD_INDEX; i < N; i += SHARD_COUNT) {
    const seed = (Math.imul(i + 1, 2654435761) + 12345) >>> 0;
    const r = runMatch(mode, seed, [policy, policyB], classes);
    rounds.push(r.rounds);
    turnsList.push(r.turns);
    plays.push(r.plays);
    damages.push(r.damage);
    if (r.winner !== null) {
      seat0Games += 1;
      if (r.winner === 0) seat0Wins += 1;
    }
    if (r.winner !== null && r.openingLead !== null && r.openingLead !== 0) {
      aheadGames += 1;
      if (r.winner === (r.openingLead > 0 ? 0 : 1)) aheadWins += 1;
    }
  }
  JSON_REPORTS.push({ mode, policy, policyB, classA: classes[0], classB: classes[1], rounds, turns: turnsList, plays, damage: damages, seat0Wins, seat0Games });
  if (JSON_OUTPUT) return;
  const n = turnsList.length;
  const [minMin, maxMin] = TARGET_MINUTES[mode];
  const loT = Math.ceil((minMin * 60) / AVG_TURN_SECONDS);
  const hiT = Math.floor((maxMin * 60) / AVG_TURN_SECONDS);
  const durationsMin = turnsList.map(t => (t * AVG_TURN_SECONDS) / 60);
  const inRange = turnsList.filter(t => t >= loT && t <= hiT).length;
  const short = turnsList.filter(t => t < loT).length;
  const long = turnsList.filter(t => t > hiT).length;
  const classLabel = classes[0] || classes[1]
    ? ` / ${classes[0] ? CLASSES[classes[0]].name : 'none'} vs ${classes[1] ? CLASSES[classes[1]].name : 'none'}`
    : '';
  console.log(`\n=== ${mode} / ${policy} vs ${policyB}${classLabel} (n=${n}, ${AVG_TURN_SECONDS}s per turn, ${RULESET}) ===`);
  console.log(`Target ${minMin}-${maxMin} min = ${loT}-${hiT} turns: in range ${((inRange / n) * 100).toFixed(1)}% | too short ${((short / n) * 100).toFixed(1)}% | too long ${((long / n) * 100).toFixed(1)}%`);
  console.log(`Damage dealt per match: ${summarize(damages)} | per turn: ${(damages.reduce((a, b) => a + b, 0) / turnsList.reduce((a, b) => a + b, 0)).toFixed(1)}`);
  console.log(`Rounds:   ${summarize(rounds)}`);
  console.log(`Turns:    ${summarize(turnsList)}`);
  console.log(`Duration: ${summarize(durationsMin)} min (turns x ${AVG_TURN_SECONDS}s, round 1 counted once)`);
  console.log(`Card plays per match: ${summarize(plays)} | seat0 win rate ${seat0Games > 0 ? ((seat0Wins / seat0Games) * 100).toFixed(1) : 'n/a'}%`);
  console.log(`Opening lead: the seat ahead after round 1 wins ${aheadGames > 0 ? ((aheadWins / aheadGames) * 100).toFixed(1) : 'n/a'}% (n=${aheadGames})`);
}

for (const mode of MODES) {
  for (const policy of POLICIES) {
    if (CLASS_PAIRS) {
      for (const classA of CLASS_IDS) {
        for (const classB of CLASS_IDS) report(mode, policy, policy, [classA, classB]);
      }
      continue;
    }
    for (const policyB of ALL_PAIRS ? POLICIES : [policy]) {
      report(mode, policy, policyB);
    }
  }
}
if (JSON_OUTPUT) console.log(JSON.stringify(JSON_REPORTS));
