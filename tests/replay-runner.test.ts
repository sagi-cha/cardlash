import { describe, expect, it } from 'vitest';

import { CARDS } from '../shared/cards';
import type { ReplayActionEntry } from '../shared/competitive';
import { applyAction, createMatch } from '../shared/engine';
import { isGameAction, isReplayActionEntry, runReplay } from '../shared/replayRunner';
import type { GameAction, GameState } from '../shared/types';

function entry(seq: number, payload: unknown, kind = 'action'): ReplayActionEntry {
  return { seq, atMs: seq, seat: null, kind, payload };
}

function applyLive(state: GameState, action: GameAction): GameState {
  const result = applyAction(state, action);
  if (!result.ok) throw new Error(`illegal test action: ${result.message}`);
  return result.state;
}

/** A legal, useful action for the active seat: play an affordable card, else end the turn. */
function nextAction(state: GameState): GameAction {
  const side = state.active;
  const player = state.players[side];
  const card = player.hand.find(c => CARDS[c.cardId].cost <= player.energy);
  return card ? { type: 'placeCard', side, cardUid: card.uid } : { type: 'endTurn', side };
}

function freshMatch(): GameState {
  return createMatch({ seed: 4242, names: ['Alice', 'Bob'], mode: 'duels' });
}

describe('replay runner', () => {
  it('replays a live match action for action to the exact live state', () => {
    const initial = freshMatch();
    let live = initial;
    const entries: ReplayActionEntry[] = [];
    for (let i = 0; i < 10 && live.status === 'playing'; i++) {
      const action = nextAction(live);
      live = applyLive(live, action);
      entries.push(entry(i + 1, action));
      expect(runReplay(initial, entries)).toEqual(live);
    }
    expect(entries.length).toBeGreaterThan(3);
  });

  it('replays a multi-action commit (one bot turn) as one entry', () => {
    const initial = freshMatch();
    const side = initial.active;
    const card = initial.players[side].hand.find(c => CARDS[c.cardId].cost <= initial.players[side].energy);
    if (!card) throw new Error('expected an affordable opening card');
    const actions: GameAction[] = [
      { type: 'placeCard', side, cardUid: card.uid },
      { type: 'endTurn', side },
    ];
    let live = initial;
    for (const action of actions) live = applyLive(live, action);
    expect(runReplay(initial, [entry(1, actions)])).toEqual(live);
  });

  it('replays a chess-clock timeout as a decided match', () => {
    const initial = freshMatch();
    const loser = initial.active;
    const replayed = runReplay(initial, [entry(1, { loser }, 'timeout')]);
    expect(replayed.status).toBe('over');
    expect(replayed.reason).toBe('timeout');
    expect(replayed.winner).toBe(loser === 0 ? 1 : 0);
    expect(replayed.log[replayed.log.length - 1]).toEqual({
      kind: 'result',
      winner: loser === 0 ? 1 : 0,
      reason: 'timeout',
    });
  });

  it('skips unknown kinds, malformed payloads and illegal actions without throwing', () => {
    const initial = freshMatch();
    const other = initial.active === 0 ? 1 : 0;
    const replayed = runReplay(initial, [
      entry(1, ['draft', 'picks'], 'draftPick'),
      entry(2, { type: 'placeCard', side: 0 }),
      entry(3, 42),
      entry(4, [null, 'nope', { type: 'endTurn', side: other }]),
      entry(5, { loser: 7 }, 'timeout'),
      entry(6, null, 'action'),
    ]);
    expect(replayed).toEqual(initial);
  });

  it('never throws on an entry whose payload is a hostile object', () => {
    const initial = freshMatch();
    const hostile = {
      get type(): string {
        throw new Error('boom');
      },
    };
    expect(() => runReplay(initial, [entry(1, hostile)])).not.toThrow();
  });

  it('guards recorded actions and trail entries', () => {
    expect(isGameAction({ type: 'endTurn', side: 0 })).toBe(true);
    expect(isGameAction({ type: 'endTurn', side: 2 })).toBe(false);
    expect(isGameAction({ type: 'placeCard', side: 1 })).toBe(false);
    expect(isGameAction({ type: 'moveQueued', side: 0, cardUid: 'c1', toIndex: 1.5 })).toBe(false);
    expect(isReplayActionEntry({ seq: 1, atMs: 2, seat: null, kind: 'action', payload: null })).toBe(true);
    expect(isReplayActionEntry({ seq: 1, atMs: 2, seat: 3, kind: 'action', payload: null })).toBe(false);
    expect(isReplayActionEntry({ seq: 1, atMs: 2, seat: 0, kind: 'action' })).toBe(false);
  });
});
