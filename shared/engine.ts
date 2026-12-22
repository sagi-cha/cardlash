import { CARDS, HAND_SIZE, MAX_ENERGY, MAX_HP, MAX_MULLIGANS_PER_MATCH, CLASSIC_STARTER_DECK, asideCardIdForKind, type CardContext, type DamageResult } from './cards';
import { CLASSES, type ClassDef } from './classes';
import { ARENA_COLLAPSE_ROUND, buildQuickDeck, EXPERIMENTAL_HP_OFFSET, MODE_INFO } from './modes';
import { buildExperimentalDuelDeck, buildExperimentalQuickDeck } from './pools';
import {
  MAX_CHAIN_DEPTH,
  MAX_LISTENER_TRIGGERS_PER_TURN,
  MAX_PROCS_PER_CARD,
  MAX_TRIGGERS_PER_LISTENER,
  REACTIONS,
  type CardTag,
  type ProcContext,
  type ProcEventKind,
  type ReactionDef,
  type ReactionMark,
} from './procs';
import { nextRandom, shuffleWithRng } from './rng';
import type {
  ActionResult,
  Aside,
  AsideKind,
  CardId,
  CardInstance,
  CardType,
  ClassId,
  GameAction,
  GameEvent,
  GameMode,
  GameState,
  LogEntry,
  MatchEndReason,
  PlayerIndex,
  PlayerState,
  RuleErrorCode,
  RulesetId,
  Ward,
} from './types';

const MAX_LOG_ENTRIES = 30;
const MAX_SPIKE_DEPTH = 32;

export const otherPlayer = (side: PlayerIndex): PlayerIndex => (side === 0 ? 1 : 0);

/** Class data for a seat, or null for a classless match. */
function classDef(classId: ClassId | null): ClassDef | null {
  return classId ? CLASSES[classId] : null;
}

function newPlayer(name: string, classId: ClassId | null, maxHp: number = MAX_HP): PlayerState {
  return {
    name,
    classId,
    handSize: HAND_SIZE + (classDef(classId)?.handBonus ?? 0),
    overspendCardUid: null,
    discountCardUid: null,
    bleed: 0,
    hp: maxHp,
    maxHp,
    energy: MAX_ENERGY,
    maxEnergy: MAX_ENERGY,
    bonusEnergy: 0,
    strength: 0,
    vuln: 0,
    weak: 0,
    strengthRound: 0,
    vulnRound: 0,
    weakRound: 0,
    lastAside: null,
    nextAttackBonus: 0,
    nextAttackVuln: 0,
    bloodPact: 0,
    bulwark: 0,
    ironSkin: 0,
    dealtDamageThisTurn: false,
    dealtDamageLastTurn: false,
    hand: [],
    queued: [],
    asides: [],
    draw: [],
    discard: [],
    wards: [],
    turnPlays: [],
    mulligansLeft: MAX_MULLIGANS_PER_MATCH,
    listeners: [],
    powerCards: [],
  };
}

function clonePlayer(p: PlayerState): PlayerState {
  return {
    ...p,
    bonusEnergy: p.bonusEnergy,
    nextAttackBonus: p.nextAttackBonus,
    bloodPact: p.bloodPact,
    bulwark: p.bulwark,
    ironSkin: p.ironSkin,
    dealtDamageThisTurn: p.dealtDamageThisTurn,
    dealtDamageLastTurn: p.dealtDamageLastTurn,
    hand: p.hand.map(c => ({ ...c })),
    queued: p.queued.map(c => ({ ...c })),
    asides: p.asides.map(a => ({ ...a })),
    draw: p.draw.map(c => ({ ...c })),
    discard: p.discard.map(c => ({ ...c })),
    wards: p.wards.map(w => ({ ...w })),
    turnPlays: p.turnPlays.slice(),
    lastAside: p.lastAside ? { ...p.lastAside } : null,
    listeners: p.listeners.map(l => ({ ...l })),
    powerCards: p.powerCards.slice(),
  };
}

function cloneState(s: GameState): GameState {
  return {
    ...s,
    ready: [s.ready[0], s.ready[1]],
    players: [clonePlayer(s.players[0]), clonePlayer(s.players[1])],
    log: s.log.map(entry => ({ ...entry })),
    procCounts: { ...s.procCounts },
  };
}

function pushLog(state: GameState, entry: LogEntry): void {
  state.log.push(entry);
  if (state.log.length > MAX_LOG_ENTRIES) state.log.splice(0, state.log.length - MAX_LOG_ENTRIES);
}

/** Shuffle a pile on the draft state, advancing the deterministic RNG stream. */
function shufflePile(state: GameState, cards: readonly CardInstance[]): CardInstance[] {
  const shuffled = shuffleWithRng(cards, state.rngState);
  state.rngState = shuffled.rngState;
  return shuffled.items;
}

/**
 * Draw up to `count` cards. When the draw pile runs dry the discard pile is shuffled
 * into it (emitting a shuffle event first). Cards are popped from the end of `draw`.
 */
function drawCards(state: GameState, player: PlayerIndex, count: number, events: GameEvent[]): CardInstance[] {
  const p = state.players[player];
  const drawn: CardInstance[] = [];
  for (let i = 0; i < count; i++) {
    if (p.draw.length === 0) {
      if (p.discard.length === 0) break;
      const shuffled = shufflePile(state, p.discard);
      p.draw = shuffled;
      p.discard = [];
      events.push({ type: 'shuffle', player, count: shuffled.length });
    }
    const card = p.draw.pop();
    if (!card) break;
    p.hand.push(card);
    drawn.push({ ...card });
  }
  if (drawn.length > 0) {
    events.push({ type: 'draw', player, count: drawn.length, cards: drawn });
  }
  return drawn;
}

/** Draw back up to a full hand. At turn start the hand is normally empty, so this draws handSize. */
function drawToHandSize(state: GameState, player: PlayerIndex, events: GameEvent[]): void {
  const p = state.players[player];
  const missing = Math.max(0, p.handSize - p.hand.length);
  if (missing > 0) drawCards(state, player, missing, events);
}

/** Build a fresh deck for one seat (consumes uids, then shuffles). */
function makeDeck(state: GameState, deck: readonly CardId[]): CardInstance[] {
  const cards: CardInstance[] = deck.map(cardId => ({ uid: `c${state.nextUid++}`, cardId }));
  return shufflePile(state, cards);
}

export interface CreateMatchConfig {
  seed: number;
  names: readonly [string, string];
  firstRound?: boolean;
  /** Defaults to 'duels' (the full 83-card CLASSIC_STARTER_DECK). */
  mode?: GameMode;
  /** Shared deck used by both seats (Quick play passes the balanced 32-card deck here). */
  deck?: readonly CardId[];
  /** Per-seat classes; omit for a classless baseline match. */
  classes?: readonly [ClassId | null, ClassId | null];
  /** Rules version to pin. Defaults to classic. */
  ruleset?: RulesetId;
}

/** Mode HP (with the experimental offset) plus the seat's class modifier, never below 1. */
function maxHpFor(mode: GameMode, classId: ClassId | null, ruleset: RulesetId): number {
  const base = MODE_INFO[mode].maxHp + (ruleset === 'experimental' ? EXPERIMENTAL_HP_OFFSET : 0);
  return Math.max(1, base + (classId ? CLASSES[classId].hpMod : 0));
}

function seatClasses(classes?: readonly [ClassId | null, ClassId | null]): [ClassId | null, ClassId | null] {
  return [classes?.[0] ?? null, classes?.[1] ?? null];
}

/**
 * Who moves first. Classic always gives it to seat 0 (frozen rules). The
 * experimental ruleset rolls it from the seed, so neither player is favoured
 * by seat and the long-run first-seat advantage is split 50/50.
 */
function firstSeatFor(seed: number, ruleset: RulesetId): PlayerIndex {
  if (ruleset === 'classic') return 0;
  return nextRandom((seed ^ 0x9e3779b9) >>> 0).value < 0.5 ? 0 : 1;
}

/** Table state granted by a class at match start (currently the Warden's opening ward). */
function applyClassSetup(state: GameState, events: GameEvent[]): void {
  for (const seat of [0, 1] as const) {
    const opening = classDef(state.players[seat].classId)?.openingWard ?? 0;
    if (opening > 0) addWard(state, seat, 'defend', opening, `c${state.nextUid++}`, events, undefined, true);
  }
}

/**
 * Create a fresh match. Both players draw their opening hand (6 cards, 7 for the Duelist);
 * seat 0 takes the first turn. Pure: the same config always produces the same state.
 * In `quicks`, a balanced random 32-card deck is generated from the seed unless one is passed.
 * In `drafts`, pass the deck each player drafted via `createDraftMatch`.
 */
export function createMatch(config: CreateMatchConfig): GameState {
  const seed = config.seed >>> 0;
  const mode: GameMode = config.mode ?? 'duels';
  const classes = seatClasses(config.classes);
  const ruleset: RulesetId = config.ruleset ?? 'classic';
  const classicQuick = mode === 'quicks' && ruleset === 'classic' ? (config.deck ?? buildQuickDeck(seed)) : undefined;
  const seatDeck = (seat: PlayerIndex): readonly CardId[] => {
    if (config.deck) return config.deck;
    if (mode === 'quicks') {
      return ruleset === 'experimental' ? buildExperimentalQuickDeck(seed, classes[seat]) : classicQuick!;
    }
    return ruleset === 'experimental' ? buildExperimentalDuelDeck(seed, classes[seat]) : CLASSIC_STARTER_DECK;
  };
  const state: GameState = {
    seed,
    rngState: seed,
    mode,
    ruleset,
    firstSeat: firstSeatFor(seed, ruleset),
    nextUid: 1,
    turn: 1,
    active: 0,
    planning: config.firstRound ?? false,
    ready: [false, false],
    status: 'playing',
    winner: null,
    reason: null,
    players: [
      newPlayer(config.names[0], classes[0], maxHpFor(mode, classes[0], ruleset)),
      newPlayer(config.names[1], classes[1], maxHpFor(mode, classes[1], ruleset)),
    ],
    log: [{ kind: 'system', code: 'start' }],
    procCounts: {},
    listenerTriggers: 0,
  };
  state.active = state.firstSeat;

  const ignore: GameEvent[] = [];
  applyClassSetup(state, ignore);
  for (const seat of [0, 1] as const) {
    state.players[seat].draw = makeDeck(state, seatDeck(seat));
    drawCards(state, seat, state.players[seat].handSize, ignore);
  }
  return state;
}

export interface DraftMatchConfig {
  seed: number;
  names: readonly [string, string];
  /** Each seat's drafted deck (the global picks plus the class round). */
  decks: readonly [readonly CardId[], readonly CardId[]];
  firstRound?: boolean;
  /** Per-seat classes; omit for a classless baseline match. */
  classes?: readonly [ClassId | null, ClassId | null];
  /** Rules version to pin. Defaults to classic. */
  ruleset?: RulesetId;
}

/** Create a Drafts match from each seat's drafted deck. */
export function createDraftMatch(config: DraftMatchConfig): GameState {
  const seed = config.seed >>> 0;
  const classes = seatClasses(config.classes);
  const ruleset: RulesetId = config.ruleset ?? 'classic';
  const state: GameState = {
    seed,
    rngState: seed,
    mode: 'drafts',
    ruleset,
    firstSeat: firstSeatFor(seed, ruleset),
    nextUid: 1,
    turn: 1,
    active: 0,
    planning: config.firstRound ?? false,
    ready: [false, false],
    status: 'playing',
    winner: null,
    reason: null,
    players: [
      newPlayer(config.names[0], classes[0], maxHpFor('drafts', classes[0], ruleset)),
      newPlayer(config.names[1], classes[1], maxHpFor('drafts', classes[1], ruleset)),
    ],
    log: [{ kind: 'system', code: 'start' }],
    procCounts: {},
    listenerTriggers: 0,
  };
  const ignore: GameEvent[] = [];
  state.active = state.firstSeat;
  applyClassSetup(state, ignore);
  for (const seat of [0, 1] as const) {
    state.players[seat].draw = makeDeck(state, config.decks[seat]);
    drawCards(state, seat, state.players[seat].handSize, ignore);
  }
  return state;
}

interface DealDamageOptions {
  /** Add the attacker's Strength (default true). */
  addStrength?: boolean;
  /** Halve for the attacker's Weak (default true). */
  applyWeak?: boolean;
  /** Wrecking Ball: every 1 damage strips 2 Block from wards. */
  doubleVsWards?: boolean;
  /** Internal recursion depth for Spiked Ward chains. */
  spikeDepth?: number;
  /** Internal: listeners already ran for this effect chain (prevents listener recursion). */
  listenerDepth?: number;
}

function dealDamage(
  state: GameState,
  source: PlayerIndex,
  target: PlayerIndex,
  base: number,
  events: GameEvent[],
  opts: DealDamageOptions = {},
): DamageResult {
  const spikeDepth = opts.spikeDepth ?? 0;
  if (state.status !== 'playing' || spikeDepth >= MAX_SPIKE_DEPTH) {
    return { amount: 0, absorbed: 0, hpLoss: 0, lethal: false };
  }
  const src = state.players[source];
  const t = state.players[target];
  let raw = base + (opts.addStrength === false ? 0 : src.strength);
  // Weak attackers deal half damage (floor), before Vulnerable multiplier.
  if (opts.applyWeak !== false && src.weak > 0 && raw > 0) raw = Math.floor(raw / 2);
  if (raw < 0) raw = 0;
  const amount = t.vuln > 0 ? Math.floor(raw * 1.5) : raw;

  const scale = opts.doubleVsWards ? 2 : 1;
  let remaining = amount;
  let absorbed = 0;
  let blockRemoved = 0;
  const shatteredSpikes: Array<{ owner: PlayerIndex; spike: number }> = [];
  // Wards soak damage first, oldest first. Wrecking Ball removes 2 Block per
  // point of damage; absorbed is always measured in damage points, rounding
  // up once per ward hit as Block is stripped.
  while (t.wards.length > 0 && remaining > 0) {
    const ward = t.wards[0]!;
    const blockBudget = remaining * scale;
    const take = Math.min(ward.hp, blockBudget);
    const hpBefore = ward.hp;
    const hpAfter = hpBefore - take;
    blockRemoved += take;
    const absorbedTotal = Math.ceil(blockRemoved / scale);
    const absorbedByWard = absorbedTotal - absorbed;
    absorbed = absorbedTotal;
    remaining = amount - absorbed;
    const destroyed = hpAfter <= 0;
    events.push({
      type: 'wardHit',
      target,
      wardUid: ward.uid,
      cardId: ward.cardId,
      hpBefore,
      hpAfter,
      absorbed: absorbedByWard,
      destroyed,
    });
    if (destroyed) {
      t.wards.shift();
      // A real ward card goes to its current holder's discard pile; generated
      // child wards vanish when destroyed.
      if (!ward.child) t.discard.push({ uid: ward.uid, cardId: ward.cardId });
      if (ward.spike && ward.spike > 0 && source !== target) {
        shatteredSpikes.push({ owner: target, spike: ward.spike });
      }
    } else {
      ward.hp = hpAfter;
    }
  }

  const hpLoss = Math.min(Math.max(0, remaining), t.hp);
  t.hp = Math.max(0, t.hp - hpLoss);
  const lethal = t.hp <= 0;
  events.push({
    type: 'hpLost',
    source,
    target,
    amount: hpLoss,
    absorbed,
    hpAfter: t.hp,
    lethal,
  });
  // Spiked Ward death triggers: shatter a ward, deal its spike damage to the attacker.
  for (const spike of shatteredSpikes) {
    if (state.status !== 'playing' || state.players[source].hp <= 0) break;
    dealDamage(state, spike.owner, source, spike.spike, events, {
      addStrength: false,
      applyWeak: false,
      spikeDepth: spikeDepth + 1,
    });
  }
  // Thornbond: if wards absorbed any of this hit, the attacker takes thorn damage (bypasses wards).
  if (absorbed > 0 && !lethal && state.status === 'playing' && state.players[source].hp > 0) {
    const thorns = t.asides.filter(a => a.kind === 'thornsSelf');
    for (const thorn of thorns) {
      const foe = state.players[source];
      if (foe.hp <= 0) break;
      const loss = Math.min(thorn.amount, foe.hp);
      foe.hp -= loss;
      events.push({ type: 'selfDamaged', player: source, amount: loss, hpAfter: foe.hp, lethal: foe.hp <= 0 });
      if (foe.hp <= 0) { finishMatch(state, target, 'hp', events); break; }
    }
  }
  if ((opts.listenerDepth ?? 0) === 0 && state.status === 'playing') {
    const dealt = hpLoss + absorbed;
    if (dealt > 0) {
      fireListeners(state, 'damageDealt', source, dealt, events);
      if (hpLoss > 0) fireListeners(state, 'damageTaken', target, hpLoss, events);
    }
  }
  // A listener may have healed the target back up; report the live outcome.
  return { amount, absorbed, hpLoss, lethal: t.hp <= 0 };
}

/** Leave a ward, applying Bulwark Doctrine's bonus Block for its owner. */
function addWard(
  state: GameState,
  player: PlayerIndex,
  cardId: CardInstance['cardId'],
  baseHp: number,
  uid: string,
  events: GameEvent[],
  spike?: number,
  child?: boolean,
  listenerDepth = 0,
): Ward {
  const p = state.players[player];
  const bonus = p.bulwark + (classDef(p.classId)?.wardBonus ?? 0);
  const hp = Math.max(0, baseHp + bonus);
  const ward: Ward = {
    uid,
    cardId,
    hp,
    maxHp: hp,
    ...(spike && spike > 0 ? { spike } : {}),
    ...(child ? { child: true } : {}),
  };
  state.players[player].wards.push(ward);
  events.push({ type: 'wardPlaced', player, ward: { ...ward } });
  if (listenerDepth === 0) fireListeners(state, 'wardCreated', player, hp, events);
  return ward;
}

/** Add Block to a player's oldest ward, raising its max Block too. Returns Block added. */
function reinforceWard(state: GameState, player: PlayerIndex, amount: number, events: GameEvent[]): number {
  const ward = state.players[player].wards[0];
  if (!ward || amount <= 0) return 0;
  const hpBefore = ward.hp;
  ward.hp += amount;
  ward.maxHp += amount;
  events.push({
    type: 'wardReinforced',
    player,
    wardUid: ward.uid,
    cardId: ward.cardId,
    hpBefore,
    hpAfter: ward.hp,
    maxHp: ward.maxHp,
    amount,
  });
  return amount;
}

/** Remove a ward from play into its owner's discard and trigger any Spiked Ward effect. */
function shatterWardAt(
  state: GameState,
  owner: PlayerIndex,
  index: number,
  attacker: PlayerIndex,
  events: GameEvent[],
): number {
  const p = state.players[owner];
  const [ward] = p.wards.splice(index, 1);
  if (!ward) return 0;
  if (!ward.child) p.discard.push({ uid: ward.uid, cardId: ward.cardId });
  events.push({ type: 'wardShattered', target: owner, ward: { ...ward } });
  if (ward.spike && ward.spike > 0 && attacker !== owner && state.status === 'playing' && state.players[attacker].hp > 0) {
    dealDamage(state, owner, attacker, ward.spike, events, { addStrength: false, applyWeak: false });
  }
  return ward.hp;
}

function finishMatch(state: GameState, winner: PlayerIndex, reason: MatchEndReason, events: GameEvent[]): void {
  if (state.status === 'over') return;
  state.status = 'over';
  state.winner = winner;
  state.reason = reason;
  events.push({ type: 'matchOver', winner, reason });
  pushLog(state, { kind: 'result', winner, reason });
}

/** End the match if a proc left either player at 0 HP. Returns true when the match ended. */
function settleDeaths(state: GameState, events: GameEvent[]): boolean {
  if (state.status !== 'playing') return true;
  const [a, b] = state.players;
  if (a.hp <= 0 && b.hp <= 0) {
    finishMatch(state, otherPlayer(state.active), 'hp', events);
    return true;
  }
  if (a.hp <= 0) {
    finishMatch(state, 1, 'hp', events);
    return true;
  }
  if (b.hp <= 0) {
    finishMatch(state, 0, 'hp', events);
    return true;
  }
  return false;
}

function expireAside(state: GameState, holder: PlayerIndex, aside: Aside, events: GameEvent[]): void {
  state.players[holder].asides = state.players[holder].asides.filter(a => a !== aside);
  if (!aside.child) state.players[aside.owner].discard.push({ uid: aside.uid, cardId: aside.cardId });
  events.push({ type: 'asideExpired', player: holder, aside: { ...aside, roundsLeft: 0 } });
}

/** Tick beside-player asides at turn start: poison/curse/damage first, then statuses, wards, heals/buffs. */
function tickAsidesFor(state: GameState, player: PlayerIndex, events: GameEvent[]): boolean {
  const p = state.players[player];
  const rank = (k: AsideKind): number =>
    k === 'poisonTarget' || k === 'curseTarget' || k === 'curseSelf' || k === 'pyreBoth' || k === 'bombTarget' ? 0 : 1;
  const ordered = [...p.asides].sort((a, b) => rank(a.kind) - rank(b.kind));
  for (const aside of ordered) {
    if (!state.players[player].asides.includes(aside)) continue;
    const kind = aside.kind;
    aside.roundsLeft -= 1;
    const roundsLeft = Math.max(0, aside.roundsLeft);
    if (kind === 'poisonTarget' || kind === 'curseTarget' || kind === 'curseSelf') {
      p.hp = Math.max(0, p.hp - aside.amount);
      const lethal = p.hp <= 0;
      if (kind === 'poisonTarget') {
        events.push({ type: 'poisonTicked', player, amount: aside.amount, roundsLeft, hpAfter: p.hp, lethal });
      } else {
        events.push({ type: 'asideTicked', player, kind, amount: aside.amount, roundsLeft, hpAfter: p.hp, lethal });
      }
      if (aside.roundsLeft <= 0) expireAside(state, player, aside, events);
      if (lethal) {
        finishMatch(state, otherPlayer(player), 'hp', events);
        return true;
      }
      continue;
    }
    if (kind === 'healSelf') {
      const healed = Math.min(aside.amount, p.maxHp - p.hp);
      p.hp += healed;
      if (aside.cardId === 'regrowth') {
        events.push({ type: 'regrowthTicked', player, amount: healed, roundsLeft, hpAfter: p.hp });
      } else {
        events.push({ type: 'asideTicked', player, kind, amount: healed, roundsLeft, hpAfter: p.hp, lethal: false });
      }
      if (healed > 0) fireListeners(state, 'hpHealed', player, healed, events);
      if (aside.roundsLeft <= 0) expireAside(state, player, aside, events);
      continue;
    }
    if (kind === 'strengthSelf') {
      p.strength += aside.amount;
      p.strengthRound = state.turn;
      events.push({ type: 'strengthGained', player, amount: aside.amount, strengthAfter: p.strength });
      events.push({ type: 'asideTicked', player, kind, amount: aside.amount, roundsLeft, hpAfter: p.hp, lethal: false });
      if (aside.roundsLeft <= 0) expireAside(state, player, aside, events);
      continue;
    }
    if (kind === 'energySelf') {
      events.push({ type: 'asideTicked', player, kind, amount: aside.amount, roundsLeft, hpAfter: p.hp, lethal: false });
      if (aside.roundsLeft <= 0) expireAside(state, player, aside, events);
      continue;
    }
    if (kind === 'weakHolder') {
      p.weak += aside.amount;
      p.weakRound = state.turn;
      events.push({ type: 'weakApplied', source: aside.owner, target: player, amount: aside.amount, weakAfter: p.weak });
      events.push({ type: 'asideTicked', player, kind, amount: aside.amount, roundsLeft, hpAfter: p.hp, lethal: false });
      if (aside.roundsLeft <= 0) expireAside(state, player, aside, events);
      continue;
    }
    if (kind === 'vulnTarget') {
      const enemy = otherPlayer(player);
      const target = state.players[enemy];
      target.vuln += aside.amount;
      target.vulnRound = state.turn;
      events.push({
        type: 'vulnApplied',
        source: aside.owner,
        target: enemy,
        amount: aside.amount,
        vulnAfter: target.vuln,
        absorbed: 0,
      });
      events.push({ type: 'asideTicked', player, kind, amount: aside.amount, roundsLeft, hpAfter: p.hp, lethal: false });
      if (aside.roundsLeft <= 0) expireAside(state, player, aside, events);
      continue;
    }
    if (kind === 'wardSelf') {
      addWard(state, player, aside.sourceCardId ?? aside.cardId, aside.amount, `c${state.nextUid++}`, events, undefined, true);
      events.push({ type: 'asideTicked', player, kind, amount: aside.amount, roundsLeft, hpAfter: p.hp, lethal: false });
      if (aside.roundsLeft <= 0) expireAside(state, player, aside, events);
      continue;
    }
    if (kind === 'pyreBoth') {
      const enemy = otherPlayer(player);
      const owner = aside.owner;
      // Enemy damage is regular (non-scaled) damage; self damage bypasses your own wards.
      dealDamage(state, owner, enemy, aside.amount, events, { addStrength: false, applyWeak: false });
      if (p.hp > 0) {
        const loss = Math.min(aside.amount, p.hp);
        p.hp -= loss;
        events.push({ type: 'selfDamaged', player, amount: loss, hpAfter: p.hp, lethal: p.hp <= 0 });
      }
      const lethal = p.hp <= 0;
      events.push({ type: 'asideTicked', player, kind, amount: aside.amount, roundsLeft, hpAfter: p.hp, lethal });
      if (aside.roundsLeft <= 0) expireAside(state, player, aside, events);
      // If both players die together, the active/owning player loses.
      if (lethal) {
        finishMatch(state, enemy, 'hp', events);
        return true;
      }
      if (state.players[enemy].hp <= 0) {
        finishMatch(state, owner, 'hp', events);
        return true;
      }
      continue;
    }
    if (kind === 'bombTarget') {
      if (aside.roundsLeft <= 0) {
        const enemy = otherPlayer(player);
        const owner = aside.owner;
        dealDamage(state, owner, enemy, aside.amount, events, { addStrength: false, applyWeak: false });
        events.push({ type: 'asideTicked', player, kind, amount: aside.amount, roundsLeft, hpAfter: p.hp, lethal: false });
        expireAside(state, player, aside, events);
        if (state.players[enemy].hp <= 0) {
          finishMatch(state, owner, 'hp', events);
          return true;
        }
      } else {
        events.push({ type: 'asideTicked', player, kind, amount: aside.amount, roundsLeft, hpAfter: p.hp, lethal: false });
      }
      continue;
    }
    events.push({ type: 'asideTicked', player, kind, amount: aside.amount, roundsLeft, hpAfter: p.hp, lethal: false });
    if (aside.roundsLeft <= 0) expireAside(state, player, aside, events);
  }
  return false;
}

/** Add Bleed stacks. Bleed bites at the end of the afflicted player's turn, then decays. */
function applyBleed(state: GameState, source: PlayerIndex, target: PlayerIndex, amount: number, events: GameEvent[]): void {
  const t = state.players[target];
  t.bleed += amount;
  events.push({ type: 'bleedApplied', source, target, amount, bleedAfter: t.bleed });
}

/* ================= PROCS ================= */

/** Advance the deterministic RNG and report whether a percentage roll succeeds. */
function chance(state: GameState, percent: number): boolean {
  if (percent >= 100) return true;
  if (percent <= 0) return false;
  const step = nextRandom(state.rngState);
  state.rngState = step.state;
  return step.value * 100 < percent;
}

interface ActiveListener {
  uid: string;
  cardId: CardId;
  triggersThisTurn: number;
  permanent: boolean;
}

/** Permanent Power listeners first, then aside listeners, both in play order. */
function activeListeners(state: GameState, owner: PlayerIndex): ActiveListener[] {
  const p = state.players[owner];
  const out: ActiveListener[] = p.listeners.map(l => ({
    uid: l.uid,
    cardId: l.cardId,
    triggersThisTurn: l.triggersThisTurn,
    permanent: true,
  }));
  for (const aside of p.asides) {
    if (!CARDS[aside.cardId]?.listener) continue;
    out.push({
      uid: aside.uid,
      cardId: aside.cardId,
      triggersThisTurn: state.procCounts[`l:${aside.uid}`] ?? 0,
      permanent: false,
    });
  }
  return out;
}

/**
 * Fire every listener on `owner` watching `on`, in stable order. Listener
 * effects never trigger listeners again: their proc context passes
 * listenerDepth 1 down to the effect helpers.
 */
function fireListeners(
  state: GameState,
  on: ProcEventKind,
  owner: PlayerIndex,
  amount: number,
  events: GameEvent[],
  cardType?: CardType,
): void {
  if (state.ruleset !== 'experimental' || state.status !== 'playing') return;
  for (const active of activeListeners(state, owner)) {
    if (state.listenerTriggers >= MAX_LISTENER_TRIGGERS_PER_TURN) break;
    if (active.triggersThisTurn >= MAX_TRIGGERS_PER_LISTENER) continue;
    const listener = CARDS[active.cardId]?.listener;
    if (!listener || listener.on !== on) continue;
    if (listener.chance != null && !chance(state, listener.chance)) continue;
    if (active.permanent) {
      const inst = state.players[owner].listeners.find(l => l.uid === active.uid);
      if (inst) inst.triggersThisTurn += 1;
    } else {
      state.procCounts[`l:${active.uid}`] = (state.procCounts[`l:${active.uid}`] ?? 0) + 1;
    }
    state.listenerTriggers += 1;
    events.push({ type: 'listenerTriggered', player: owner, cardId: active.cardId, event: on, amount });
    listener.effect(makeProcContext(state, owner, otherPlayer(owner), amount, events, 1, cardType));
    if (state.status !== 'playing') return;
  }
}

/** Effect surface handed to listener and reaction effects. */
function makeProcContext(
  state: GameState,
  self: PlayerIndex,
  target: PlayerIndex,
  amount: number,
  events: GameEvent[],
  listenerDepth: number,
  cardType?: CardType,
): ProcContext {
  return {
    self,
    target,
    amount,
    cardType,
    selfHp: state.players[self].hp,
    selfMaxHp: state.players[self].maxHp,
    dealDamage(dmg, opts) {
      dealDamage(state, self, target, dmg, events, { ...opts, listenerDepth });
    },
    healSelf(heal) {
      const p = state.players[self];
      const healed = Math.min(heal, p.maxHp - p.hp);
      if (healed > 0) {
        p.hp += healed;
        events.push({ type: 'healed', player: self, amount: healed, hpAfter: p.hp });
      }
      return healed;
    },
    leaveWard(block) {
      addWard(state, self, 'defend', block, `c${state.nextUid++}`, events, undefined, true, listenerDepth);
    },
    applyBleed(stacks) {
      applyBleed(state, self, target, stacks, events);
    },
    applyWeak(stacks) {
      const t = state.players[target];
      t.weak += stacks;
      t.weakRound = state.turn;
      events.push({ type: 'weakApplied', source: self, target, amount: stacks, weakAfter: t.weak });
    },
    applyVulnerable(stacks) {
      const t = state.players[target];
      t.vuln += stacks;
      t.vulnRound = state.turn;
      events.push({ type: 'vulnApplied', source: self, target, amount: stacks, vulnAfter: t.vuln, absorbed: 0 });
    },
    gainStrength(stacks) {
      const p = state.players[self];
      p.strength += stacks;
      p.strengthRound = state.turn;
      events.push({ type: 'strengthGained', player: self, amount: stacks, strengthAfter: p.strength });
    },
    drawCards(count) {
      return drawCards(state, self, count, events).length;
    },
    gainEnergy(energy) {
      const p = state.players[self];
      p.energy += energy;
      events.push({ type: 'energyGained', player: self, amount: energy, energyAfter: p.energy });
    },
    reinforceOldestWard(block) {
      return reinforceWard(state, self, block, events);
    },
    loseHpSelf(loss) {
      const p = state.players[self];
      const amount = Math.min(loss, p.hp);
      p.hp -= amount;
      events.push({ type: 'selfDamaged', player: self, amount, hpAfter: p.hp, lethal: p.hp <= 0 });
    },
  };
}

interface MarkInstance {
  /** Remove the mark and return its magnitude. */
  consume(source: PlayerIndex, events: GameEvent[]): number;
}

/** Locate the mark a reaction would consume, or null when it is absent. */
function findMark(state: GameState, target: PlayerIndex, mark: ReactionMark): MarkInstance | null {
  const t = state.players[target];
  if (mark.kind === 'asideTag') {
    const aside = t.asides.find(a => (CARDS[a.cardId].tags ?? []).includes(mark.tag));
    if (!aside) return null;
    return {
      consume: (_source, events) => {
        const amount = aside.amount;
        expireAside(state, target, aside, events);
        return amount;
      },
    };
  }
  if (mark.kind === 'status') {
    if (mark.status === 'bleed') {
      if (t.bleed <= 0) return null;
      return {
        consume: () => {
          const amount = t.bleed;
          t.bleed = 0;
          return amount;
        },
      };
    }
    if (mark.status === 'vulnerable') {
      if (t.vuln <= 0) return null;
      return {
        consume: () => {
          t.vuln -= 1;
          return 1;
        },
      };
    }
    if (t.weak <= 0) return null;
    return {
      consume: () => {
        t.weak -= 1;
        return 1;
      },
    };
  }
  if (t.wards.length === 0) return null;
  return { consume: (source, events) => shatterWardAt(state, target, 0, source, events) };
}

/**
 * Resolve tag reactions after a card resolves: at most MAX_PROCS_PER_CARD proc
 * events per card and chains of at most MAX_CHAIN_DEPTH.
 */
function triggerReactions(state: GameState, side: PlayerIndex, cardId: CardId, events: GameEvent[]): void {
  if (state.ruleset !== 'experimental' || state.status !== 'playing') return;
  const tags = CARDS[cardId].tags ?? [];
  if (tags.length === 0) return;
  const target = otherPlayer(side);
  let budget = MAX_PROCS_PER_CARD;
  for (const tag of tags) {
    let chainTag: CardTag | null = tag;
    let depth = 0;
    while (chainTag && depth < MAX_CHAIN_DEPTH && budget > 0) {
      const current: CardTag = chainTag;
      let proc: { reaction: ReactionDef; mark: MarkInstance } | null = null;
      for (const reaction of REACTIONS) {
        if (reaction.trigger !== current) continue;
        const mark = findMark(state, target, reaction.mark);
        if (mark) {
          proc = { reaction, mark };
          break;
        }
      }
      if (!proc) break;
      budget -= 1;
      depth += 1;
      const amount = proc.mark.consume(side, events);
      events.push({ type: 'reaction', player: side, reactionId: proc.reaction.id, name: proc.reaction.name, depth, amount });
      proc.reaction.effect(makeProcContext(state, side, target, amount, events, 0));
      chainTag = proc.reaction.produces ?? null;
    }
  }
}

/**
 * Statuses lose 1 level per round, starting one full round after they were last raised:
 * applied in round N -> still full in round N+1 -> ticks at the start of round N+2.
 */
function tickStatusesFor(state: GameState, player: PlayerIndex, events: GameEvent[]): void {
  const p = state.players[player];
  const matured = (round: number) => round < state.turn - 1;
  if (p.strength > 0 && matured(p.strengthRound)) {
    const from = p.strength;
    p.strength = from - 1;
    events.push({ type: 'strengthTicked', player, from, to: p.strength });
  }
  if (p.vuln > 0 && matured(p.vulnRound)) {
    const from = p.vuln;
    p.vuln = from - 1;
    events.push({ type: 'vulnTicked', player, from, to: p.vuln });
  }
  if (p.weak > 0 && matured(p.weakRound)) {
    const from = p.weak;
    p.weak = from - 1;
    events.push({ type: 'weakTicked', player, from, to: p.weak });
  }
}

/** Start `player`'s turn: tick poison/asides, refill energy, draw to a full hand. Wards persist until destroyed. */
function beginTurn(state: GameState, player: PlayerIndex, events: GameEvent[]): void {
  // The duel round advances whenever the first seat begins a turn again.
  if (player === state.firstSeat) state.turn += 1;
  state.active = player;
  events.push({ type: 'turnStart', player, turn: state.turn });
  // Arena Collapse (experimental): after round 15 the arena bites both seats
  // harder every round, so a defensive stalemate cannot run forever.
  if (state.ruleset === 'experimental' && player === state.firstSeat && state.turn > ARENA_COLLAPSE_ROUND) {
    const damage = 2 * (state.turn - ARENA_COLLAPSE_ROUND);
    for (const seat of [0, 1] as const) {
      const victim = state.players[seat];
      const loss = Math.min(damage, victim.hp);
      victim.hp -= loss;
      events.push({ type: 'selfDamaged', player: seat, amount: loss, hpAfter: victim.hp, lethal: victim.hp <= 0 });
    }
    if (settleDeaths(state, events)) return;
  }
  // Fresh proc budget for the new turn.
  state.procCounts = {};
  state.listenerTriggers = 0;
  for (const seat of [0, 1] as const) {
    for (const listener of state.players[seat].listeners) listener.triggersThisTurn = 0;
  }
  if (player === state.firstSeat) {
    tickStatusesFor(state, 0, events);
    tickStatusesFor(state, 1, events);
  }

  const p = state.players[player];
  // Count Ember Curse and Wellspring before ticking: the final tick still grants its energy this turn.
  const curseBonus = p.asides.filter(a => a.kind === 'curseSelf').length;
  const wellspringBonus = p.asides.filter(a => a.kind === 'energySelf').reduce((sum, a) => sum + a.amount, 0);
  // Wards are physical cards on the table: they stay until destroyed, never expire.
  // Poison/curse strikes before anything else can save the afflicted player this turn.
  if (tickAsidesFor(state, player, events)) return;
  // Persistent start-of-turn powers resolve after aside ticks.
  if (p.bloodPact > 0) {
    const loss = Math.min(2 * p.bloodPact, p.hp);
    p.hp -= loss;
    events.push({ type: 'selfDamaged', player, amount: loss, hpAfter: p.hp, lethal: p.hp <= 0 });
    if (p.hp <= 0) {
      finishMatch(state, otherPlayer(player), 'hp', events);
      return;
    }
    p.strength += p.bloodPact;
    p.strengthRound = state.turn;
    events.push({ type: 'strengthGained', player, amount: p.bloodPact, strengthAfter: p.strength });
  }
  for (let i = 0; i < p.ironSkin; i++) {
    addWard(state, player, 'ironskin', 2, `c${state.nextUid++}`, events, undefined, true);
  }
  fireListeners(state, 'turnStarted', player, 0, events);
  if (settleDeaths(state, events)) return;
  const bonus = p.bonusEnergy + curseBonus + wellspringBonus;
  p.energy = p.maxEnergy + bonus;
  p.bonusEnergy = 0;
  if (bonus > 0) {
    events.push({ type: 'energyGained', player, amount: bonus, energyAfter: p.energy });
  }
  p.turnPlays = [];
  p.nextAttackBonus = 0;
  p.nextAttackVuln = 0;
  p.overspendCardUid = null;
  p.discountCardUid = null;
  drawToHandSize(state, player, events);
}

function fail(code: RuleErrorCode, message: string): ActionResult {
  return { ok: false, code, message };
}

function guardActive(state: GameState, side: PlayerIndex): ActionResult | null {
  if (state.status !== 'playing') return fail('GAME_OVER', 'The duel is already over.');
  if (state.planning) {
    if (state.ready[side]) return fail('NOT_ACTIVE', 'You have already locked in.');
    return null;
  }
  if (state.active !== side) return fail('NOT_ACTIVE', 'It is not your turn.');
  return null;
}

/** Place a hand card onto the mat queue. Energy is paid now; the effect waits for End Turn. */
function reducePlaceCard(state: GameState, side: PlayerIndex, cardUid: string, events: GameEvent[]): ActionResult {
  const guard = guardActive(state, side);
  if (guard) return guard;
  const p = state.players[side];
  const card = p.hand.find(c => c.uid === cardUid);
  if (!card) return fail('CARD_NOT_IN_HAND', 'That card is not in your hand.');
  const def = CARDS[card.cardId];
  if (!def) return fail('BAD_ACTION', 'Unknown card.');
  const discount = def.type === 'power' && p.discountCardUid === null ? (classDef(p.classId)?.firstPowerDiscount ?? 0) : 0;
  const cost = Math.max(0, def.cost - discount);
  const canOverspend = (classDef(p.classId)?.canOverspend ?? false) && p.overspendCardUid === null && cost > 0 && p.energy === cost - 1;
  if (cost > p.energy && !canOverspend) return fail('NOT_ENOUGH_ENERGY', 'Not enough energy.');
  p.hand = p.hand.filter(c => c.uid !== cardUid);
  p.energy -= cost;
  if (discount > 0) p.discountCardUid = card.uid;
  if (p.energy < 0) {
    p.overspendCardUid = card.uid;
    const loss = Math.min(2, p.hp);
    p.hp -= loss;
    events.push({ type: 'selfDamaged', player: side, amount: loss, hpAfter: p.hp, lethal: p.hp <= 0 });
    if (p.hp <= 0) {
      finishMatch(state, otherPlayer(side), 'hp', events);
      return { ok: true, state, events };
    }
  }
  if (def.type === 'instant') {
    // Instant cards resolve immediately; the drawn card is usable this turn.
    resolveCard(state, side, card, events, false);
  } else {
    p.queued.push({ ...card });
    events.push({ type: 'cardQueued', player: side, card: { ...card } });
  }
  return { ok: true, state, events };
}

/** Take a queued card back into hand, refunding its energy. */
function reduceUnplaceCard(state: GameState, side: PlayerIndex, cardUid: string, events: GameEvent[]): ActionResult {
  const guard = guardActive(state, side);
  if (guard) return guard;
  const p = state.players[side];
  const card = p.queued.find(c => c.uid === cardUid);
  if (!card) return fail('CARD_NOT_IN_QUEUE', 'That card is not on the mat.');
  const def = CARDS[card.cardId];
  if (!def) return fail('BAD_ACTION', 'Unknown card.');
  p.queued = p.queued.filter(c => c.uid !== cardUid);
  const discount = p.discountCardUid === card.uid ? 1 : 0;
  p.energy += Math.max(0, def.cost - discount);
  if (discount > 0) p.discountCardUid = null;
  if (p.overspendCardUid === card.uid) {
    p.overspendCardUid = null;
    p.hp = Math.min(p.maxHp, p.hp + 2);
  }
  p.hand.push({ ...card });
  events.push({ type: 'cardUnqueued', player: side, card: { ...card } });
  return { ok: true, state, events };
}

/** Reorder the mat queue: move one queued card to a new position. */
function reduceMoveQueued(
  state: GameState,
  side: PlayerIndex,
  cardUid: string,
  toIndex: number,
  events: GameEvent[],
): ActionResult {
  const guard = guardActive(state, side);
  if (guard) return guard;
  const p = state.players[side];
  const from = p.queued.findIndex(c => c.uid === cardUid);
  if (from < 0) return fail('CARD_NOT_IN_QUEUE', 'That card is not on the mat.');
  if (!Number.isInteger(toIndex)) return fail('BAD_ACTION', 'Invalid position.');
  const [card] = p.queued.splice(from, 1);
  if (!card) return fail('BAD_ACTION', 'Unknown card.');
  const clamped = Math.max(0, Math.min(p.queued.length, toIndex));
  p.queued.splice(clamped, 0, card);
  events.push({ type: 'queueReordered', player: side, order: p.queued.map(c => c.uid) });
  return { ok: true, state, events };
}


/** Spend one of the player's two match-long mulligans: discard selected hand cards and immediately redraw that many. */
function reduceMulliganHand(
  state: GameState,
  side: PlayerIndex,
  cardUids: string[],
  events: GameEvent[],
): ActionResult {
  const guard = guardActive(state, side);
  if (guard) return guard;

  const p = state.players[side];
  if (p.mulligansLeft <= 0) return fail('NO_MULLIGANS_LEFT', 'No discards left this match.');
  if (cardUids.length === 0) return fail('BAD_ACTION', 'Select at least one card to discard.');
  if (new Set(cardUids).size !== cardUids.length) return fail('BAD_ACTION', 'Duplicate cards cannot be discarded.');

  const selected: CardInstance[] = [];
  for (const uid of cardUids) {
    const card = p.hand.find(c => c.uid === uid);
    if (!card) return fail('CARD_NOT_IN_HAND', 'Discarded cards must currently be in your hand.');
    selected.push({ ...card });
  }

  const selectedUids = new Set(cardUids);
  p.hand = p.hand.filter(c => !selectedUids.has(c.uid));
  p.discard.push(...selected);
  p.mulligansLeft -= 1;

  // Replacement draws may reshuffle the enlarged discard pile, including the
  // just-discarded cards. That is intentional and keeps all 40 instances in play.
  const drawn = drawCards(state, side, selected.length, events).length;
  events.push({ type: 'handMulliganed', player: side, cards: selected, drawn });
  return { ok: true, state, events };
}

/** Resolve the front card of the mat queue (called on End Turn, in placement order). */
function placeAside(
  state: GameState,
  holder: PlayerIndex,
  cardUid: string,
  cardId: CardInstance['cardId'],
  owner: PlayerIndex,
  amount: number,
  rounds: number,
  kind: AsideKind,
  events: GameEvent[],
  sourceCardId?: CardInstance['cardId'],
  child?: boolean,
): Aside {
  // Oracle: every aside she creates ticks one extra round.
  const totalRounds = rounds + (classDef(state.players[owner].classId)?.asideRoundBonus ?? 0);
  const aside: Aside = {
    uid: cardUid,
    cardId,
    owner,
    kind,
    amount,
    roundsLeft: totalRounds,
    ...(sourceCardId ? { sourceCardId } : {}),
    ...(child ? { child: true } : {}),
  };
  state.players[holder].asides.push({ ...aside });
  state.players[owner].lastAside = { cardId: sourceCardId ?? cardId, kind, amount, rounds: totalRounds, onTarget: holder !== owner };
  events.push({ type: 'asidePlaced', player: holder, source: owner, aside: { ...aside } });
  return aside;
}

function resolveCard(
  state: GameState,
  side: PlayerIndex,
  card: CardInstance,
  events: GameEvent[],
  deferEnergy: boolean,
): void {
  const p = state.players[side];
  const def = CARDS[card.cardId];
  if (!def) return;
  p.turnPlays.push(def.id);
  events.push({
    type: 'cardPlayed',
    player: side,
    card: { ...card },
    cardType: def.type,
    energyLeft: p.energy,
  });

  const target = otherPlayer(side);
  const outcome: {
    damage: DamageResult | null;
    vulnAmount: number;
    weakAmount: number;
    ward: Ward | null;
    wardAmount: number;
    strengthAmount: number;
    healed: number;
    drawn: number;
    stolen: number;
    shattered: number;
    reinforced: number;
    powerApplied: boolean;
    aside: { amount: number; rounds: number; onTarget: boolean } | null;
    playedCardStays: boolean;
  } = {
    damage: null,
    vulnAmount: 0,
    weakAmount: 0,
    ward: null,
    wardAmount: 0,
    strengthAmount: 0,
    healed: 0,
    drawn: 0,
    stolen: 0,
    shattered: 0,
    reinforced: 0,
    powerApplied: false,
    aside: null,
    playedCardStays: false,
  };

  // Focus: the bonus applies to the next attack card resolved this turn.
  const pendingAttackBonus = def.type === 'attack' ? p.nextAttackBonus : 0;
  if (def.type === 'attack') p.nextAttackBonus = 0;
  const pendingAttackVuln = def.type === 'attack' ? p.nextAttackVuln : 0;
  if (def.type === 'attack') p.nextAttackVuln = 0;
  let bonusUsed = pendingAttackBonus <= 0;
  let wardCalls = 0;

  const ctx: CardContext = {
    self: side,
    target,
    get selfHp() { return state.players[side].hp; },
    get targetHp() { return state.players[target].hp; },
    get targetVuln() { return state.players[target].vuln; },
    get targetWeak() { return state.players[target].weak; },
    get selfWardCount() { return state.players[side].wards.length; },
    get selfOldestWardHp() { return state.players[side].wards[0]?.hp ?? 0; },
    get selfWardTotal() { return state.players[side].wards.reduce((sum, w) => sum + w.hp, 0); },
    get selfMaxHp() { return state.players[side].maxHp; },
    get selfStrength() { return state.players[side].strength; },
    get targetMaxHp() { return state.players[target].maxHp; },
    get targetWardCount() { return state.players[target].wards.length; },
    get targetBleed() { return state.players[target].bleed; },
    get selfBleed() { return state.players[side].bleed; },
    get targetPoison() {
      return state.players[target].asides.filter(a => a.kind === 'poisonTarget').reduce((sum, a) => sum + a.amount, 0);
    },
    get targetCurse() {
      return state.players[target].asides.filter(a => a.kind === 'curseTarget').reduce((sum, a) => sum + a.amount, 0);
    },
    get targetTags() {
      const tags = new Set<CardTag>();
      for (const aside of state.players[target].asides) {
        for (const tag of CARDS[aside.cardId].tags ?? []) tags.add(tag);
      }
      return [...tags];
    },
    get targetAsideCount() { return state.players[target].asides.length; },
    get handCount() { return state.players[side].hand.length; },
    get handTypes() { return state.players[side].hand.map(c => CARDS[c.cardId].type); },
    get selfPowerCount() { return state.players[side].powerCards.length; },
    get selfHandSize() { return state.players[side].handSize; },
    get selfAsideCount() { return state.players[side].asides.length; },
    get playedTypesThisTurn() { return state.players[side].turnPlays.map(id => CARDS[id].type); },
    get queuedCount() { return state.players[side].queued.length; },
    get cardsPlayedThisTurn() { return state.players[side].turnPlays.length; },
    get targetDealtDamageLastTurn() {
      const enemy = state.players[target];
      return enemy.dealtDamageLastTurn || enemy.dealtDamageThisTurn;
    },
    dealDamage(amount: number, opts?: { doubleVsWards?: boolean }): DamageResult {
      let base = amount;
      if (!bonusUsed) {
        base += pendingAttackBonus;
        bonusUsed = true;
      }
      const res = dealDamage(state, side, target, base, events, opts);
      if (res.amount > 0 && (res.hpLoss > 0 || res.absorbed > 0)) {
        state.players[side].dealtDamageThisTurn = true;
      }
      if (res.amount > 0 || res.absorbed > 0 || res.hpLoss > 0) {
        outcome.damage = outcome.damage
          ? {
              amount: outcome.damage.amount + res.amount,
              absorbed: outcome.damage.absorbed + res.absorbed,
              hpLoss: outcome.damage.hpLoss + res.hpLoss,
              lethal: outcome.damage.lethal || res.lethal,
            }
          : { ...res };
      }
      return res;
    },

    leaveWard(amount: number, opts?: { spike?: number }): void {
      const first = wardCalls === 0;
      const uid = first ? card.uid : `c${state.nextUid++}`;
      wardCalls += 1;
      if (first) outcome.playedCardStays = true;
      const ward = addWard(state, side, card.cardId, amount, uid, events, opts?.spike, !first);
      outcome.ward = { ...ward };
      outcome.wardAmount += ward.hp;
    },

    applyVulnerable(amount: number): void {
      const t = state.players[target];
      t.vuln += amount;
      t.vulnRound = state.turn;
      outcome.vulnAmount = amount;
      events.push({
        type: 'vulnApplied',
        source: side,
        target,
        amount,
        vulnAfter: t.vuln,
        absorbed: outcome.damage ? outcome.damage.absorbed : 0,
      });
    },

    applyWeak(amount: number): void {
      const t = state.players[target];
      t.weak += amount;
      t.weakRound = state.turn;
      outcome.weakAmount = amount;
      events.push({ type: 'weakApplied', source: side, target, amount, weakAfter: t.weak });
    },

    applyBleed(amount: number): void {
      applyBleed(state, side, target, amount, events);
    },

    applyVulnerableToSelf(amount: number): void {
      const s = state.players[side];
      s.vuln += amount;
      s.vulnRound = state.turn;
      events.push({ type: 'vulnApplied', source: side, target: side, amount, vulnAfter: s.vuln, absorbed: 0 });
    },

    applyWeakToSelf(amount: number): void {
      const s = state.players[side];
      s.weak += amount;
      s.weakRound = state.turn;
      events.push({ type: 'weakApplied', source: side, target: side, amount, weakAfter: s.weak });
    },

    removeVulnerable(): void {
      const s = state.players[side];
      const removed = s.vuln;
      s.vuln = 0;
      s.vulnRound = 0;
      if (removed > 0) events.push({ type: 'vulnRemoved', player: side, amount: removed });
    },

    removeWeak(): void {
      const s = state.players[side];
      const removed = s.weak;
      s.weak = 0;
      s.weakRound = 0;
      if (removed > 0) events.push({ type: 'weakRemoved', player: side, amount: removed });
    },

    gainStrength(amount: number): void {
      const s = state.players[side];
      s.strength += amount;
      s.strengthRound = state.turn;
      outcome.strengthAmount = amount;
      events.push({ type: 'strengthGained', player: side, amount, strengthAfter: s.strength });
    },

    gainMaxHp(amount: number): void {
      const s = state.players[side];
      s.maxHp += amount;
      const healed = Math.min(amount, s.maxHp - s.hp);
      s.hp += healed;
      events.push({ type: 'healed', player: side, amount: healed, hpAfter: s.hp });
      if (healed > 0) fireListeners(state, 'hpHealed', side, healed, events);
    },

    gainMaxEnergy(amount: number): void {
      const s = state.players[side];
      s.maxEnergy += amount;
      s.energy += amount;
      events.push({ type: 'energyGained', player: side, amount, energyAfter: s.energy });
    },

    gainHandSize(amount: number): void {
      state.players[side].handSize += amount;
    },

    healSelf(amount: number): number {
      const s = state.players[side];
      const healed = Math.min(amount, s.maxHp - s.hp);
      s.hp += healed;
      outcome.healed += healed;
      events.push({ type: 'healed', player: side, amount: healed, hpAfter: s.hp });
      if (healed > 0) fireListeners(state, 'hpHealed', side, healed, events);
      return healed;
    },

    loseHpSelf(amount: number): DamageResult {
      const s = state.players[side];
      const loss = Math.min(amount, s.hp);
      s.hp -= loss;
      const lethal = s.hp <= 0;
      events.push({ type: 'selfDamaged', player: side, amount: loss, hpAfter: s.hp, lethal });
      return { amount: loss, absorbed: 0, hpLoss: loss, lethal };
    },

    drawCards(amount: number): number {
      const drawn = drawCards(state, side, amount, events);
      outcome.drawn += drawn.length;
      return drawn.length;
    },

    gainEnergy(amount: number): void {
      const s = state.players[side];
      if (deferEnergy) {
        // Queued cards resolve at end of turn; bank the energy for next turn's start.
        s.bonusEnergy += amount;
      } else {
        s.energy += amount;
        events.push({ type: 'energyGained', player: side, amount, energyAfter: s.energy });
      }
    },

    empowerNextAttack(amount: number): void {
      const s = state.players[side];
      s.nextAttackBonus += amount;
      events.push({ type: 'nextAttackBoosted', player: side, amount, total: s.nextAttackBonus });
    },

    empowerNextAttackVuln(amount: number): void {
      state.players[side].nextAttackVuln += amount;
    },

    reinforceOldestWard(amount: number): number {
      const added = reinforceWard(state, side, amount, events);
      outcome.reinforced += added;
      return added;
    },

    shatterOldestWard(): number {
      const hp = shatterWardAt(state, target, 0, side, events);
      outcome.shattered += hp;
      return hp;
    },

    shatterSelfOldestWard(): number {
      const hp = shatterWardAt(state, side, 0, side, events);
      outcome.shattered += hp;
      return hp;
    },

    consumeBleed(): number {
      const t = state.players[target];
      const stacks = t.bleed;
      if (stacks <= 0) return 0;
      const res = dealDamage(state, side, target, stacks, events, { addStrength: false, applyWeak: false });
      state.players[target].bleed = 0;
      return res.hpLoss;
    },

    removeNewestEnemyAside(): void {
      const t = state.players[target];
      const aside = t.asides[t.asides.length - 1];
      if (aside) expireAside(state, target, aside, events);
    },

    removeBleed(amount: number): void {
      const s = state.players[side];
      s.bleed = Math.max(0, s.bleed - amount);
    },

    shatterNewestWard(): number {
      const t = state.players[target];
      if (t.wards.length === 0) return 0;
      const hp = shatterWardAt(state, target, t.wards.length - 1, side, events);
      outcome.shattered += hp;
      return hp;
    },

    stealOldestWard(): number {
      const t = state.players[target];
      const ward = t.wards.shift();
      if (!ward) return 0;
      const mine: Ward = { ...ward };
      state.players[side].wards.push(mine);
      outcome.stolen = ward.hp;
      outcome.ward = { ...mine };
      outcome.wardAmount += ward.hp;
      events.push({ type: 'wardStolen', from: target, to: side, ward: { ...mine } });
      return ward.hp;
    },

    duplicateNewestWard(): number {
      const s = state.players[side];
      const newest = s.wards[s.wards.length - 1];
      if (!newest) return 0;
      const copy: Ward = {
        uid: `c${state.nextUid++}`,
        cardId: card.cardId,
        hp: newest.hp,
        maxHp: newest.maxHp,
        ...(newest.spike && newest.spike > 0 ? { spike: newest.spike } : {}),
        sourceCardId: newest.sourceCardId ?? newest.cardId,
        child: true,
      };
      s.wards.push(copy);
      outcome.ward = { ...copy };
      outcome.wardAmount += copy.hp;
      events.push({ type: 'wardPlaced', player: side, ward: { ...copy } });
      return copy.hp;
    },

    gainBloodPact(): void {
      state.players[side].bloodPact += 1;
      outcome.powerApplied = true;
    },

    gainBulwarkDoctrine(): void {
      state.players[side].bulwark += 1;
      outcome.powerApplied = true;
    },

    gainIronSkin(): void {
      state.players[side].ironSkin += 1;
      outcome.powerApplied = true;
    },

    poisonAside(amount: number, rounds: number, kind: AsideKind = 'poisonTarget'): void {
      // True aside cards (Venom) become the aside and keep card.uid. Attack
      // cards (Venomstrike, Plague Dart) spend to discard, so their poison
      // aside is a generated child with a fresh uid.
      const isAsideCard = def.type === 'aside';
      if (isAsideCard) outcome.playedCardStays = true;
      const placed = placeAside(
        state,
        target,
        isAsideCard ? card.uid : `c${state.nextUid++}`,
        card.cardId,
        side,
        amount,
        rounds,
        kind,
        events,
        undefined,
        !isAsideCard,
      );
      outcome.aside = { amount: placed.amount, rounds: placed.roundsLeft, onTarget: true };
    },

    leaveAside(amount: number, rounds: number, kind: AsideKind = 'healSelf'): void {
      const isAsideCard = def.type === 'aside';
      if (isAsideCard) outcome.playedCardStays = true;
      const placed = placeAside(
        state,
        side,
        isAsideCard ? card.uid : `c${state.nextUid++}`,
        card.cardId,
        side,
        amount,
        rounds,
        kind,
        events,
        undefined,
        !isAsideCard,
      );
      outcome.aside = { amount: placed.amount, rounds: placed.roundsLeft, onTarget: false };
    },

    leaveAsideOnTarget(amount: number, rounds: number, kind: AsideKind): void {
      const isAsideCard = def.type === 'aside';
      if (isAsideCard) outcome.playedCardStays = true;
      const placed = placeAside(
        state,
        target,
        isAsideCard ? card.uid : `c${state.nextUid++}`,
        card.cardId,
        side,
        amount,
        rounds,
        kind,
        events,
        undefined,
        !isAsideCard,
      );
      outcome.aside = { amount: placed.amount, rounds: placed.roundsLeft, onTarget: true };
    },

    echoLastAside(): boolean {
      const last = state.players[side].lastAside;
      if (!last) return false;
      const holder = last.onTarget ? target : side;
      const sourceCardId = last.cardId ?? asideCardIdForKind(last.kind);
      // Echo always spends itself; the repeated aside is a fresh child copy.
      const placed = placeAside(
        state,
        holder,
        `c${state.nextUid++}`,
        card.cardId,
        side,
        last.amount,
        last.rounds,
        last.kind,
        events,
        sourceCardId,
        true,
      );
      outcome.aside = { amount: placed.amount, rounds: placed.roundsLeft, onTarget: last.onTarget };
      return true;
    },
  };

  def.play(ctx);

  // Battle Focus: the charged Vulnerable lands with the attack that consumed it.
  if (pendingAttackVuln > 0 && state.players[target].hp > 0) {
    const t = state.players[target];
    t.vuln += pendingAttackVuln;
    t.vulnRound = state.turn;
    events.push({ type: 'vulnApplied', source: side, target, amount: pendingAttackVuln, vulnAfter: t.vuln, absorbed: 0 });
  }

  if (def.type === 'power') {
    p.powerCards.push(def.id);
    outcome.powerApplied = true;
    // A Power carrying a listener registers it permanently.
    if (def.listener) p.listeners.push({ uid: `c${state.nextUid++}`, cardId: def.id, triggersThisTurn: 0 });
  }
  fireListeners(state, 'cardPlayed', side, 1, events, def.type);

  const bleedChance = classDef(p.classId)?.attackBleedChance ?? 0;
  if (bleedChance > 0 && def.type === 'attack' && state.status === 'playing' && state.players[target].hp > 0) {
    const dealt = outcome.damage !== null && (outcome.damage.hpLoss > 0 || outcome.damage.absorbed > 0);
    if (dealt && chance(state, bleedChance)) applyBleed(state, side, target, 1, events);
  }

  // Tag reactions run after the card's own effect and class riders.
  triggerReactions(state, side, card.cardId, events);

  // Only the played card itself can stay on the table (as its ward or true
  // aside). Generated children and card effects (Pilfer, Mirror Ward, Echo,
  // attack-created asides) spend the played card to discard.
  if (!outcome.playedCardStays) {
    p.discard.push({ uid: card.uid, cardId: card.cardId });
  }

  if (def.type === 'attack') {
    pushLog(state, {
      kind: 'attack',
      actor: side,
      cardId: def.id,
      damage: outcome.damage ? outcome.damage.amount : 0,
      vuln: outcome.vulnAmount > 0 ? outcome.vulnAmount : null,
      weak: outcome.weakAmount > 0 ? outcome.weakAmount : null,
    });
  } else if (outcome.aside && def.type === 'aside') {
    pushLog(state, {
      kind: 'aside',
      actor: side,
      cardId: def.id,
      target: outcome.aside.onTarget ? target : side,
      amount: outcome.aside.amount,
      rounds: outcome.aside.rounds,
    });
  } else if (
    outcome.ward ||
    outcome.healed > 0 ||
    outcome.drawn > 0 ||
    outcome.stolen > 0 ||
    outcome.shattered > 0 ||
    outcome.reinforced > 0 ||
    outcome.weakAmount > 0
  ) {
    pushLog(state, {
      kind: 'skill',
      actor: side,
      cardId: def.id,
      ward: outcome.wardAmount,
      ...(outcome.healed > 0 ? { healed: outcome.healed } : {}),
      ...(outcome.drawn > 0 ? { drawn: outcome.drawn } : {}),
      ...(outcome.stolen > 0 ? { stolen: outcome.stolen } : {}),
      ...(outcome.shattered > 0 ? { shattered: outcome.shattered } : {}),
      ...(outcome.reinforced > 0 ? { reinforced: outcome.reinforced } : {}),
    });
  } else if (outcome.strengthAmount > 0 || outcome.powerApplied) {
    pushLog(state, {
      kind: 'power',
      actor: side,
      cardId: def.id,
      strength: outcome.strengthAmount,
      ...(outcome.drawn > 0 ? { drawn: outcome.drawn } : {}),
    });
  } else if (outcome.aside) {
    pushLog(state, {
      kind: 'aside',
      actor: side,
      cardId: def.id,
      target: outcome.aside.onTarget ? target : side,
      amount: outcome.aside.amount,
      rounds: outcome.aside.rounds,
    });
  }

  // Simultaneous death: the active/acting player loses.
  if (state.players[side].hp <= 0 && state.status === 'playing') {
    finishMatch(state, target, 'hp', events);
  } else if (state.players[target].hp <= 0 && state.status === 'playing') {
    finishMatch(state, side, 'hp', events);
  }
}


/**
 * Resolve `side`'s current queue on a draft state, in placement order.
 * Shared by End Turn and previewQueueResolution below so the damage preview
 * can never drift from the authoritative resolution.
 */
function resolveQueuedCard(state: GameState, side: PlayerIndex, events: GameEvent[]): void {
  const p = state.players[side];
  const card = p.queued.shift();
  if (!card) return;
  resolveCard(state, side, card, events, true);
}

function resolveQueue(state: GameState, side: PlayerIndex, events: GameEvent[]): void {
  while (state.players[side].queued.length > 0 && state.status === 'playing') {
    resolveQueuedCard(state, side, events);
  }
}

/**
 * Preview resolving `side`'s queued cards on a clone of `state` (input never
 * mutated): used by the client to forecast HP changes. Draw effects are
 * stubbed out by callers (empty piles); only HP/ward outcomes are meaningful.
 */
export function previewQueueResolution(state: GameState, side: PlayerIndex): { state: GameState; events: GameEvent[] } {
  const draft = cloneState(state);
  const events: GameEvent[] = [];
  if (draft.status === 'playing') resolveQueue(draft, side, events);
  return { state: draft, events };
}

export interface ReactionForecast {
  readonly reactionId: string;
  readonly name: string;
  readonly amount: number;
  readonly depth: number;
}

/**
 * Reactions a card would trigger right now, in resolution order. Runs the real
 * reaction chain on a clone (input never mutated): used by the client to show
 * the combos a selected card would set off.
 */
export function predictReactions(state: GameState, side: PlayerIndex, cardId: CardId): ReactionForecast[] {
  const draft = cloneState(state);
  const events: GameEvent[] = [];
  triggerReactions(draft, side, cardId, events);
  return events.flatMap(ev =>
    ev.type === 'reaction'
      ? [{ reactionId: ev.reactionId, name: ev.name, amount: ev.amount, depth: ev.depth }]
      : [],
  );
}

/**
 * Resolve the simultaneous first round: both players have locked in their
 * queues, so reveal and resolve one card at a time, alternating seats starting
 * with seat 0. Then discard both pre-resolution hands and start normal turn 2
 * with seat 0.
 */
function resolveFirstRound(state: GameState, events: GameEvent[]): void {
  const preHands: [Set<string>, Set<string>] = [
    new Set(state.players[0].hand.map(c => c.uid)),
    new Set(state.players[1].hand.map(c => c.uid)),
  ];
  state.planning = false;
  state.ready = [false, false];

  const order: readonly [PlayerIndex, PlayerIndex] = state.firstSeat === 0 ? [0, 1] : [1, 0];
  while (
    state.status === 'playing' &&
    (state.players[0].queued.length > 0 || state.players[1].queued.length > 0)
  ) {
    for (const side of order) {
      if (state.status !== 'playing') break;
      if (state.players[side].queued.length > 0) resolveQueuedCard(state, side, events);
    }
  }
  if (state.status !== 'playing') return;

  for (const side of [0, 1] as const) {
    const p = state.players[side];
    const toDiscard = p.hand.filter(c => preHands[side].has(c.uid));
    const kept = p.hand.filter(c => !preHands[side].has(c.uid));
    p.discard.push(...toDiscard.map(c => ({ ...c })));
    p.hand = kept;
    events.push({ type: 'handDiscarded', player: side, count: toDiscard.length });
    p.dealtDamageLastTurn = p.dealtDamageThisTurn;
    p.dealtDamageThisTurn = false;
  }

  // The first seat keeps the first normal turn; the seat roll already splits
  // that advantage evenly across matches.
  beginTurn(state, state.firstSeat, events);
}

/** Resolve one normal End Turn on a draft state: queue, hand discard, then the opponent's turn start. */
function resolveEndTurn(state: GameState, side: PlayerIndex, events: GameEvent[]): void {
  // Cards drawn during resolution stay in hand; only pre-resolution hand cards discard.
  const preResolutionHandUids = new Set(state.players[side].hand.map(c => c.uid));
  // Resolve every queued card in placement order before the turn passes.
  resolveQueue(state, side, events);
  if (state.status !== 'playing') return;
  const p = state.players[side];
  // Bleed bites at the end of the afflicted player's turn, then loses a stack.
  if (p.bleed > 0) {
    const loss = Math.min(p.bleed, p.hp);
    p.hp -= loss;
    p.bleed -= 1;
    events.push({ type: 'bleedTicked', player: side, amount: loss, hpAfter: p.hp, lethal: p.hp <= 0 });
    if (p.hp <= 0) {
      finishMatch(state, otherPlayer(side), 'hp', events);
      return;
    }
  }
  const toDiscard = p.hand.filter(c => preResolutionHandUids.has(c.uid));
  const kept = p.hand.filter(c => !preResolutionHandUids.has(c.uid));
  p.discard.push(...toDiscard.map(c => ({ ...c })));
  p.hand = kept;
  events.push({ type: 'handDiscarded', player: side, count: toDiscard.length });
  p.dealtDamageLastTurn = p.dealtDamageThisTurn;
  p.dealtDamageThisTurn = false;
  beginTurn(state, otherPlayer(side), events);
}

/**
 * Preview a full End Turn for `side` on a clone (input never mutated): queue
 * resolution, hand discard, own status ticks and the opponent's turn-start
 * aside ticks. Used by the client HP/status forecast.
 */
export function previewEndTurnResolution(
  state: GameState,
  side: PlayerIndex,
): { state: GameState; events: GameEvent[] } {
  const draft = cloneState(state);
  const events: GameEvent[] = [];
  if (draft.status !== 'playing' || draft.planning || draft.active !== side) {
    return { state: draft, events };
  }
  resolveEndTurn(draft, side, events);
  return { state: draft, events };
}

/**
 * Apply one action to the game state. Pure: never mutates the input state.
 * Returns a fresh state plus the ordered events describing what changed.
 */
export function applyAction(prev: GameState, action: GameAction): ActionResult {
  const state = cloneState(prev);
  const events: GameEvent[] = [];

  switch (action.type) {
    case 'placeCard': {
      const result = reducePlaceCard(state, action.side, action.cardUid, events);
      if (!result.ok) return result;
      return { ok: true, state, events };
    }
    case 'unplaceCard': {
      const result = reduceUnplaceCard(state, action.side, action.cardUid, events);
      if (!result.ok) return result;
      return { ok: true, state, events };
    }

    case 'mulliganHand': {
      const result = reduceMulliganHand(state, action.side, action.cardUids, events);
      if (!result.ok) return result;
      return { ok: true, state, events };
    }
    case 'moveQueued': {
      const result = reduceMoveQueued(state, action.side, action.cardUid, action.toIndex, events);
      if (!result.ok) return result;
      return { ok: true, state, events };
    }
    case 'endTurn': {
      const side = action.side;
      if (state.status !== 'playing') return fail('GAME_OVER', 'The duel is already over.');
      if (state.planning) {
        if (state.ready[side]) return fail('NOT_ACTIVE', 'You have already locked in.');
        state.ready[side] = true;
        events.push({ type: 'playerReady', player: side });
        if (state.ready[0] && state.ready[1]) resolveFirstRound(state, events);
        return { ok: true, state, events };
      }
      if (state.active !== side) return fail('NOT_ACTIVE', 'It is not your turn.');
      resolveEndTurn(state, side, events);
      return { ok: true, state, events };
    }
    case 'surrender':
    case 'forfeit': {
      const side = action.side;
      if (state.status !== 'playing') return fail('GAME_OVER', 'The duel is already over.');
      const code = action.type === 'surrender' ? 'surrender' : 'forfeit';
      const reason: MatchEndReason = action.type === 'surrender' ? 'surrender' : 'forfeit';
      pushLog(state, { kind: 'system', code, actor: side });
      finishMatch(state, otherPlayer(side), reason, events);
      return { ok: true, state, events };
    }
    default: {
      const neverAction: never = action;
      return fail('BAD_ACTION', `Unknown action: ${String(neverAction)}`);
    }
  }
}
