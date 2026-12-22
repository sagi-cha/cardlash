import { describe, expect, it } from 'vitest';

import { MatchAnalytics, getAnalyticsMatchDetail, getAnalyticsSummary, insertAnalyticsDraftPick, insertAnalyticsMatch, listAnalyticsMatches } from '../server/analytics';
import { openDatabase } from '../server/db';
import { applyAction, createMatch } from '../shared/engine';
import type { CardId, GameEvent, GameState, PlayerIndex } from '../shared/types';

function deckOf(state: GameState, i: PlayerIndex): CardId[] {
  const p = state.players[i];
  return [...p.draw, ...p.hand, ...p.discard, ...p.queued].map(c => c.cardId);
}

/** Drive a real match through the engine, feeding every event to the collector. */
function simulate(seed: number, seatTypes: ['human' | 'guest' | 'bot', 'human' | 'guest' | 'bot'], maxActions = 400) {
  let state = createMatch({ seed, names: ['A', 'B'], firstRound: true, mode: 'duels' });
  const collector = new MatchAnalytics(
    {
      id: `m-${seed}`,
      mode: 'duels',
      ruleset: 'classic',
      seats: [
        { type: seatTypes[0], classId: null, deck: deckOf(state, 0) },
        { type: seatTypes[1], classId: null, deck: deckOf(state, 1) },
      ],
      draft: false,
      firstRound: true,
      startedAt: 1_000_000,
    },
    state,
  );
  let guard = 0;
  while (state.status === 'playing' && guard++ < maxActions) {
    if (state.planning) {
      let progressed = false;
      for (const side of [0, 1] as const) {
        if (state.ready[side]) continue;
        const r = applyAction(state, { type: 'endTurn', side });
        if (r.ok) {
          collector.ingest(r.events, 1_000_000 + guard);
          state = r.state;
          progressed = true;
        }
      }
      if (!progressed) break;
      continue;
    }
    const hand = state.players[state.active].hand;
    const card = hand[0];
    if (card) {
      const r = applyAction(state, { type: 'placeCard', side: state.active, cardUid: card.uid });
      if (r.ok) {
        collector.ingest(r.events, 1_000_000 + guard);
        state = r.state;
      }
    }
    const r = applyAction(state, { type: 'endTurn', side: state.active });
    if (r.ok) {
      collector.ingest(r.events, 1_000_000 + guard);
      state = r.state;
    }
  }
  const record = collector.finish({
    endedAt: 1_060_000,
    endReason: state.reason ?? 'hp',
    winnerSeat: state.winner,
    state,
  });
  return { record, state };
}

describe('anonymous analytics collector', () => {
  it('records plays, timeline and seat summaries for a human match', () => {
    const { record, state } = simulate(3, ['human', 'guest']);
    expect(record.mode).toBe('duels');
    expect(record.durationMs).toBe(60_000);
    expect(record.seatTypes).toEqual(['human', 'guest']);
    expect(record.plays.length).toBeGreaterThan(0);
    expect(record.plays.every(p => p.seat === 0 || p.seat === 1)).toBe(true);
    expect(record.timeline.length).toBeGreaterThan(record.plays.length);
    expect(record.timeline.some(t => t.kind === 'play')).toBe(true);
    expect(record.timeline.some(t => t.kind === 'start')).toBe(true);
    expect(record.timeline.some(t => t.kind === 'end')).toBe(true);
    expect(record.seats[0].cardsPlayed + record.seats[1].cardsPlayed).toBe(record.plays.length);
    expect(record.seats[0].deck.length + record.seats[1].deck.length).toBeGreaterThan(0);
    expect(record.winnerSeat).toBe(state.winner);
    expect(record.rounds).toBe(state.turn);
    expect(record.summary.statuses.strengthApplied).toBeGreaterThanOrEqual(0);
  });

  it('keeps only the human side out of bot matches', () => {
    const { record } = simulate(5, ['human', 'bot']);
    expect(record.plays.length).toBeGreaterThan(0);
    expect(record.plays.every(p => p.seat === 0)).toBe(true);
    expect(record.seats[1].type).toBe('bot');
    expect(record.seats[1].recorded).toBe(false);
    expect(record.seats[0].recorded).toBe(true);
    // Bot actions still appear in the timeline so a match can be inspected, marked as bot.
    const botEntries = record.timeline.filter(t => t.data.bot === true);
    expect(botEntries.length).toBeGreaterThan(0);
  });
});

describe('analytics aggregation', () => {
  it('aggregates cards, filters and draft picks', () => {
    const { db } = openDatabase(':memory:');
    const a = simulate(7, ['human', 'guest']);
    const b = simulate(9, ['human', 'bot']);
    insertAnalyticsMatch(db, a.record, '0.7.6');
    insertAnalyticsMatch(db, b.record, '0.7.7');
    insertAnalyticsDraftPick(db, { draftId: a.record.id, seat: 0, round: 1, offer: ['strike', 'defend', 'sunder'], picks: ['strike', 'defend'], atMs: 1_010_000 }, '0.7.6');

    const all = getAnalyticsSummary(db, {});
    expect(all.totals.matches).toBe(2);
    expect(all.totals.botMatches).toBe(1);
    const playedPlays = all.cards.reduce((s, c) => s + c.plays, 0);
    expect(playedPlays).toBe(a.record.plays.length + b.record.plays.length);
    const strike = all.cards.find(c => c.cardId === 'strike')!;
    expect(strike.copiesInDeck).toBeGreaterThan(0);
    expect(Array.isArray(strike.rounds)).toBe(true);
    expect(all.drafts.picks).toBe(2);
    const strikeDraft = all.drafts.cards.find(c => c.cardId === 'strike')!;
    expect(strikeDraft.offers).toBe(1);
    expect(strikeDraft.picks).toBe(1);
    expect(strikeDraft.pickRate).toBe(1);

    const onlyQuicks = getAnalyticsSummary(db, { mode: 'quicks' });
    expect(onlyQuicks.totals.matches).toBe(0);
    const onlyOld = getAnalyticsSummary(db, { version: '0.7.6' });
    expect(onlyOld.totals.matches).toBe(1);
    const future = getAnalyticsSummary(db, { from: 2_000_000 });
    expect(future.totals.matches).toBe(0);

    const list = listAnalyticsMatches(db, {}, { sort: 'duration', dir: 'asc' });
    expect(list.total).toBe(2);
    expect(list.matches[0]!.mode).toBe('duels');
    const filtered = listAnalyticsMatches(db, {}, { seat: 'bot' });
    expect(filtered.total).toBe(1);
    expect(filtered.matches[0]!.seatTypes).toContain('bot');

    const detail = getAnalyticsMatchDetail(db, a.record.id);
    expect(detail).not.toBeNull();
    expect(detail!.timeline.length).toBe(a.record.timeline.length);
    expect(detail!.match.seats).toHaveLength(2);
    expect(detail!.match.seats[1].recorded).toBe(true);
    expect(getAnalyticsMatchDetail(db, 'nope')).toBeNull();
  });

  it('produces no identifying columns in the stored rows', () => {
    const { db } = openDatabase(':memory:');
    const { record } = simulate(11, ['human', 'guest']);
    insertAnalyticsMatch(db, record, '0.7.6');
    for (const table of ['analytics_matches', 'analytics_plays', 'analytics_timeline', 'analytics_draft_picks']) {
      const cols = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
      const names = cols.map(c => c.name);
      for (const banned of ['user_id', 'name', 'email', 'ip', 'user']) {
        expect(names).not.toContain(banned);
      }
    }
    const row = db.prepare('SELECT * FROM analytics_matches WHERE id = ?').get(record.id) as Record<string, unknown>;
    const flat = JSON.stringify(row);
    expect(flat).not.toContain('@');
    expect(flat).not.toContain('Aeloria');
  });
});

describe('analytics edge cases', () => {
  it('excludes bot matches from the first-seat heuristic', () => {
    const { db } = openDatabase(':memory:');
    const bot = simulate(9, ['human', 'bot']);
    insertAnalyticsMatch(db, bot.record, '0.7.7');
    const summary = getAnalyticsSummary(db, {});
    expect(summary.totals.matches).toBe(1);
    expect(summary.totals.botMatches).toBe(1);
    expect(summary.totals.firstSeatWinRate).toBeNull();
  });

  it('survives corrupt JSON columns and invalid end reasons', () => {
    const { db } = openDatabase(':memory:');
    const { record } = simulate(11, ['human', 'guest']);
    insertAnalyticsMatch(db, record, '0.7.6');
    db.prepare("UPDATE analytics_matches SET seats = 'not json', seat_types = '{', summary = 'oops', end_reason = 'bogus' WHERE id = ?").run(record.id);
    db.prepare("INSERT INTO analytics_timeline (match_id, seq, round, seat, kind, card_id, data, at_ms) VALUES (?, 99999, 1, 0, 'x', NULL, 'not json', 0)").run(record.id);

    const summary = getAnalyticsSummary(db, {});
    expect(summary.totals.matches).toBe(1);
    expect(Number.isFinite(summary.totals.endReasons.hp)).toBe(true);
    expect(summary.totals.endReasons.hp + summary.totals.endReasons.surrender + summary.totals.endReasons.forfeit).toBe(0);

    const detail = getAnalyticsMatchDetail(db, record.id);
    expect(detail).not.toBeNull();
    // A corrupt timeline payload becomes an empty object instead of throwing.
    expect(detail!.timeline.at(-1)!.data).toEqual({});
  });

  it('records real event timestamps and marks a truncated timeline', () => {
    let state = createMatch({ seed: 17, names: ['A', 'B'], firstRound: true, mode: 'quicks' });
    const collector = new MatchAnalytics(
      {
        id: 'm-17',
        mode: 'quicks',
        ruleset: 'classic',
        seats: [
          { type: 'human', classId: null, deck: deckOf(state, 0) },
          { type: 'human', classId: null, deck: deckOf(state, 1) },
        ],
        draft: false,
        firstRound: true,
        startedAt: 1000,
      },
      state,
    );
    const r = applyAction(state, { type: 'endTurn', side: 0 });
    if (r.ok) {
      collector.ingest(r.events, 5000);
      state = r.state;
    }
    // Flood the timeline past its cap with cheap events.
    for (let i = 0; i < 6001; i++) collector.ingest([{ type: 'draw', player: 0, count: 1 }], 6000 + i);
    const record = collector.finish({ endedAt: 9000, endReason: 'surrender', winnerSeat: 1, state });
    expect(record.timeline.length).toBe(6000);
    expect(record.timelineTruncated).toBe(true);
    expect(record.timeline[0]!.atMs).toBe(1000);
    // Ingested events carry the timestamp they were fed, not Date.now().
    expect(record.timeline[1]!.atMs).toBe(6000);
    expect(record.timeline.some(t => t.atMs >= 6000 && t.atMs < 12001)).toBe(true);
    // The cap is a hard stop; the truncation flag is how consumers know the
    // end marker and later events were dropped.
    expect(record.timeline.at(-1)!.kind).toBe('draw');
    expect(record.endedAt).toBe(9000);
  });

  it('upserts duplicate draft picks instead of failing on the unique index', () => {
    const { db } = openDatabase(':memory:');
    const pick = { draftId: 'd-1', seat: 0, round: 1, offer: ['strike', 'defend'] as CardId[], picks: ['strike'] as CardId[], atMs: 1 };
    insertAnalyticsDraftPick(db, pick, '0.7.6');
    insertAnalyticsDraftPick(db, { ...pick, picks: ['defend'], atMs: 2 }, '0.7.6');
    const rows = db.prepare('SELECT picks, at_ms FROM analytics_draft_picks').all() as Array<{ picks: string; at_ms: number }>;
    expect(rows).toHaveLength(1);
    expect(JSON.parse(rows[0]!.picks)).toEqual(['defend']);
    expect(rows[0]!.at_ms).toBe(2);
  });
});

describe('analytics events sanitisation', () => {
  it('ignores events after finish and keeps timeline bounded', () => {
    let state = createMatch({ seed: 13, names: ['A', 'B'], firstRound: true, mode: 'quicks' });
    const collector = new MatchAnalytics(
      {
        id: 'm-13',
        mode: 'quicks',
        ruleset: 'classic',
        seats: [
          { type: 'human', classId: null, deck: deckOf(state, 0) },
          { type: 'human', classId: null, deck: deckOf(state, 1) },
        ],
        draft: false,
        firstRound: true,
        startedAt: 0,
      },
      state,
    );
    const r = applyAction(state, { type: 'endTurn', side: 0 });
    if (r.ok) {
      const events: GameEvent[] = r.events;
      collector.ingest(events, 1);
      state = r.state;
    }
    const record = collector.finish({ endedAt: 10, endReason: 'surrender', winnerSeat: 1, state });
    const before = record.timeline.length;
    collector.ingest([{ type: 'playerReady', player: 0 }], 2);
    // The late ingest is ignored; only the second finish marker is appended.
    expect(collector.finish({ endedAt: 20, endReason: 'surrender', winnerSeat: 1, state }).timeline.length).toBe(before + 1);
  });
});
