import type { DatabaseSync } from 'node:sqlite';

import { CARDS } from '../shared/cards';
import { applyAction, previewQueueResolution } from '../shared/engine';
import type { BotDifficulty } from '../shared/protocol';
import { shuffleWithRng } from '../shared/rng';
import type { GameAction, GameEvent, GameState, PlayerIndex } from '../shared/types';

export const BOT_USER_ID = 'bot-cardlash';
export const BOT_NAME = 'Cardlash Bot';
export const BOT_EASY_USER_ID = 'bot-cardlash-easy';
export const BOT_EASY_NAME = 'Cardlash Easy Bot';

export interface BotProfile {
  userId: string;
  name: string;
  email: string;
}

const BOT_PROFILES: Record<BotDifficulty, BotProfile> = {
  hard: { userId: BOT_USER_ID, name: BOT_NAME, email: 'bot@cardlash.invalid' },
  easy: { userId: BOT_EASY_USER_ID, name: BOT_EASY_NAME, email: 'bot-easy@cardlash.invalid' },
};

const BOT_USER_IDS: readonly string[] = [BOT_USER_ID, BOT_EASY_USER_ID];

export function isBotUserId(userId: string): boolean {
  return BOT_USER_IDS.includes(userId);
}

export function botProfile(difficulty: BotDifficulty): BotProfile {
  return BOT_PROFILES[difficulty];
}

/** Create both bot user rows once auth tables exist. */
export function ensureBotUser(db: DatabaseSync): void {
  const now = new Date().toISOString();
  const insert = db.prepare(
    `INSERT OR IGNORE INTO user (id, name, email, emailVerified, image, createdAt, updatedAt)
     VALUES (?, ?, ?, 1, NULL, ?, ?)`,
  );
  for (const profile of Object.values(BOT_PROFILES)) {
    insert.run(profile.userId, profile.name, profile.email, now, now);
  }
}

function scoreState(state: GameState, side: PlayerIndex): number {
  const me = state.players[side];
  const foe = state.players[side === 0 ? 1 : 0];
  const myWards = me.wards.reduce((sum, ward) => sum + ward.hp, 0);
  const foeWards = foe.wards.reduce((sum, ward) => sum + ward.hp, 0);
  const myDebuffs = me.asides.filter(a => a.kind === 'poisonTarget' || a.kind === 'curseTarget' || a.kind === 'weakHolder').length;
  const foeDebuffs = foe.asides.filter(a => a.kind === 'poisonTarget' || a.kind === 'curseTarget' || a.kind === 'weakHolder').length;
  const myBuffs = me.asides.filter(a =>
    a.kind === 'healSelf' || a.kind === 'strengthSelf' || a.kind === 'thornsSelf' ||
    a.kind === 'energySelf' || a.kind === 'wardSelf' || a.kind === 'vulnTarget' || a.kind === 'bombTarget'
  ).length;

  return (
    (me.maxHp - foe.hp) * 1.0 +
    me.hp * 0.8 +
    myWards * 0.6 -
    foeWards * 0.4 +
    me.strength * 1.5 -
    foe.strength * 1.0 +
    foe.weak * 0.8 +
    foe.vuln * 0.8 -
    me.weak * 0.6 -
    me.vuln * 0.6 +
    me.energy * 1.5 +
    me.bonusEnergy * 1.0 +
    me.hand.length * 0.3 +
    me.nextAttackBonus * 0.7 +
    me.bloodPact * 1.2 +
    me.bulwark * 1.0 +
    me.ironSkin * 1.0 +
    myBuffs * 0.4 -
    myDebuffs * 0.5 +
    foeDebuffs * 0.5
  );
}

/**
 * Easy bot: deterministic seeded-random hand order with no scoring or
 * lookahead. It places cards in that order while it can afford them, so it
 * often wastes energy or plays into a worse line than the greedy hard bot.
 */
function easyBotPlan(state: GameState, side: PlayerIndex): BotPlan {
  let current = state;
  const events: GameEvent[] = [];
  const actions: GameAction[] = [];
  const seed =
    (state.rngState ^ Math.imul(state.turn, 0x9e3779b1) ^ Math.imul(side + 1, 0x85ebca6b)) >>> 0;
  const order = shuffleWithRng(state.players[side].hand, seed).items;
  for (const card of order) {
    if (current.status !== 'playing') break;
    if (CARDS[card.cardId].cost > current.players[side].energy) continue;
    const action: GameAction = { type: 'placeCard', side, cardUid: card.uid };
    const res = applyAction(current, action);
    if (!res.ok) continue;
    current = res.state;
    events.push(...res.events);
    actions.push(action);
  }
  return { state: current, events, actions };
}

/**
 * Greedy one-step bot (hard): repeatedly play the affordable card whose
 * simulated queue resolution gives the best board score. Stops when no card
 * improves the score or the opponent is already dead in the preview.
 * The easy difficulty instead uses a deterministic random affordable order.
 */
export interface BotPlan {
  state: GameState;
  events: GameEvent[];
  /** Engine actions applied, in order (the exact replay log). */
  actions: GameAction[];
}

export function botPlan(
  state: GameState,
  side: PlayerIndex,
  difficulty: BotDifficulty = 'hard',
): BotPlan {
  if (difficulty === 'easy') return easyBotPlan(state, side);

  let current = state;
  const events: GameEvent[] = [];
  const actions: GameAction[] = [];

  for (let step = 0; step < 20; step++) {
    if (current.status !== 'playing') break;
    const p = current.players[side];
    const affordable = p.hand.filter(card => CARDS[card.cardId].cost <= p.energy);
    if (affordable.length === 0) break;

    const baseline = scoreState(previewQueueResolution(current, side).state, side);
    let bestUid: string | null = null;
    let bestScore = baseline;

    for (const card of affordable) {
      const res = applyAction(current, { type: 'placeCard', side, cardUid: card.uid });
      if (!res.ok) continue;
      const preview = previewQueueResolution(res.state, side);
      const score = scoreState(preview.state, side);
      if (score > bestScore + 0.001) {
        bestScore = score;
        bestUid = card.uid;
      }
    }

    if (!bestUid) break;
    const action: GameAction = { type: 'placeCard', side, cardUid: bestUid };
    const res = applyAction(current, action);
    if (!res.ok) break;
    current = res.state;
    events.push(...res.events);
    actions.push(action);

    if (previewQueueResolution(current, side).state.status === 'over') break;
  }

  return { state: current, events, actions };
}
