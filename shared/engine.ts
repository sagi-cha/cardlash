import { CARDS, HAND_SIZE, MAX_ENERGY, MAX_HP, MAX_MULLIGANS_PER_MATCH, STARTER_DECK, type CardContext, type DamageResult } from './cards';
import { shuffleWithRng } from './rng';
import type {
  ActionResult,
  Aside,
  AsideKind,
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
    bonusEnergy: 0,
    strength: 0,
    vuln: 0,
    weak: 0,
    lastAside: null,
    hand: [],
    queued: [],
    asides: [],
    draw: [],
    discard: [],
    wards: [],
    turnPlays: [],
    mulligansLeft: MAX_MULLIGANS_PER_MATCH,
  };
}

function clonePlayer(p: PlayerState): PlayerState {
  return {
    ...p,
    bonusEnergy: p.bonusEnergy,
    hand: p.hand.map(c => ({ ...c })),
    queued: p.queued.map(c => ({ ...c })),
    asides: p.asides.map(a => ({ ...a })),
    draw: p.draw.map(c => ({ ...c })),
    discard: p.discard.map(c => ({ ...c })),
    wards: p.wards.map(w => ({ ...w })),
    turnPlays: p.turnPlays.slice(),
    lastAside: p.lastAside ? { ...p.lastAside } : null,
  };
}

function cloneState(s: GameState): GameState {
  return {
    ...s,
    ready: [s.ready[0], s.ready[1]],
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

/** Draw back up to a full hand. At turn start the hand is normally empty, so this draws HAND_SIZE. */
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
 * Create a fresh match. Both players draw a HAND_SIZE opening hand; seat 0 takes the
 * first turn. Pure: the same config always produces the same state.
 */
export function createMatch(config: { seed: number; names: readonly [string, string]; firstRound?: boolean }): GameState {
  const seed = config.seed >>> 0;
  const state: GameState = {
    seed,
    rngState: seed,
    nextUid: 1,
    turn: 1,
    active: 0,
    planning: config.firstRound ?? false,
    ready: [false, false],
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
  let raw = base + src.strength;
  // Weak attackers deal half damage (floor), before Vulnerable multiplier.
  if (src.weak > 0 && raw > 0) raw = Math.floor(raw / 2);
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
  // Thornbond: if wards absorbed any of this hit, the attacker takes thorn damage (bypasses wards).
  if (absorbed > 0 && !lethal && state.status === 'playing') {
    const thorns = t.asides.filter(a => a.kind === 'thornsSelf');
    for (const thorn of thorns) {
      const foe = state.players[source];
      foe.hp = Math.max(0, foe.hp - thorn.amount);
      events.push({ type: 'selfDamaged', player: source, amount: thorn.amount, hpAfter: foe.hp, lethal: foe.hp <= 0 });
      if (foe.hp <= 0) { finishMatch(state, target, 'hp', events); break; }
    }
  }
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

function expireAside(state: GameState, holder: PlayerIndex, aside: Aside, events: GameEvent[]): void {
  state.players[holder].asides = state.players[holder].asides.filter(a => a !== aside);
  state.players[aside.owner].discard.push({ uid: aside.uid, cardId: aside.cardId });
  events.push({ type: 'asideExpired', player: holder, aside: { ...aside, roundsLeft: 0 } });
}

/** Tick beside-player asides at turn start: poison/curse damage first, then heals/buffs. */
function tickAsidesFor(state: GameState, player: PlayerIndex, events: GameEvent[]): boolean {
  const p = state.players[player];
  const rank = (k: AsideKind): number => (k === 'poisonTarget' || k === 'curseTarget' || k === 'curseSelf' ? 0 : 1);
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
      if (aside.roundsLeft <= 0) expireAside(state, player, aside, events);
      continue;
    }
    if (kind === 'strengthSelf') {
      p.strength += aside.amount;
      events.push({ type: 'strengthGained', player, amount: aside.amount, strengthAfter: p.strength });
      events.push({ type: 'asideTicked', player, kind, amount: aside.amount, roundsLeft, hpAfter: p.hp, lethal: false });
      if (aside.roundsLeft <= 0) expireAside(state, player, aside, events);
      continue;
    }
    events.push({ type: 'asideTicked', player, kind, amount: aside.amount, roundsLeft, hpAfter: p.hp, lethal: false });
    if (aside.roundsLeft <= 0) expireAside(state, player, aside, events);
  }
  return false;
}

/** Start `player`'s turn: tick poison/asides, refill energy, draw to a full hand. Wards persist until destroyed. */
function beginTurn(state: GameState, player: PlayerIndex, events: GameEvent[]): void {
  // The duel round advances whenever seat 0 begins a turn again.
  if (player === 0) state.turn += 1;
  state.active = player;
  events.push({ type: 'turnStart', player, turn: state.turn });

  const p = state.players[player];
  // Count Ember Curse before ticking: the final tick still grants its energy this turn.
  const curseBonus = p.asides.filter(a => a.kind === 'curseSelf').length;
  // Wards are physical cards on the table: they stay until destroyed, never expire.
  // Poison/curse strikes before anything else can save the afflicted player this turn.
  if (tickAsidesFor(state, player, events)) return;
  const bonus = p.bonusEnergy + curseBonus;
  p.energy = p.maxEnergy + bonus;
  p.bonusEnergy = 0;
  if (bonus > 0) {
    events.push({ type: 'energyGained', player, amount: bonus, energyAfter: p.energy });
  }
  p.turnPlays = [];
  drawToHandSize(state, player, events);
}

type RuleErrorCode =
  | 'GAME_OVER'
  | 'NOT_ACTIVE'
  | 'CARD_NOT_IN_HAND'
  | 'CARD_NOT_IN_QUEUE'
  | 'NOT_ENOUGH_ENERGY'
  | 'NO_MULLIGANS_LEFT'
  | 'BAD_ACTION';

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
  if (def.cost > p.energy) return fail('NOT_ENOUGH_ENERGY', 'Not enough energy.');
  p.hand = p.hand.filter(c => c.uid !== cardUid);
  p.energy -= def.cost;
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
): Aside {
  const aside: Aside = { uid: cardUid, cardId, owner, kind, amount, roundsLeft: rounds };
  state.players[holder].asides.push({ ...aside });
  state.players[owner].lastAside = { kind, amount, rounds, onTarget: holder !== owner };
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
    aside: { amount: number; rounds: number; onTarget: boolean } | null;
  } = { damage: null, vulnAmount: 0, weakAmount: 0, ward: null, wardAmount: 0, strengthAmount: 0, healed: 0, drawn: 0, stolen: 0, aside: null };

  const ctx: CardContext = {
    self: side,
    target,
    get selfHp() { return state.players[side].hp; },
    get targetHp() { return state.players[target].hp; },
    get targetVuln() { return state.players[target].vuln; },
    get targetWardCount() { return state.players[target].wards.length; },
    get selfWardCount() { return state.players[side].wards.length; },
    get cardsPlayedThisTurn() { return state.players[side].turnPlays.length; },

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

    applyWeak(amount: number): void {
      const t = state.players[target];
      t.weak += amount;
      outcome.weakAmount = amount;
      events.push({ type: 'weakApplied', source: side, target, amount, weakAfter: t.weak });
    },

    applyVulnerableToSelf(amount: number): void {
      const s = state.players[side];
      s.vuln += amount;
      events.push({ type: 'vulnApplied', source: side, target: side, amount, vulnAfter: s.vuln, absorbed: 0 });
    },

    removeVulnerable(): void {
      const s = state.players[side];
      const removed = s.vuln;
      s.vuln = 0;
      if (removed > 0) events.push({ type: 'vulnRemoved', player: side, amount: removed });
    },

    gainStrength(amount: number): void {
      const s = state.players[side];
      s.strength += amount;
      outcome.strengthAmount = amount;
      events.push({ type: 'strengthGained', player: side, amount, strengthAfter: s.strength });
    },

    healSelf(amount: number): number {
      const s = state.players[side];
      const healed = Math.min(amount, s.maxHp - s.hp);
      s.hp += healed;
      outcome.healed += healed;
      events.push({ type: 'healed', player: side, amount: healed, hpAfter: s.hp });
      return healed;
    },

    healTarget(amount: number): number {
      const t = state.players[target];
      const healed = Math.min(amount, t.maxHp - t.hp);
      t.hp += healed;
      events.push({ type: 'healed', player: target, amount: healed, hpAfter: t.hp });
      return healed;
    },

    loseHpSelf(amount: number): DamageResult {
      const s = state.players[side];
      const loss = Math.min(amount, s.hp);
      s.hp -= loss;
      const lethal = s.hp <= 0;
      events.push({ type: 'selfDamaged', player: side, amount: loss, hpAfter: s.hp, lethal });
      outcome.damage = { amount: loss, absorbed: 0, hpLoss: loss, lethal };
      return outcome.damage;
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

    shatterOldestWard(): number {
      const t = state.players[target];
      const ward = t.wards.shift();
      if (!ward) return 0;
      t.discard.push({ uid: ward.uid, cardId: ward.cardId });
      events.push({ type: 'wardShattered', target, ward: { ...ward } });
      outcome.stolen = ward.hp;
      return ward.hp;
    },

    stealOldestWard(): number {
      const t = state.players[target];
      const ward = t.wards.shift();
      if (!ward) return 0;
      const mine: Ward = { ...ward };
      state.players[side].wards.push(mine);
      outcome.stolen = ward.hp;
      outcome.ward = { ...mine };
      outcome.wardAmount = ward.hp;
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
      };
      s.wards.push(copy);
      outcome.ward = { ...copy };
      outcome.wardAmount = copy.hp;
      events.push({ type: 'wardPlaced', player: side, ward: { ...copy } });
      return copy.hp;
    },

    poisonAside(amount: number, rounds: number, kind: AsideKind = 'poisonTarget'): void {
      // True aside cards (Venom) BECOME the aside and keep card.uid. Attack
      // cards (Venomstrike) spend to discard after resolving, so their poison
      // aside is a copy effect and needs a fresh uid to avoid duplicating it.
      placeAside(state, target, def.type === 'aside' ? card.uid : `c${state.nextUid++}`, card.cardId, side, amount, rounds, kind, events);
      outcome.aside = { amount, rounds, onTarget: true };
    },

    leaveAside(amount: number, rounds: number, kind: AsideKind = 'healSelf'): void {
      placeAside(state, side, card.uid, card.cardId, side, amount, rounds, kind, events);
      outcome.aside = { amount, rounds, onTarget: false };
    },

    leaveAsideOnTarget(amount: number, rounds: number, kind: AsideKind): void {
      placeAside(state, target, `c${state.nextUid++}`, card.cardId, side, amount, rounds, kind, events);
      outcome.aside = { amount, rounds, onTarget: true };
    },

    echoLastAside(): boolean {
      const last = state.players[side].lastAside;
      if (!last) return false;
      const holder = last.onTarget ? target : side;
      placeAside(state, holder, `c${state.nextUid++}`, card.cardId, side, last.amount, last.rounds, last.kind, events);
      outcome.aside = { amount: last.amount, rounds: last.rounds, onTarget: last.onTarget };
      return true;
    },
  };

  def.play(ctx);

  // Ward cards (Defend & kin, Pilfer, Mirror copies) live on as wards; aside cards live beside
  // their holder. Every other resolved card is spent to its owner's discard now.
  // Note: outcome.ward is set by leaveWard/steal/duplicate; outcome.aside by aside placements.
  // A card that both wards and does more (Hearthfire) still lives on as its ward.
  // Attack cards that also place an aside (Venomstrike, Doomstrike) still spend
  // to discard — their aside is a copy effect with a fresh uid.
  if (def.type === 'aside' && outcome.aside) {
    // stays as aside; do not discard
  } else if (outcome.ward) {
    // stays as ward; do not discard
  } else {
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
  } else if (outcome.ward || outcome.healed > 0 || outcome.drawn > 0 || outcome.stolen > 0 || outcome.weakAmount > 0) {
    pushLog(state, {
      kind: 'skill',
      actor: side,
      cardId: def.id,
      ward: outcome.wardAmount,
      ...(outcome.healed > 0 ? { healed: outcome.healed } : {}),
      ...(outcome.drawn > 0 ? { drawn: outcome.drawn } : {}),
      ...(outcome.stolen > 0 ? { stolen: outcome.stolen } : {}),
    });
  } else if (outcome.strengthAmount > 0) {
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

  if (state.players[target].hp <= 0 && state.status === 'playing') {
    finishMatch(state, side, 'hp', events);
  }
  if (state.players[side].hp <= 0 && state.status === 'playing') {
    finishMatch(state, target, 'hp', events);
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

/**
 * Resolve the simultaneous first round: both players have locked in their
 * queues, so reveal and resolve one card at a time, alternating seats starting
 * with seat 0. Then discard both pre-resolution hands, tick statuses, and start
 * normal turn 2 with seat 0.
 */
function resolveFirstRound(state: GameState, events: GameEvent[]): void {
  const preHands: [Set<string>, Set<string>] = [
    new Set(state.players[0].hand.map(c => c.uid)),
    new Set(state.players[1].hand.map(c => c.uid)),
  ];
  state.planning = false;
  state.ready = [false, false];

  while (
    state.status === 'playing' &&
    (state.players[0].queued.length > 0 || state.players[1].queued.length > 0)
  ) {
    for (const side of [0, 1] as const) {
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
    if (p.vuln > 0) {
      const from = p.vuln;
      p.vuln = Math.max(0, from - 1);
      events.push({ type: 'vulnTicked', player: side, from, to: p.vuln });
    }
    if (p.weak > 0) {
      const from = p.weak;
      p.weak = Math.max(0, from - 1);
      events.push({ type: 'weakTicked', player: side, from, to: p.weak });
    }
  }

  beginTurn(state, 0, events);
}

/** Resolve one normal End Turn on a draft state: queue, hand discard, status ticks, then the opponent's turn start. */
function resolveEndTurn(state: GameState, side: PlayerIndex, events: GameEvent[]): void {
  // Cards drawn during resolution stay in hand; only pre-resolution hand cards discard.
  const preResolutionHandUids = new Set(state.players[side].hand.map(c => c.uid));
  // Resolve every queued card in placement order before the turn passes.
  resolveQueue(state, side, events);
  if (state.status !== 'playing') return;
  const p = state.players[side];
  const toDiscard = p.hand.filter(c => preResolutionHandUids.has(c.uid));
  const kept = p.hand.filter(c => !preResolutionHandUids.has(c.uid));
  p.discard.push(...toDiscard.map(c => ({ ...c })));
  p.hand = kept;
  events.push({ type: 'handDiscarded', player: side, count: toDiscard.length });
  // Vulnerable ticks down at the end of the afflicted player's own turn.
  if (p.vuln > 0) {
    const from = p.vuln;
    p.vuln = Math.max(0, from - 1);
    events.push({ type: 'vulnTicked', player: side, from, to: p.vuln });
  }
  if (p.weak > 0) {
    const from = p.weak;
    p.weak = Math.max(0, from - 1);
    events.push({ type: 'weakTicked', player: side, from, to: p.weak });
  }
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
