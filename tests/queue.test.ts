import { describe, expect, it } from 'vitest';
import {
  MatchQueue,
  RANKED_CLOCK_SECONDS,
  canWiden,
  isQueueMode,
  isTimedClock,
  parseQueueModes,
  ratingBand,
  type QueueEntry,
} from '../server/queue';

let seq = 0;

function entry(overrides: Partial<QueueEntry<string>> = {}): QueueEntry<string> {
  seq += 1;
  return {
    conn: `conn-${seq}`,
    userId: `user-${seq}`,
    name: `Player ${seq}`,
    classId: null,
    modes: ['duels'],
    widen: false,
    clock: null,
    rating: null,
    joinedAt: 0,
    ...overrides,
  };
}

describe('queueJoin validation', () => {
  it('accepts distinct unranked modes and ranked alone', () => {
    expect(parseQueueModes(['quicks'])).toEqual(['quicks']);
    expect(parseQueueModes(['quicks', 'timed', 'drafts'])).toEqual(['quicks', 'timed', 'drafts']);
    expect(parseQueueModes(['ranked'])).toEqual(['ranked']);
  });

  it('rejects empty, duplicate, unknown and mixed ranked modes', () => {
    expect(parseQueueModes([])).toBeNull();
    expect(parseQueueModes(['duels', 'duels'])).toBeNull();
    expect(parseQueueModes(['duels', 'arena'])).toBeNull();
    expect(parseQueueModes(['ranked', 'duels'])).toBeNull();
    expect(parseQueueModes('duels')).toBeNull();
    expect(parseQueueModes(['quicks', 'duels', 'drafts', 'timed', 'ranked'])).toBeNull();
  });

  it('bounds the clock choices', () => {
    expect(isTimedClock(300)).toBe(true);
    expect(isTimedClock(1440)).toBe(true);
    expect(isTimedClock(1800)).toBe(false);
    expect(isTimedClock('300')).toBe(false);
  });

  it('knows the queue modes', () => {
    expect(isQueueMode('timed')).toBe(true);
    expect(isQueueMode('ranked')).toBe(true);
    expect(isQueueMode('arena')).toBe(false);
  });
});

describe('match queue', () => {
  it('keeps one entry per account and returns the replaced one', () => {
    const queue = new MatchQueue<string>();
    const first = entry({ userId: 'alice', conn: 'tab-1' });
    const second = entry({ userId: 'alice', conn: 'tab-2' });
    expect(queue.join(first)).toBeNull();
    expect(queue.join(second)).toBe(first);
    expect(queue.size).toBe(1);
    expect(queue.entryForConn('tab-2')?.conn).toBe('tab-2');
    expect(queue.isUserQueued('alice')).toBe(true);
  });

  it('updates a repeat join in place and keeps the elapsed time', () => {
    const queue = new MatchQueue<string>();
    queue.join(entry({ userId: 'alice', conn: 'tab', joinedAt: 1_000 }));
    expect(queue.join(entry({ userId: 'alice', conn: 'tab', widen: true, joinedAt: 9_000 }))).toBeNull();
    const current = queue.entryForConn('tab');
    expect(current?.widen).toBe(true);
    expect(current?.joinedAt).toBe(1_000);
  });

  it('counts each entry once in the total but in every selected mode', () => {
    const queue = new MatchQueue<string>();
    queue.join(entry({ modes: ['quicks', 'duels'] }));
    queue.join(entry({ modes: ['duels'] }));
    expect(queue.size).toBe(2);
    expect(queue.counts()).toEqual({ quicks: 1, duels: 2, drafts: 0, timed: 0, ranked: 0 });
  });

  it('counts entries that share any selected mode', () => {
    const queue = new MatchQueue<string>();
    const a = entry({ modes: ['quicks', 'timed'] });
    queue.join(a);
    queue.join(entry({ modes: ['timed'] }));
    queue.join(entry({ modes: ['duels'] }));
    expect(queue.matchingCount(a)).toBe(1);
  });

  it('pairs the oldest entry with the next compatible one', () => {
    const queue = new MatchQueue<string>();
    const a = entry({ modes: ['quicks'] });
    const b = entry({ modes: ['duels'] });
    const c = entry({ modes: ['quicks', 'drafts'] });
    queue.join(a);
    queue.join(b);
    queue.join(c);
    const pair = queue.tryMatch(0, () => 0);
    expect(pair?.a).toBe(a);
    expect(pair?.b).toBe(c);
    expect(pair?.mode).toBe('quicks');
    expect(queue.size).toBe(1);
    expect(queue.all()[0]).toBe(b);
  });

  it('does not pair disjoint modes', () => {
    const queue = new MatchQueue<string>();
    queue.join(entry({ modes: ['quicks'] }));
    queue.join(entry({ modes: ['duels'] }));
    expect(queue.tryMatch(0)).toBeNull();
    expect(queue.size).toBe(2);
  });

  it('picks a random shared mode when several are possible', () => {
    const first = new MatchQueue<string>();
    first.join(entry({ modes: ['quicks', 'duels'] }));
    first.join(entry({ modes: ['quicks', 'duels'] }));
    expect(first.tryMatch(0, () => 0)?.mode).toBe('quicks');

    const last = new MatchQueue<string>();
    last.join(entry({ modes: ['quicks', 'duels'] }));
    last.join(entry({ modes: ['quicks', 'duels'] }));
    expect(last.tryMatch(0, () => 0.99)?.mode).toBe('duels');
  });

  it('widens the ranked band every 30s up to the cap', () => {
    const fresh = entry({ modes: ['ranked'], rating: 1000 });
    expect(ratingBand(fresh, 0)).toBe(100);
    expect(ratingBand(fresh, 29_999)).toBe(100);
    expect(ratingBand(fresh, 30_000)).toBe(200);
    expect(ratingBand(fresh, 10 * 60_000)).toBe(600);
    expect(ratingBand(entry({ modes: ['ranked'], widen: true }), 0)).toBe(Number.POSITIVE_INFINITY);
  });

  it('holds ranked pairs outside the band until it widens', () => {
    const queue = new MatchQueue<string>();
    queue.join(entry({ modes: ['ranked'], rating: 1000 }));
    queue.join(entry({ modes: ['ranked'], rating: 1150 }));
    expect(queue.tryMatch(0)).toBeNull();
    expect(queue.tryMatch(30_000)?.mode).toBe('ranked');
  });

  it('lets a widened entry ignore the ranked cap', () => {
    const queue = new MatchQueue<string>();
    queue.join(entry({ modes: ['ranked'], rating: 1000 }));
    queue.join(entry({ modes: ['ranked'], rating: 1700, widen: true }));
    expect(queue.tryMatch(0)?.mode).toBe('ranked');
  });

  it('offers the widen action after three minutes in ranked only', () => {
    const ranked = entry({ modes: ['ranked'], joinedAt: 1_000 });
    expect(canWiden(ranked, 1_000 + 179_999)).toBe(false);
    expect(canWiden(ranked, 1_000 + 180_000)).toBe(true);
    expect(canWiden({ ...ranked, widen: true }, 1_000 + 180_000)).toBe(false);
    expect(canWiden(entry({ modes: ['quicks'], joinedAt: 0 }), 10 * 60_000)).toBe(false);
  });

  it('uses the chosen timed clock, the ranked clock and no clock otherwise', () => {
    const timed = new MatchQueue<string>();
    timed.join(entry({ modes: ['timed'], clock: 300 }));
    timed.join(entry({ modes: ['timed'], clock: 900 }));
    expect(timed.tryMatch(0)?.clock).toBe(300);

    const timedDefault = new MatchQueue<string>();
    timedDefault.join(entry({ modes: ['timed'] }));
    timedDefault.join(entry({ modes: ['timed'] }));
    expect(timedDefault.tryMatch(0)?.clock).toBe(900);

    const ranked = new MatchQueue<string>();
    ranked.join(entry({ modes: ['ranked'], rating: 1000 }));
    ranked.join(entry({ modes: ['ranked'], rating: 1000 }));
    expect(ranked.tryMatch(0)?.clock).toBe(RANKED_CLOCK_SECONDS);

    const duels = new MatchQueue<string>();
    duels.join(entry({ modes: ['duels'] }));
    duels.join(entry({ modes: ['duels'] }));
    expect(duels.tryMatch(0)?.clock).toBeNull();
  });

  it('drops entries whose connection is gone', () => {
    const queue = new MatchQueue<string>();
    queue.join(entry({ conn: 'open' }));
    queue.join(entry({ conn: 'closed' }));
    const dropped = queue.prune(e => e.conn === 'open');
    expect(dropped).toHaveLength(1);
    expect(dropped[0]?.conn).toBe('closed');
    expect(queue.size).toBe(1);
  });

  it('removes entries by connection or account', () => {
    const queue = new MatchQueue<string>();
    queue.join(entry({ conn: 'tab', userId: 'alice' }));
    expect(queue.leaveByConn('tab')?.userId).toBe('alice');
    expect(queue.isUserQueued('alice')).toBe(false);

    queue.join(entry({ conn: 'tab-2', userId: 'alice' }));
    expect(queue.leaveByUser('alice')?.conn).toBe('tab-2');
    expect(queue.leaveByUser('alice')).toBeNull();
  });
});
