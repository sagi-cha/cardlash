import { CARDS, HAND_SIZE, MAX_ENERGY, MAX_HP, STARTER_DECK, type CardContext, type DamageResult } from './cards';
import { shuffleWithRng } from './rng';
import type {
  ActionResult,
  CardInstance,
  GameAction,
  GameEvent,
  GameState,
  LogEntry,
  MatchEndReason,
  PlayerIndex,
  PlayerState,
  Ward,
} from './types';

const MAX_LOG_ENTRIES = 30;

export const otherPlayer = (side: PlayerIndex): PlayerIndex => (side === 0 ? 1 : 0);

function newPlayer(name: string): PlayerState {
  return {
    name,
    hp: MAX_HP,
    maxHp: MAX_HP,
    energy: MAX_ENERGY,
    maxEnergy: MAX_ENERGY,
    strength: 0,
    vuln: 0,
    hand: [],
    queued: [],
    asides: [],
    draw: [],
    discard: [],
    wards: [],
    turnPlays: [],
  };
}

function clonePlayer(p: PlayerState): PlayerState {
  return {
    ...p,
    hand: p.hand.map(c => ({ ...c })),
    queued: p.queued.map(c => ({ ...c })),
    asides: p.asides.map(a => ({ ...a })),
    draw: p.draw.map(c => ({ ...c })),
    discard: p.discard.map(c => ({ ...c })),
    wards: p.wards.map(w => ({ ...w })),
    turnPlays: p.turnPlays.slice(),
  };
}

function cloneState(s: GameState): GameState {
  return {
    ...s,
    players: [clonePlayer(s.players[0]), clonePlayer(s.players[1])],
    log: s.log.map(entry => ({ ...entry })),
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

/** Draw back up to a full hand. At turn start the hand is normally empty, so this draws 5. */
function drawToHandSize(state: GameState, player: PlayerIndex, events: GameEvent[]): void {
  const p = state.players[player];
  const missing = Math.max(0, HAND_SIZE - p.hand.length);
  if (missing > 0) drawCards(state, player, missing, events);
}

/** Build a fresh starter deck for one seat (consumes uids, then shuffles). */
function makeDeck(state: GameState): CardInstance[] {
  const cards: CardInstance[] = STARTER_DECK.map(cardId => ({ uid: `c${state.nextUid++}`, cardId }));
  return shufflePile(state, cards);
}

/**
 * Create a fresh match. Both players draw a 5-card opening hand; seat 0 takes the
 * first turn. Pure: the same config always produces the same state.
 */
export function createMatch(config: { seed: number; names: readonly [string, string] }): GameState {
  const seed = config.seed >>> 0;
  const state: GameState = {
    seed,
    rngState: seed,
    nextUid: 1,
    turn: 1,
    active: 0,
    status: 'playing',
    winner: null,
    reason: null,
    players: [newPlayer(config.names[0]), newPlayer(config.names[1])],
    log: [{ kind: 'system', code: 'start' }],
  };

  const ignore: GameEvent[] = [];
  for (const seat of [0, 1] as const) {
    state.players[seat].draw = makeDeck(state);
    drawCards(state, seat, HAND_SIZE, ignore);
  }
  return state;
}

function dealDamage(
  state: GameState,
  source: PlayerIndex,
  target: PlayerIndex,
  base: number,
  events: GameEvent[],
): DamageResult {
  const src = state.players[source];
  const t = state.players[target];
  const raw = base + src.strength;
  const amount = t.vuln > 0 ? Math.floor(raw * 1.5) : raw;

  let remaining = amount;
  let absorbed = 0;
  // Wards soak damage first, oldest first, mirroring one pooled Block total.
  while (t.wards.length > 0 && remaining > 0) {
    const ward = t.wards[0];
    const take = Math.min(ward.hp, remaining);
    const hpBefore = ward.hp;
    const hpAfter = hpBefore - take;
    remaining -= take;
    absorbed += take;
    const destroyed = hpAfter <= 0;
    events.push({
      type: 'wardHit',
      target,
      wardUid: ward.uid,
      cardId: ward.cardId,
      hpBefore,
      hpAfter,
      absorbed: take,
      destroyed,
    });
    if (destroyed) {
      t.wards.shift();
      // A shattered ward card goes to its owner's discard pile.
      t.discard.push({ uid: ward.uid, cardId: ward.cardId });
    } else {
      ward.hp = hpAfter;
    }
  }

  const hpLoss = Math.min(remaining, t.hp);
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
  return { amount, absorbed, hpLoss, lethal };
}

function finishMatch(state: GameState, winner: PlayerIndex, reason: MatchEndReason, events: GameEvent[]): void {
  if (state.status === 'over') return;
  state.status = 'over';
  state.winner = winner;
  state.reason = reason;
  events.push({ type: 'matchOver', winner, reason });
  pushLog(state, { kind: 'result', winner, reason });
}

/**
 * Venom asides sitting beside this player tick at their turn start, bypassing wards.
 * Each venom aside deals its amount once, counts down, and expires back to its owner's discard.
 * Returns true if a tick ended the match.
 */
function tickPoison(state: GameState, player: PlayerIndex, events: GameEvent[]): boolean {
  const p = state.players[player];
  for (const aside of [...p.asides]) {
    if (aside.cardId !== 'venom') continue;
    p.hp = Math.max(0, p.hp - aside.amount);
    aside.roundsLeft -= 1;
    const lethal = p.hp <= 0;
    events.push({
      type: 'poisonTicked',
      player,
      amount: aside.amount,
      roundsLeft: Math.max(0, aside.roundsLeft),
      hpAfter: p.hp,
      lethal,
    });
    if (aside.roundsLeft <= 0) {
      p.asides = p.asides.filter(a => a !== aside);
      state.players[aside.owner].discard.push({ uid: aside.uid, cardId: aside.cardId });
      events.push({ type: 'asideExpired', player, aside: { ...aside, roundsLeft: 0 } });
    }
    if (lethal) {
      finishMatch(state, otherPlayer(player), 'hp', events);
      return true;
    }
  }
  return false;
}

/** Regrowth asides heal their owner at the start of the owner's turn, then count down. */
function tickAsides(state: GameState, player: PlayerIndex, events: GameEvent[]): void {
  const p = state.players[player];
  for (const aside of [...p.asides]) {
    if (aside.cardId !== 'regrowth') continue;
    const healed = Math.min(aside.amount, p.maxHp - p.hp);
    p.hp += healed;
    aside.roundsLeft -= 1;
    events.push({ type: 'regrowthTicked', player, amount: healed, roundsLeft: Math.max(0, aside.roundsLeft), hpAfter: p.hp });
    if (aside.roundsLeft <= 0) {
      p.asides = p.asides.filter(a => a !== aside);
      // A spent aside card goes to its owner's discard pile.
      p.discard.push({ uid: aside.uid, cardId: aside.cardId });
      events.push({ type: 'asideExpired', player, aside: { ...aside, roundsLeft: 0 } });
    }
  }
}

/** Start `player`'s turn: expire old wards, tick poison/asides, refill energy, draw to a full hand. */
function beginTurn(state: GameState, player: PlayerIndex, events: GameEvent[]): void {
  // The duel round advances whenever seat 0 begins a turn again.
  if (player === 0) state.turn += 1;
  state.active = player;
  events.push({ type: 'turnStart', player, turn: state.turn });

  const p = state.players[player];
  if (p.wards.length > 0) {
    const expired: Ward[] = p.wards.map(w => ({ ...w }));
    // Block does not carry over: expired ward cards return to their owner's discard pile.
    p.discard.push(...p.wards.map(w => ({ uid: w.uid, cardId: w.cardId })));
    p.wards = [];
    events.push({ type: 'wardsExpired', player, wards: expired });
  }
  // Poison strikes before anything else can save the afflicted player this turn.
  if (tickPoison(state, player, events)) return;
  tickAsides(state, player, events);
  p.energy = p.maxEnergy;
  p.turnPlays = [];
  drawToHandSize(state, player, events);
}

type RuleErrorCode =
  | 'GAME_OVER'
  | 'NOT_ACTIVE'
  | 'CARD_NOT_IN_HAND'
  | 'CARD_NOT_IN_QUEUE'
  | 'NOT_ENOUGH_ENERGY'
  | 'BAD_ACTION';

function fail(code: RuleErrorCode, message: string): ActionResult {
  return { ok: false, code, message };
}

function guardActive(state: GameState, side: PlayerIndex): ActionResult | null {
  if (state.status !== 'playing') return fail('GAME_OVER', 'The duel is already over.');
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
  if (def.cost > p.energy) return fail('NOT_ENOUGH_ENERGY', 'Not enough energy.');
  p.hand = p.hand.filter(c => c.uid !== cardUid);
  p.energy -= def.cost;
  p.queued.push({ ...card });
  events.push({ type: 'cardQueued', player: side, card: { ...card } });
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
  p.energy += def.cost;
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

/** Resolve the front card of the mat queue (called on End Turn, in placement order). */
function resolveQueuedCard(state: GameState, side: PlayerIndex, events: GameEvent[]): void {
  const p = state.players[side];
  const card = p.queued.shift();
  if (!card) return;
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
    ward: Ward | null;
    wardAmount: number;
    strengthAmount: number;
    aside: { amount: number; rounds: number; onTarget: boolean } | null;
  } = { damage: null, vulnAmount: 0, ward: null, wardAmount: 0, strengthAmount: 0, aside: null };

  const ctx: CardContext = {
    self: side,
    target,
    dealDamage(amount: number): DamageResult {
      const res = dealDamage(state, side, target, amount, events);
      outcome.damage = res;
      return res;
    },
    leaveWard(amount: number): void {
      const ward: Ward = { uid: card.uid, cardId: card.cardId, hp: amount, maxHp: amount };
      state.players[side].wards.push(ward);
      outcome.ward = { ...ward };
      outcome.wardAmount = amount;
      events.push({ type: 'wardPlaced', player: side, ward: { ...ward } });
    },
    applyVulnerable(amount: number): void {
      const t = state.players[target];
      t.vuln += amount;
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
    gainStrength(amount: number): void {
      const s = state.players[side];
      s.strength += amount;
      outcome.strengthAmount = amount;
      events.push({ type: 'strengthGained', player: side, amount, strengthAfter: s.strength });
    },
    poisonAside(amount: number, rounds: number): void {
      // The venom card itself lives beside the victim until it expires.
      const aside = { uid: card.uid, cardId: card.cardId, owner: side, amount, roundsLeft: rounds };
      state.players[target].asides.push({ ...aside });
      outcome.aside = { amount, rounds, onTarget: true };
      events.push({ type: 'asidePlaced', player: target, source: side, aside: { ...aside } });
    },
    leaveAside(amount: number, rounds: number): void {
      const aside = { uid: card.uid, cardId: card.cardId, owner: side, amount, roundsLeft: rounds };
      state.players[side].asides.push({ ...aside });
      outcome.aside = { amount, rounds, onTarget: false };
      events.push({ type: 'asidePlaced', player: side, source: side, aside: { ...aside } });
    },
  };

  def.play(ctx);

  // Defense cards live on as wards and aside cards live on beside their owner (their card
  // instance returns to discard when the ward/aside leaves play). Every other resolved card
  // is spent to its owner's discard pile now.
  if (!outcome.ward && !outcome.aside) {
    p.discard.push({ uid: card.uid, cardId: card.cardId });
  }

  if (def.type === 'attack') {
    pushLog(state, {
      kind: 'attack',
      actor: side,
      cardId: def.id,
      damage: outcome.damage ? outcome.damage.amount : 0,
      vuln: outcome.vulnAmount > 0 ? outcome.vulnAmount : null,
    });
  } else if (outcome.ward) {
    pushLog(state, { kind: 'skill', actor: side, cardId: def.id, ward: outcome.wardAmount });
  } else if (outcome.strengthAmount > 0) {
    pushLog(state, { kind: 'power', actor: side, cardId: def.id, strength: outcome.strengthAmount });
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

  if (state.players[target].hp <= 0) {
    finishMatch(state, side, 'hp', events);
  }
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
    case 'moveQueued': {
      const result = reduceMoveQueued(state, action.side, action.cardUid, action.toIndex, events);
      if (!result.ok) return result;
      return { ok: true, state, events };
    }
    case 'endTurn': {
      const side = action.side;
      if (state.status !== 'playing') return fail('GAME_OVER', 'The duel is already over.');
      if (state.active !== side) return fail('NOT_ACTIVE', 'It is not your turn.');
      // Resolve every queued card in placement order before the turn passes.
      while (state.players[side].queued.length > 0 && state.status === 'playing') {
        resolveQueuedCard(state, side, events);
      }
      if (state.status !== 'playing') return { ok: true, state, events };
      const p = state.players[side];
      // Discard whatever is left in hand.
      const count = p.hand.length;
      p.discard.push(...p.hand.map(c => ({ ...c })));
      p.hand = [];
      events.push({ type: 'handDiscarded', player: side, count });
      // Vulnerable ticks down at the end of the afflicted player's own turn.
      if (p.vuln > 0) {
        const from = p.vuln;
        p.vuln = Math.max(0, from - 1);
        events.push({ type: 'vulnTicked', player: side, from, to: p.vuln });
      }
      beginTurn(state, otherPlayer(side), events);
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
