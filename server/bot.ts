import type { DatabaseSync } from 'node:sqlite';

import { CARDS, MAX_HP } from '../shared/cards';
import { applyAction, previewQueueResolution } from '../shared/engine';
import type { GameEvent, GameState, PlayerIndex } from '../shared/types';

export const BOT_USER_ID = 'bot-cardlash';
export const BOT_NAME = 'Cardlash Bot';

/** Create the bot's user row once auth tables exist. */
export function ensureBotUser(db: DatabaseSync): void {
  const now = new Date().toISOString();
  db.prepare(
    `INSERT OR IGNORE INTO user (id, name, email, emailVerified, image, createdAt, updatedAt)
     VALUES (?, ?, ?, 1, NULL, ?, ?)`,
  ).run(BOT_USER_ID, BOT_NAME, 'bot@cardlash.invalid', now, now);
}

function scoreState(state: GameState, side: PlayerIndex): number {
  const me = state.players[side];
  const foe = state.players[side === 0 ? 1 : 0];
  const myWards = me.wards.reduce((sum, ward) => sum + ward.hp, 0);
  const foeWards = foe.wards.reduce((sum, ward) => sum + ward.hp, 0);
  const myDebuffs = me.asides.filter(a => a.kind === 'poisonTarget' || a.kind === 'curseTarget').length;
  const foeDebuffs = foe.asides.filter(a => a.kind === 'poisonTarget' || a.kind === 'curseTarget').length;
  const myBuffs = me.asides.filter(a => a.kind === 'healSelf' || a.kind === 'strengthSelf' || a.kind === 'thornsSelf').length;

  return (
    (MAX_HP - foe.hp) * 1.0 +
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
    myBuffs * 0.4 -
    myDebuffs * 0.5 +
    foeDebuffs * 0.5
  );
}

/**
 * Greedy one-step bot: repeatedly play the affordable card whose simulated
 * queue resolution gives the best board score. Stops when no card improves
 * the score or the opponent is already dead in the preview.
 */
export function botPlan(state: GameState, side: PlayerIndex): { state: GameState; events: GameEvent[] } {
  let current = state;
  const events: GameEvent[] = [];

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
    const res = applyAction(current, { type: 'placeCard', side, cardUid: bestUid });
    if (!res.ok) break;
    current = res.state;
    events.push(...res.events);

    if (previewQueueResolution(current, side).state.status === 'over') break;
  }

  return { state: current, events };
}
